// utils/invoiceNumberGenerator.js
const Error400 = require("../../../errors/Error400");
const SaleInvoice = require("../../../models/billingAndInvoices/saleInvoice");
const ApiResponseHandler = require("../../../utils/responseHandler");

/**
 * Generate the next invoice number for a company
 * Format: IN-PREFIX-DD-MM-YYYY-####
 * Example: IN-SUR-09-09-2025-0001
 */
const generateInvoiceNumber = async (companyName) => {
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

  const companyPrefix = prefixMap[companyName.toLowerCase()] || "GEN";

  const date = new Date();
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  const dateStr = `${day}-${month}-${year}`;

  // Regex to match today's invoices for this company
  const regex = new RegExp(`^IN-${companyPrefix}-${dateStr}-\\d{4}$`);

  // Find latest invoice for this company & date
  const latestInvoice = await SaleInvoice.findOne({
    "invoiceDetails.companyName": companyName,
    "invoiceDetails.invoiceNumber": { $regex: regex },
  })
    .sort({ createdAt: -1 })
    .lean();

  let nextSequence = 1;

  if (latestInvoice) {
    const lastInvoiceNumber = latestInvoice.invoiceDetails.invoiceNumber;
    const parts = lastInvoiceNumber.split("-");
    const lastSeq = parseInt(parts[parts.length - 1], 10);
    nextSequence = lastSeq + 1;
  }

  const sequenceStr = String(nextSequence).padStart(4, "0");
  const newInvoiceNumber = `IN-${companyPrefix}-${dateStr}-${sequenceStr}`;

  return newInvoiceNumber;
} catch (error) {
  if (process.env.NODE_ENV === "development") console.log(error);
ApiResponseHandler.error(req, res, error);
}
};

const handleUpdate = (saleInvoice, obj)=>{
    const {invoiceDetails,customerDetails,productDetails,pricingDetails,approvalForm,eWayBillDetails}=obj
    if(invoiceDetails){
        for (const [key, value] of Object.entries(invoiceDetails)) {
            saleInvoice.invoiceDetails[key] = value;
        }
    }
    if(customerDetails){
        for (const [key, value] of Object.entries(customerDetails)) {
            saleInvoice.customerDetails[key] = value;
        }
    }
    if(productDetails){
        for (const [key, value] of Object.entries(productDetails)) {
            saleInvoice.productDetails[key] = value;
        }
    }
    if(pricingDetails){
        for (const [key, value] of Object.entries(pricingDetails)) {
            saleInvoice.pricingDetails[key] = value;
        }
    }
    if(approvalForm){
        for (const [key, value] of Object.entries(approvalForm)) {
            saleInvoice.approvalForm[key] = value;
        }
    }
    if(eWayBillDetails){
        for (const [key, value] of Object.entries(eWayBillDetails)) {
            saleInvoice.eWayBillDetails[key] = value;
        }
    }
}

module.exports = {generateInvoiceNumber,handleUpdate};
