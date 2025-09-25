const SaleInvoice = require("../../models/billingAndInvoices/saleInvoice");
const ApiResponseHandler = require("../../utils/responseHandler");
const validations = require("./utils/saleInvoiceValidations");
const {generateInvoiceNumber}= require("./utils/saleInvoiceUtils");


const createInvoice = async (req, res) => {
    try {
        const {invoiceDetails,customerDetails,productDetails,pricingDetails,approvalForm,eWayBillDetails}=req.body
        const {uploadedProof,eWayBillUploaded}=req.files

        approvalForm.uploadedProof =  uploadedProof?.length > 0 ? uploadedProof[0]?.path : null;
        eWayBillDetails.eWayBillUploaded =  eWayBillUploaded?.length > 0 ? eWayBillUploaded[0]?.path : null;
        validations.validateInvoiceDetails(invoiceDetails);
        validations.validateCustomerDetails(customerDetails);
        validations.validateProductDetails(productDetails);
        validations.validatePricingDetails(pricingDetails);
        validations.validateApprovalForm(approvalForm);
        validations.validateEWayBillDetails(eWayBillDetails);

        const invoiceNumber = await generateInvoiceNumber(invoiceDetails.companyName);
        invoiceDetails.invoiceNumber = invoiceNumber
        

        const saleInvoice = await SaleInvoice.create({invoiceDetails,customerDetails,productDetails,pricingDetails,approvalForm,eWayBillDetails})

        ApiResponseHandler.success(req, res, saleInvoice.toJSON(), "Invoice created successfully");

    } catch (error) {
        if (process.env.NODE_ENV === "development") console.log(error);
        ApiResponseHandler.error(req, res, error);
    }
}

module.exports = {
    createInvoice
}