const DebitNote = require("../../../models/billingAndInvoices/debitNote");
const PurchaseOrder = require("../../../models/billingAndInvoices/purchaseOrder");
const ApiResponseHandler = require("../../../utils/responseHandler");
const validations = require("./validations");
const { handleUpdate, generateDebitNoteNumber } = require("./utils");
const Error400 = require("../../../errors/Error400");
const Error404 = require("../../../errors/Error404");
const mongoose = require("mongoose");
const cloudinaryServices = require("../../../services/cloudinary");

 
const createDebitNote = async (req, res) => {
    try {
        const { debitNoteDetails, vendorDetails, productDetails, paymentStatus, approvalForm } = req.body;
        const { uploadedProof } = req.files;

        approvalForm.uploadedProof = uploadedProof?.length > 0 ? uploadedProof[0]?.path : null;

        const debitNoteNumber = await generateDebitNoteNumber(debitNoteDetails?.companyName);
        debitNoteDetails.debitNoteNumber = debitNoteNumber;

        validations.validateDebitNoteDetails(debitNoteDetails);
        validations.validateVendorDetails(vendorDetails);
        validations.validateProductDetails(productDetails);
        validations.validatePaymentStatus(paymentStatus);
        validations.validateApprovalForm(approvalForm);

        const purchaseOrder = await PurchaseOrder.findOne({
            "purchaseOrderDetails.purchaseOrderNumber": vendorDetails.purchaseOrder
        });

        if (!purchaseOrder) {
            throw new Error404(`Purchase order ${vendorDetails.purchaseOrder} not found`);
        }

        const debitNote = await DebitNote.create({
            debitNoteDetails,
            vendorDetails,
            productDetails,
            paymentStatus,
            approvalForm
        });

        ApiResponseHandler.success(req, res, debitNote.toJSON(), "Debit note created successfully", 201);

    } catch (error) {
        if (process.env.NODE_ENV === "development") console.log(error);
        
        if (req.files?.uploadedProof?.length > 0) {
            await cloudinaryServices.deleteFromCloudinary(req.files.uploadedProof[0]?.path);
        }
        
        ApiResponseHandler.error(req, res, error);
    }
};

 
const updateDebitNote = async (req, res) => {
    try {
        const { debitNoteDetails, vendorDetails, productDetails, paymentStatus, approvalForm } = req.body;
        const uploadedProof = req.files?.uploadedProof?.length > 0 ? req.files.uploadedProof[0]?.path : null;
        const { id } = req.params;

        if (!id) {
            throw new Error400("Debit note ID is required");
        }
        if (!mongoose.Types.ObjectId.isValid(id)) {
            throw new Error400("Invalid debit note ID");
        }
 
        const debitNote = await DebitNote.findById(id);
        if (!debitNote) {
            throw new Error404("Debit note not found");
        }
 
        const oldUploadedProof = debitNote.approvalForm.uploadedProof;
 
        if (uploadedProof) {
            debitNote.approvalForm.uploadedProof = uploadedProof;
        }
 
        handleUpdate(debitNote, { debitNoteDetails, vendorDetails, productDetails, paymentStatus, approvalForm });
 
        validations.validateDebitNoteDetails(debitNote.debitNoteDetails);
        validations.validateVendorDetails(debitNote.vendorDetails);
        validations.validateProductDetails(debitNote.productDetails);
        validations.validatePaymentStatus(debitNote.paymentStatus);
        validations.validateApprovalForm(debitNote.approvalForm);
 
        if (vendorDetails?.purchaseOrder && vendorDetails.purchaseOrder !== debitNote.vendorDetails.purchaseOrder) {
            const purchaseOrder = await PurchaseOrder.findOne({
                "purchaseOrderDetails.purchaseOrderNumber": vendorDetails.purchaseOrder
            });
            if (!purchaseOrder) {
                throw new Error404(`Purchase order ${vendorDetails.purchaseOrder} not found`);
            }
        }

        await debitNote.save();
 
        if (uploadedProof && oldUploadedProof && oldUploadedProof.toString() !== debitNote.approvalForm.uploadedProof.toString()) {
            await cloudinaryServices.deleteFromCloudinary(oldUploadedProof);
        }

        ApiResponseHandler.success(req, res, debitNote.toJSON(), "Debit note updated successfully");

    } catch (error) {
        if (process.env.NODE_ENV === "development") console.log(error);
 
        if (req.files?.uploadedProof?.length > 0) {
            await cloudinaryServices.deleteFromCloudinary(req.files.uploadedProof[0]?.path);
        }
        
        ApiResponseHandler.error(req, res, error);
    }
};
 
