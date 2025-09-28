const SaleInvoice = require("../../../models/billingAndInvoices/saleInvoice");
const ApiResponseHandler = require("../../../utils/responseHandler");
const validations = require("./validations");
const { generateInvoiceNumber, handleUpdate } = require("./utils");
const Error400 = require("../../../errors/Error400");
const Error404 = require("../../../errors/Error404");
const mongoose = require("mongoose");
const cloudinaryServices = require("../../../services/cloudinary");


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
        const invoices = await SaleInvoice.find({});
        const response = invoices.map((invoice, index) => {
            let obj = {
                srNo: index + 1,
                invoiceNumber: invoice.invoiceDetails.invoiceNumber,
                invoiceDate: invoice.invoiceDetails.invoiceDate,
                customerName: invoice.customerDetails.customerName,
                customerCode: invoice.customerDetails.customerCode,
                productsNames: invoice.productDetails.map(product => product.productName),
                amount: invoice.pricingDetails.totalAmountIncludingGST,
                _id: invoice._id
            }
            return obj
        } )
        ApiResponseHandler.success(req, res, response, "Invoices fetched successfully");
    }
    catch (error) {
        if (process.env.NODE_ENV === "development") console.log(error);
        ApiResponseHandler.error(req, res, error);
    }
}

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
                dispatchedBy: deliveryNote.despatchDetails.despatchMode || "NA",
                dispatchedDate: deliveryNote.despatchDetails.dispatchedDate || "NA",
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