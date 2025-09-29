const CreditNote = require("../../../models/billingAndInvoices/creditNote");
const ApiResponseHandler = require("../../../utils/responseHandler");
const validations = require("./validations");
const { updateCreditNoteFunc, generateCreditNoteNumber } = require("../utils");
const Error400 = require("../../../errors/Error400");
const Error404 = require("../../../errors/Error404");
const mongoose = require("mongoose");
const cloudinaryServices = require("../../../services/cloudinary");
const SaleInvoice = require("../../../models/billingAndInvoices/saleInvoice");

 
const createCreditNote = async (req, res) => {
    try {
        const { creditNoteDetails, customerDetails, productDetails, paymentStatus, approvalForm } = req.body;
        const { uploadedProof } = req.files;

        approvalForm.uploadedProof = uploadedProof?.length > 0 ? uploadedProof[0]?.path : null;

        const creditNoteNumber = await  generateCreditNoteNumber(creditNoteDetails?.companyName);
        creditNoteDetails.creditNoteNumber = creditNoteNumber;

        validations.validateCreditNoteDetails(creditNoteDetails);
        validations.validateCustomerDetails(customerDetails);
        validations.validateProductDetails(productDetails);
        validations.validatePaymentStatus(paymentStatus);
        validations.validateApprovalForm(approvalForm);

        const  saleInvoice = await  SaleInvoice.findOne({
            "invoiceDetails.invoiceNumber": customerDetails.saleInvoice
        });

        if (!saleInvoice) {
            throw new Error404(`Sale invoice ${customerDetails.saleInvoice} not found`);
        }

        const creditNote = await CreditNote.create({
            creditNoteDetails,
            customerDetails,
            productDetails,
            paymentStatus,
            approvalForm
        });

        ApiResponseHandler.success(req, res, creditNote.toJSON(), "Credit note created successfully", 201);

    } catch (error) {
        if (process.env.NODE_ENV === "development") console.log(error);
        
        if (req.files?.uploadedProof?.length > 0) {
            await cloudinaryServices.deleteFromCloudinary(req.files.uploadedProof[0]?.path);
        }
        
        ApiResponseHandler.error(req, res, error);
    }
};

 
const updateCreditNote = async (req, res) => {
    try {
        const { creditNoteDetails, customerDetails, productDetails, paymentStatus, approvalForm } = req.body;
        const uploadedProof = req.files?.uploadedProof?.length > 0 ? req.files.uploadedProof[0]?.path : null;
        const { id } = req.params;

        if (!id) {
            throw new Error400("Credit note ID is required");
        }
        if (!mongoose.Types.ObjectId.isValid(id)) {
            throw new Error400("Invalid Credit note ID");
        }
 
        const creditNote = await  CreditNote.findById(id);
        if (!creditNote) {
            throw new Error404("Credit note not found");
        }
 
        const oldUploadedProof = creditNote.approvalForm?.uploadedProof;
 
        if (uploadedProof) {
            creditNote.approvalForm.uploadedProof = uploadedProof;
        }
 
        updateCreditNoteFunc(creditNote, { creditNoteDetails, customerDetails, productDetails, paymentStatus, approvalForm });
 
        validations.validateCreditNoteDetails(creditNote.creditNoteDetails);
        validations.validateCustomerDetails(creditNote.customerDetails);
        validations.validateProductDetails(creditNote.productDetails);
        validations.validatePaymentStatus(creditNote.paymentStatus);
        validations.validateApprovalForm(creditNote.approvalForm);
 
        if (customerDetails?.saleInvoice && customerDetails.saleInvoice !== creditNote.customerDetails.saleInvoice) {
            const saleInvoice = await SaleInvoice.findOne({
                "invoiceDetails.invoiceNumber": customerDetails.saleInvoice
            });
            if (!saleInvoice) {
                throw new Error404(`Sale invoice ${customerDetails.saleInvoice} not found`);
            }
        }

        await  creditNote.save();
 
        if (uploadedProof && oldUploadedProof && oldUploadedProof.toString() !==  creditNote.approvalForm.uploadedProof.toString()) {
            await cloudinaryServices.deleteFromCloudinary(oldUploadedProof);
        }

        ApiResponseHandler.success(req, res,  creditNote.toJSON(), "Credit note updated successfully");

    } catch (error) {
        if (process.env.NODE_ENV === "development") console.log(error);
 
        if (req.files?.uploadedProof?.length > 0) {
            await cloudinaryServices.deleteFromCloudinary(req.files.uploadedProof[0]?.path);
        }
        
        ApiResponseHandler.error(req, res, error);
    }
};
 
