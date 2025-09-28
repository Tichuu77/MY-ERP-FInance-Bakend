const SaleInvoice = require("../../../models/billingAndInvoices/saleInvoice");
const ApiResponseHandler = require("../../../utils/responseHandler");
const validations = require("./validations");
const { generateInvoiceNumber, handleUpdate } = require("./utils");
const Error400 = require("../../../errors/Error400");
const Error404 = require("../../../errors/Error404");
const mongoose = require("mongoose");
const cloudinaryServices = require("../../../services/cloudinary");
const DeliveryNote = require("../../../models/billingAndInvoices/deliveryNote");


const createInvoice = async (req, res) => {
    try {
        const { invoiceDetails, customerDetails, productDetails, pricingDetails, approvalForm, eWayBillDetails } = req.body
        const { uploadedProof, eWayBillUploaded } = req.files

        approvalForm.uploadedProof = uploadedProof?.length > 0 ? uploadedProof[0]?.path : null;
        eWayBillDetails.eWayBillUploaded = eWayBillUploaded?.length > 0 ? eWayBillUploaded[0]?.path : null;

        const invoiceNumber = await generateInvoiceNumber(invoiceDetails?.companyName);
        invoiceDetails.invoiceNumber = invoiceNumber

        validations.validateInvoiceDetails(invoiceDetails);
        validations.validateCustomerDetails(customerDetails);
        validations.validateProductDetails(productDetails);
        validations.validatePricingDetails(pricingDetails);
        validations.validateApprovalForm(approvalForm);
        validations.validateEWayBillDetails(eWayBillDetails);

        const saleInvoice = await SaleInvoice.create({ invoiceDetails, customerDetails, productDetails, pricingDetails, approvalForm, eWayBillDetails })

        ApiResponseHandler.success(req, res, saleInvoice.toJSON(), "Invoice created successfully");

    } catch (error) {
        if (process.env.NODE_ENV === "development") console.log(error);
        if(req.files){
            if(req.files.uploadedProof?.length > 0){
                await cloudinaryServices.deleteFromCloudinary(req.files.uploadedProof[0]?.path);
            }
            if(req.files.eWayBillUploaded?.length > 0){
                await cloudinaryServices.deleteFromCloudinary(req.files.eWayBillUploaded[0]?.path);
            }
        }
        ApiResponseHandler.error(req, res, error);
    }
}

const updateInvoice = async (req, res) => {
    try {
        const { invoiceDetails, customerDetails, productDetails, pricingDetails, approvalForm, eWayBillDetails } = req.body
        const uploadedProof = req.files.uploadedProof?.length > 0 ? req.files?.uploadedProof[0]?.path : null;
        const eWayBillUploaded = req.files.eWayBillUploaded?.length > 0 ? req.files?.eWayBillUploaded[0]?.path : null;
        const { id } = req.params

        if (!id) {
            throw new Error400("Invoice ID is required");
        }
        if (!mongoose.Types.ObjectId.isValid(id)) {
            throw new Error400("Invalid Invoice ID");
        }

        const saleInvoice = await SaleInvoice.findById(id)
        if (!saleInvoice) {
            throw new Error404("Invoice not found");
        }
        let oldUploadedProof = saleInvoice.approvalForm.uploadedProof;
        let oldEWayBillUploaded = saleInvoice.eWayBillDetails.eWayBillUploaded;
        if (uploadedProof) {
            approvalForm.uploadedProof = uploadedProof || saleInvoice.approvalForm.uploadedProof;
        }

        if (eWayBillUploaded) {
            eWayBillDetails.eWayBillUploaded = eWayBillUploaded || saleInvoice.eWayBillDetails.eWayBillUploaded;
        }

        if (invoiceDetails) {
            if (invoiceDetails.companyName) {
                if (invoiceDetails.companyName !== saleInvoice.invoiceDetails.companyName) {
                    const invoiceNumber = await generateInvoiceNumber(invoiceDetails.companyName);
                    invoiceDetails.invoiceNumber = invoiceNumber
                }
            }

        }


        handleUpdate(saleInvoice, { invoiceDetails, customerDetails, productDetails, pricingDetails, approvalForm, eWayBillDetails })

        validations.validateInvoiceDetails(saleInvoice.invoiceDetails);
        validations.validateCustomerDetails(saleInvoice.customerDetails);
        validations.validateProductDetails(saleInvoice.productDetails);
        validations.validatePricingDetails(saleInvoice.pricingDetails);
        validations.validateApprovalForm(saleInvoice.approvalForm);
        validations.validateEWayBillDetails(saleInvoice.eWayBillDetails);

        await saleInvoice.save()

        if (oldUploadedProof.toString() !== saleInvoice.approvalForm.uploadedProof.toString()) {
            await cloudinaryServices.deleteFromCloudinary(oldUploadedProof);
        
        }
        if (oldEWayBillUploaded.toString() !== saleInvoice.eWayBillDetails.eWayBillUploaded.toString()) {
             await cloudinaryServices.deleteFromCloudinary(oldEWayBillUploaded);
        }

        ApiResponseHandler.success(req, res, saleInvoice.toJSON(), "Invoice updated successfully");

    }
    catch (error) {
        if (process.env.NODE_ENV === "development") console.log(error);
        if(req.files){
            if(req.files.uploadedProof?.length > 0){
                await cloudinaryServices.deleteFromCloudinary(req.files.uploadedProof[0]?.path);
            }
            if(req.files.eWayBillUploaded?.length > 0){
                await cloudinaryServices.deleteFromCloudinary(req.files.eWayBillUploaded[0]?.path);
            }
        }
        ApiResponseHandler.error(req, res, error);
    }
}

