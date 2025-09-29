// utils/invoiceNumberGenerator.js
const Error400 = require("../../../errors/Error400");
const PurchaseOrder = require("../../../models/billingAndInvoices/purchaseOrder");

/**
 * Generate the next invoice number for a company
 * Format: IN-PREFIX-DD-MM-YYYY-####
 * Example: IN-SUR-09-09-2025-0001
 */
const generatePurchaseOrderNumber = async (companyName) => {
    try{
  if (!companyName) {
    throw new Error400("Company name is required to generate invoice number");
  }
  if(!["surgisol", "envirosolution", "unisol", "ignitesphere"].includes(companyName.toLowerCase())) {
    throw new Error400("Invalid company name");
  }

  // Map prefix based on company
  const prefixMap = {
    surgisol: "SUR",
    envirosolution: "ENV",
    unisol: "UNI",
    ignitesphere: "IGN",
  };

  const companyPrefix = prefixMap[companyName.toLowerCase()] || "UNI";

  const date = new Date();
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  const dateStr = `${day}-${month}-${year}`;

  // Regex to match today's invoices for this company
  const regex = new RegExp(`^IN-${companyPrefix}-${dateStr}-\\d{4}$`);

  // Find latest invoice for this company & date
  const  latestPurchaseOrder = await  PurchaseOrder.findOne({
    "purchaseOrderDetails.companyName": companyName,
    "purchaseOrderDetails.purchaseOrderNumber": { $regex: regex },
  })
    .sort({ createdAt: -1 })
    .lean();

  let nextSequence = 1;

  if (latestPurchaseOrder) {
    const latestPurchaseOrderNumber = latestPurchaseOrder.purchaseOrderDetails.purchaseOrderNumber;
    const parts = latestPurchaseOrderNumber.split("-");
    const lastSeq = parseInt(parts[parts.length - 1], 10);
    nextSequence = lastSeq + 1;
  }

  const sequenceStr = String(nextSequence).padStart(4, "0");
  const  newPurchaseOrderNumber = `PO-${companyPrefix}-${dateStr}-${sequenceStr}`;

  return newPurchaseOrderNumber;
} catch (error) {
  if (process.env.NODE_ENV === "development") console.log(error);
   throw error
}
};

const handleUpdate = (purchaseOrder, obj)=>{
    const { purchaseOrderDetails,vendorDetails,productDetails,pricingDetails,approvalForm,eWayBillDetails}=obj
    if(purchaseOrderDetails){
      if(purchaseOrderDetails.purchaseOrderNumber){
        delete purchaseOrderDetails.purchaseOrderNumber
      }
        for (const [key, value] of Object.entries(purchaseOrderDetails)) {
            purchaseOrder.purchaseOrderDetails[key] = value;
        }
    }
    if(vendorDetails){
        for (const [key, value] of Object.entries(vendorDetails)) {
            purchaseOrder.vendorDetails[key] = value;
        }
    }
    if(productDetails){
        for (const [key, value] of Object.entries(productDetails)) {
            purchaseOrder.productDetails[key] = value;
        }
    }
    if(pricingDetails){
        for (const [key, value] of Object.entries(pricingDetails)) {
            purchaseOrder.pricingDetails[key] = value;
        }
    }
    if(approvalForm){
        for (const [key, value] of Object.entries(approvalForm)) {
            purchaseOrder.approvalForm[key] = value;
        }
    }
    if(eWayBillDetails){
        for (const [key, value] of Object.entries(eWayBillDetails)) {
            purchaseOrder.eWayBillDetails[key] = value;
        }
    }
}

module.exports = {generatePurchaseOrderNumber,handleUpdate};