const getAllDebitNotes = async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 10));
        const skip = (page - 1) * limit;

        const { vendorName, companyName, approvalStatus, fromDate, toDate, purchaseOrder } = req.query;

        // Build match stage
        const matchStage = {};

        if (vendorName) {
            matchStage['vendorDetails.vendorName'] = { $regex: vendorName, $options: 'i' };
        }

        if (companyName) {
            matchStage['debitNoteDetails.companyName'] = companyName.toLowerCase();
        }

        if (approvalStatus) {
            matchStage['approvalForm.approvalstatus'] = approvalStatus.toLowerCase();
        }

        if (purchaseOrder) {
            matchStage['vendorDetails.purchaseOrder'] = { $regex: purchaseOrder, $options: 'i' };
        }

        if (fromDate || toDate) {
            matchStage['debitNoteDetails.debitNoteDate'] = {};
            if (fromDate) matchStage['debitNoteDetails.debitNoteDate'].$gte = new Date(fromDate).setHours(0, 0, 0, 0);
            if (toDate) matchStage['debitNoteDetails.debitNoteDate'].$lte = new Date(toDate).setHours(23, 59, 59, 999);
        }

        // Aggregation pipeline
        const pipeline = [
            ...(Object.keys(matchStage).length > 0 ? [{ $match: matchStage }] : []),

            {
                $addFields: {
                    totalDebitAmount: {
                        $sum: "$productDetails.amount"
                    }
                }
            },

            {
              $addFields: {
                    totalDebitQuantity: {
                        $sum: "$productDetails.debitQuantity"
                    }
                }
            },

            {
                $project: {
                    debitNoteNumber: "$debitNoteDetails.debitNoteNumber",
                    debitNoteDate: "$debitNoteDetails.debitNoteDate",
                    vendorName: "$vendorDetails.vendorName",
                    Reasons: {
                        $map: {
                            input: "$productDetails",
                            as: "product",
                            in: "$$product.reasonForDebitNote"
                        }
                    },
                    totalDebitQuantity: 1,
                    totalDebitAmount: 1,
                    approvalStatus: "$approvalForm.approvalstatus",
                    createdAt: 1
                }
            },

            { $sort: { createdAt: -1 } },

            {
                $facet: {
                    data: [{ $skip: skip }, { $limit: limit }],
                    totalCount: [{ $count: "count" }]
                }
            }
        ];

        const [result] = await DebitNote.aggregate(pipeline);

        const debitNotes = (result.data || []).map((note, index) => ({
            srNo: skip + index + 1,
            ...note,
            debitNoteDate: note.debitNoteDate?.toISOString?.()?.split('T')[0],
            totalDebitAmount: parseFloat(note.totalDebitAmount?.toFixed(2) || 0),
        }));

        const totalCount = result.totalCount[0]?.count || 0;

        const response = {
            debitNotes,
            pagination: {
                currentPage: page,
                limit,
                totalCount,
                totalPages: Math.ceil(totalCount / limit),
                hasNextPage: page < Math.ceil(totalCount / limit),
                hasPrevPage: page > 1,
                count: debitNotes.length
            }
        };

        ApiResponseHandler.success(req, res, response, "Debit notes fetched successfully");

    } catch (error) {
        if (process.env.NODE_ENV === "development") console.error('Error fetching debit notes:', error);
        ApiResponseHandler.error(req, res, error);
    }
};

 
const getDebitNote = async (req, res) => {
    try {
        const { id } = req.params;

        if (!id) {
            throw new Error400("Debit note ID is required");
        }
        if (!mongoose.Types.ObjectId.isValid(id)) {
            throw new Error400("Invalid debit note ID");
        }

        const debitNote = await DebitNote.findById(id);

        if (!debitNote) {
            throw new Error404("Debit note not found");
        }

        ApiResponseHandler.success(req, res, debitNote.toJSON(), "Debit note fetched successfully");

    } catch (error) {
        if (process.env.NODE_ENV === "development") console.log(error);
        ApiResponseHandler.error(req, res, error);
    }
};

 
const getPrintableDebitNote = async (req, res) => {
    try {
        const { id } = req.params;

        if (!id) {
            throw new Error400("Debit note ID is required");
        }
        if (!mongoose.Types.ObjectId.isValid(id)) {
            throw new Error400("Invalid debit note ID");
        }

        const debitNote = await DebitNote.findById(id);

        if (!debitNote) {
            throw new Error404("Debit note not found");
        }
 
        const purchaseOrder = await PurchaseOrder.findOne({
            "purchaseOrderDetails.purchaseOrderNumber": debitNote.vendorDetails.purchaseOrder
        });
 
        
         const response = {
            addressDetails:{ billingAddress: purchaseOrder.vendorDetails.billingAddress, shippingAddress: purchaseOrder.vendorDetails.shippingAddress },
            debitAndPurchaseOrderDetails: { 
                purchaseOrderNumber: purchaseOrder.purchaseOrderDetails.purchaseOrderNumber || "NA", 
                purchaseOrderDate: purchaseOrder.purchaseOrderDetails.date || "NA", 
                debitNoteNumber:  debitNote?.debitNoteDetails?.debitNoteNumber || "NA",  
                debitNoteDate:  debitNote?.debitNoteDetails?.debitNoteDate || "NA",
                supplierName: purchaseOrder.vendorDetails.vendorName || "NA",
                reason:  debitNote?.productDetails[0]?.reasonForDebitNote || "NA",
             },
            productDetails: purchaseOrder.productDetails.map((product )=>{
                return {
                    srNo: product.srNo,
                    descriptionOfGoods: {
                        productName: product.productName,
                        productCode: product.productCode
                    },
                    hsnCode: product.hsnCode,
                    rate: product.rate || 0 ,
                    quantity: product.quantity,
                    unitOfMeasure: product.unitOfMeasure,
                    amount: product.amount,
                }
            }),
            totalAmount: purchaseOrder.pricingDetails.totalAmountIncludingGST,
            approvalFormDetails: purchaseOrder.approvalForm,
            _id: purchaseOrder._id
        }
  

        ApiResponseHandler.success(req, res, response, "Printable debit note fetched successfully");

    } catch (error) {
        if (process.env.NODE_ENV === "development") console.log(error);
        ApiResponseHandler.error(req, res, error);
    }
};

 
 
module.exports = {
    createDebitNote,
    updateDebitNote,
    getAllDebitNotes,
    getDebitNote,
    getPrintableDebitNote,
};