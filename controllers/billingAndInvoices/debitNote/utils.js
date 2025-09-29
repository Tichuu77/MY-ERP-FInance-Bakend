// utils/invoiceNumberGenerator.js
const Error400 = require("../../../errors/Error400");
const DebitNote = require("../../../models/billingAndInvoices/debitNote");

/**
 * Generate the next invoice number for a company
 * Format: IN-PREFIX-DD-MM-YYYY-####
 * Example: IN-SUR-09-09-2025-0001
 */
const generateDebitNoteNumber = async (companyName) => {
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
  const regex = new RegExp(`^DBT-${companyPrefix}-${dateStr}-\\d{4}$`);

  // Find latest invoice for this company & date
  const   latestDebitNote = await  DebitNote.findOne({
    "debitNoteDetails.companyName": companyName,
    "debitNoteDetails.debitNoteNumber": { $regex: regex },
  })
    .sort({ createdAt: -1 })
    .lean();

  let nextSequence = 1;

  if (latestDebitNote) {
    const latestDebitNoteNumber =  latestDebitNote.debitNoteDetails.debitNoteNumber;
    const parts = latestDebitNoteNumber.split("-");
    const lastSeq = parseInt(parts[parts.length - 1], 10);
    nextSequence = lastSeq + 1;
  }

  const sequenceStr = String(nextSequence).padStart(4, "0");
  const  newDebitNoteNumber = `PO-${companyPrefix}-${dateStr}-${sequenceStr}`;

  return newDebitNoteNumber;
} catch (error) {
  if (process.env.NODE_ENV === "development") console.log(error);
   throw error
}
};

const handleUpdate = (debitNote, obj)=>{
    const { debitNoteDetails,vendorDetails,productDetails,paymentStatus,approvalForm}=obj
    if(debitNoteDetails){
      if(debitNoteDetails.debitNoteNumber){
        delete debitNoteDetails.debitNoteNumber
      }
        for (const [key, value] of Object.entries(debitNoteDetails)) {
            debitNote.debitNoteDetails[key] = value;
        }
    }
    if(vendorDetails){
        for (const [key, value] of Object.entries(vendorDetails)) {
            debitNote.vendorDetails[key] = value;
        }
    }
    if(productDetails){
        for (const [key, value] of Object.entries(productDetails)) {
            debitNote.productDetails[key] = value;
        }
    }
    if(paymentStatus){
        for (const [key, value] of Object.entries(paymentStatus)) {
            debitNote.paymentStatus[key] = value;
        }
    }
    if(approvalForm){
        for (const [key, value] of Object.entries(approvalForm)) {
            debitNote.approvalForm[key] = value;
        }
    }
   
}

module.exports = { generateDebitNoteNumber,handleUpdate};