const getAllCreditNotes = async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 10));
        const skip = (page - 1) * limit;

        const { customerName, companyName, approvalStatus, fromDate, toDate, saleInvoice } = req.query;

        // Build match stage
        const matchStage = {};

        if (customerName) {
            matchStage['customerDetails.customerName'] = { $regex: customerName, $options: 'i' };
        }

        if (companyName) {
            matchStage['creditNoteDetails.companyName'] = companyName.toLowerCase();
        }

        if (approvalStatus) {
            matchStage['approvalForm.approvalstatus'] = approvalStatus.toLowerCase();
        }

        if (saleInvoice) {
            matchStage['customerDetails.saleInvoice'] = { $regex: saleInvoice, $options: 'i' };
        }

        if (fromDate || toDate) {
            matchStage['creditNoteDetails.creditNoteDate'] = {};
            if (fromDate) matchStage['creditNoteDetails.creditNoteDate'].$gte = new Date(fromDate).setHours(0, 0, 0, 0);
            if (toDate) matchStage['creditNoteDetails.creditNoteDate'].$lte = new Date(toDate).setHours(23, 59, 59, 999);
        }

        // Aggregation pipeline
        const pipeline = [
            ...(Object.keys(matchStage).length > 0 ? [{ $match: matchStage }] : []),

            {
                $unwind: {
                    path: "$productDetails",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $project: {
                    creditNoteNumber: "$creditNoteDetails.creditNoteNumber",
                    creditNoteDate: "$creditNoteDetails.creditNoteDate",
                    customerName: "$customerDetails.customerName",
                    Reasons: "$productDetails.reasonForCreditNote",
                    totalCreditQuantity: "$productDetails.creditQuantity",
                    totalCreditAmount: "$productDetails.amount",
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

        const [result] = await CreditNote.aggregate(pipeline);

        const creditNotes = (result.data || []).map((note, index) => ({
            srNo: skip + index + 1,
            ...note,
            creditNoteDate: note.creditNoteDate?.toISOString?.()?.split('T')[0],
            totalCreditAmount: parseFloat(note.totalCreditAmount?.toFixed(2) || 0),
        }));

        const totalCount = result.totalCount[0]?.count || 0;

        const response = {
            creditNotes,
            pagination: {
                currentPage: page,
                limit,
                totalCount,
                totalPages: Math.ceil(totalCount / limit),
                hasNextPage: page < Math.ceil(totalCount / limit),
                hasPrevPage: page > 1,
                count: creditNotes.length
            }
        };

        ApiResponseHandler.success(req, res, response, "Credit notes fetched successfully");

    } catch (error) {
        if (process.env.NODE_ENV === "development") console.error('Error fetching Credit notes:', error);
        ApiResponseHandler.error(req, res, error);
    }
};

 
const getCreditNote = async (req, res) => {
    try {
        const { id } = req.params;

        if (!id) {
            throw new Error400("Credit note ID is required");
        }
        if (!mongoose.Types.ObjectId.isValid(id)) {
            throw new Error400("Invalid Credit note ID");
        }

        const creditNote = await CreditNote.findById(id);

        if (!creditNote) {
            throw new Error404("Credit note not found");
        }

        ApiResponseHandler.success(req, res, creditNote.toJSON(), "Credit note fetched successfully");

    } catch (error) {
        if (process.env.NODE_ENV === "development") console.log(error);
        ApiResponseHandler.error(req, res, error);
    }
};

 
const getPrintableCreditNote = async (req, res) => {
    try {
        const { id } = req.params;

        if (!id) {
            throw new Error400("Credit note ID is required");
        }
        if (!mongoose.Types.ObjectId.isValid(id)) {
            throw new Error400("Invalid Credit note ID");
        }

        const creditNote = await CreditNote.findById(id);

        if (!creditNote) {
            throw new Error404("Credit note not found");
        }
 
        const saleInvoice = await  SaleInvoice.findOne({
            "invoiceDetails.invoiceNumber": creditNote.customerDetails.saleInvoice
        });
 
        
         const response = {
            addressDetails:{ billingAddress: saleInvoice?.customerDetails?.billingAddress, shippingAddress: saleInvoice?.customerDetails?.shippingAddress },
            creditNoteAndSaleInvoiceDetails: { 
                invoiceNumber: saleInvoice?.invoiceDetails?.invoiceNumber || "NA", 
                invoiceNumberDate:  saleInvoice?.invoiceDetails?.invoiceDate || "NA", 
                creditNoteNumber:  creditNote?.creditNoteDetails?.creditNoteNumber || "NA",  
                creditNoteDate:  creditNote?.creditNoteDetails?.creditNoteDate || "NA",
                customerName: saleInvoice.customerDetails.customerName || "NA",
             },
            productDetails: creditNote.productDetails.map((product )=>{
                return {
                    srNo: product.srNo,
                    descriptionOfGoods: {
                        productName: product?.productName || "NA",
                        productCode: product?.productCode || "NA",
                    },
                    hsnCode: product?.hsnCode || "NA",
                    rate: product?.rate || 0 ,
                    quantity: `${product?.creditQuantity || 0} ${product?.unitOfMeasure}`,
                    unitOfMeasure: product?.unitOfMeasure || "NA",
                    reason: product?.reasonForCreditNote || "NA",
                    amount: product?.amount || 0,
                }
            }),
            totalAmount: creditNote?.paymentStatus?.invoiceAmount || 0,
            approvalFormDetails:  creditNote?.approvalForm,
            _id:  creditNote._id
        }
  

        ApiResponseHandler.success(req, res, response, "Printable Credit note fetched successfully");

    } catch (error) {
        if (process.env.NODE_ENV === "development") console.log(error);
        ApiResponseHandler.error(req, res, error);
    }
};

 
 
module.exports = {
    createCreditNote,
    updateCreditNote,
    getAllCreditNotes,
    getCreditNote,
    getPrintableCreditNote,
};