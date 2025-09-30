const Error400 = require("../../../errors/Error400");
const {
    validateCompanyName,
    validateApprovalForm,
    validateProductDetails,
    validatePricingDetails,
     validateEWayBillDetails,
     validateAddressAndContact
} = require("./common");


const validateSaleInvoiceDetails = (saleInvoiceDetails) => {
    if (!saleInvoiceDetails) throw new Error400("Sale invoice details is required");

    if (!saleInvoiceDetails.invoiceDate) throw new Error400("Invoice date is required");
    validateCompanyName(saleInvoiceDetails.companyName);
    if (!saleInvoiceDetails.invoiceNumber) throw new Error400("Invoice number is required");
    if (!saleInvoiceDetails.buyersOrderNo) throw new Error400("Buyers order number is required");
    if (!saleInvoiceDetails.justification) throw new Error400("Justification is required");
    return true;
};


const validateCustomerDetails = (customerDetails) => {
    if (!customerDetails) throw new Error400("Customer details are required");
    validateAddressAndContact(customerDetails, "Customer");
    return true;
};


const validateSaleInvoice = (saleInvoice) => {
    if (!saleInvoice) throw new Error400("Sale invoice is required");
    validateSaleInvoiceDetails(saleInvoice.invoiceDetails);
    validateCustomerDetails(saleInvoice.customerDetails);
    validateProductDetails(saleInvoice.productDetails, {
        requireOrderQuantity: true,
        requirePurchaseOrderNumber: true,
        requireGSTBreakdown: true
    });
    validatePricingDetails(saleInvoice.pricingDetails);
    validateApprovalForm(saleInvoice.approvalForm);
    validateEWayBillDetails(saleInvoice.eWayBillDetails);
    return true;
};



module.exports = {
    validateSaleInvoiceDetails,
    validateCustomerDetails,
    validateSaleInvoice,
};