const getAllInvoices = async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 10));
        const skip = (page - 1) * limit;

        const { customerName, fromDate, toDate } = req.query;
        
        const matchStage = {};
        if (customerName) {
            matchStage['customerDetails.customerName'] = { $regex: customerName, $options: 'i' };
        }
        if (fromDate || toDate) {
            matchStage['invoiceDetails.invoiceDate'] = {};
            if (fromDate) matchStage['invoiceDetails.invoiceDate'].$gte = new Date(fromDate).setHours(0, 0, 0, 0);
            if (toDate) matchStage['invoiceDetails.invoiceDate'].$lte = new Date(toDate).setHours(23, 59, 59, 999);
        }

        const pipeline = [
            ...(Object.keys(matchStage).length > 0 ? [{ $match: matchStage }] : []),
            
            {
                $project: {
                    invoiceNumber: "$invoiceDetails.invoiceNumber",
                    invoiceDate: "$invoiceDetails.invoiceDate",
                    customerName: "$customerDetails.customerName",
                    customerCode: "$customerDetails.customerCode",
                    productsNames: {
                        $map: {
                            input: "$productDetails.productName",  
                            as: "name",
                            in: "$$name"
                        }
                    },
                    amount: "$pricingDetails.finalAmountIncludingGST",
                    approvalStatus: "$approvalForm.status",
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

        const [result] = await SaleInvoice.aggregate(pipeline);
        
        const invoices = (result.data || []).map((invoice, index) => ({
            srNo: skip + index + 1,
            ...invoice,
            invoiceDate: invoice.invoiceDate?.toISOString?.()?.split('T')[0],
            amount: parseFloat(invoice.amount?.toFixed(2) || 0),
        }));

        const totalCount = result.totalCount[0]?.count || 0;

        const response = {
            invoices,
            pagination: {
                currentPage: page,
                limit,
                totalCount,
                totalPages: Math.ceil(totalCount / limit),
                hasNextPage: page < Math.ceil(totalCount / limit),
                hasPrevPage: page > 1,
                count: invoices.length
            }
        };

        ApiResponseHandler.success(req, res, response, "Invoices fetched successfully");

    } catch (error) {
        console.error('Error fetching invoices:', error);
        ApiResponseHandler.error(req, res, error);
    }
};

const getInvoice = async (req, res) => {
    try{
        const { id } = req.params
        if (!id) {
            throw new Error400("Invoice ID is required");
        }
        if (!mongoose.Types.ObjectId.isValid(id)) {
            throw new Error400("Invalid Invoice ID");
        }
        const saleInvoice = await SaleInvoice.findById(id)
        if (!saleInvoice) {
            throw new Error404("Invoice not found");
        }
        ApiResponseHandler.success(req, res, saleInvoice.toJSON(), "Invoice fetched successfully");
    }
    catch (error) {
        if (process.env.NODE_ENV === "development") console.log(error);
        ApiResponseHandler.error(req, res, error);
    }
}

const getGeneratedInvoice = async (req, res) => {
    try {
        const {id} = req.params
        if (!id) {
            throw new Error400("Invoice ID is required");
        }
        if (!mongoose.Types.ObjectId.isValid(id)) {
            throw new Error400("Invalid Invoice ID");
        }
        const saleInvoice = await SaleInvoice.findById(id)

        if (!saleInvoice) {
            throw new Error404("Invoice not found");
        }

        const deliveryNote = await DeliveryNote.findOne({ "deliveryNoteDetails.saleOrderReference": saleInvoice.invoiceDetails.invoiceNumber });

        
        const response = {
            addressDetails:{ billingAddress: saleInvoice.customerDetails.billingAddress, shippingAddress: saleInvoice.customerDetails.shippingAddress },
            invoiceAndDeliveryDetails: { 
                invoiceNumber: saleInvoice.invoiceDetails.invoiceNumber, 
                invoiceDate: saleInvoice.invoiceDetails.invoiceDate, 
                deliveryNoteDate:  deliveryNote.deliveryNoteDetails.deliveryNoteDate || "NA",
                deliveryNote: deliveryNote.deliveryNoteDetails.deliveryNoteNumber || "NA",
                produceBy: saleInvoice.customerDetails.customerName || "NA",
                dispatchedBy: deliveryNote.dispatchDetails.dispatchMode || "NA",
                dispatchedDate: deliveryNote.dispatchDetails.dispatchedDate || "NA",
                buyersOrderNo: saleInvoice.invoiceDetails.buyersOrderNo || "NA",
             },
            productDetails: saleInvoice.productDetails.map((product )=>{
                return {
                    srNo: product.srNo,
                    descriptionOfGoods: {
                        productName: product.productName,
                        productCode: product.productCode
                    },
                    hsnCode: product.hsnCode,
                    rate: product.rate || 0 ,
                    cgst: product.cgst || 'NA',
                    sgst: product.sgst || 'NA',
                    igst: product.igst || 'NA',
                    purchaseOrderNumber: product.purchaseOrderNumber,
                    quantity: product.orderQuantity,
                    unitOfMeasure: product.unitOfMeasure,
                    amount: product.totalAmount,
                }
            }),
            totalAmount: saleInvoice.pricingDetails.totalAmountIncludingGST,
            approvalFormDetails: saleInvoice.approvalForm,
            _id: saleInvoice._id
        }
  
        ApiResponseHandler.success(req, res,  response, "Invoice fetched successfully");
    }
    catch (error) {
        if (process.env.NODE_ENV === "development") console.log(error);
        ApiResponseHandler.error(req, res, error);
    }
}

module.exports = {
    createInvoice,
    updateInvoice,
    getInvoice,
    getAllInvoices,
    getGeneratedInvoice
}