const Error400 = require("../../../errors/Error400");
const {
    validateCompanyName,
    validateApprovalForm,
    validateProductDetails,
    validatePricingDetails,
     validateEWayBillDetails,
     validateAddressAndContact
} = require("./common");


const validatePurchaseOrderDetails = (purchaseOrderDetails) => {
    if (!purchaseOrderDetails) throw new Error400(" Purchase order details are required");
    if (!purchaseOrderDetails.date) throw new Error400("Purchase order date is required");
    validateCompanyName(purchaseOrderDetails.companyName);
    if (!purchaseOrderDetails.requestBy) throw new Error400("Request by is required");
    if (!purchaseOrderDetails.justification) throw new Error400("Justification is required");
    return true;
}

const validateVendorDetails = (vendorDetails) => {
    if (!vendorDetails) throw new Error400("Vendor details are required");
    validateAddressAndContact(vendorDetails, "Vendor");
    return true;
}


const validatePurchaseOrder = (purchaseOrder) => {
    if (!purchaseOrder) throw new Error400("Purchase order is required");
    validatePurchaseOrderDetails(purchaseOrder.purchaseOrderDetails);
    validateVendorDetails(purchaseOrder.vendorDetails);
    validateProductDetails(purchaseOrder.productDetails);
    validatePricingDetails(purchaseOrder.pricingDetails);
    validateApprovalForm(purchaseOrder.approvalForm);
    validateEWayBillDetails(purchaseOrder.eWayBillDetails);
    return true;
};

module.exports = { validatePurchaseOrder };