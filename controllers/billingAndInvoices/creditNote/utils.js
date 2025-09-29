// utils/invoiceNumberGenerator.js
const Error400 = require("../../../errors/Error400");
const CreditNote = require("../../../models/billingAndInvoices/creditNote");

/**
 * Generate the next invoice number for a company
 * Format: IN-PREFIX-DD-MM-YYYY-####
 * Example: IN-SUR-09-09-2025-0001
 */
const generateCreditNoteNumber = async (companyName) => {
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
  const regex = new RegExp(`^CRN-${companyPrefix}-${dateStr}-\\d{4}$`);

  // Find latest invoice for this company & date
  const  latestCreditNote = await  CreditNote.findOne({
    "creditNoteDetails.companyName": companyName,
    "creditNoteDetails.creditNoteNumber": { $regex: regex },
  })
    .sort({ createdAt: -1 })
    .lean();

  let nextSequence = 1;

  if (latestCreditNote) {
    const latestCreditNoteNumber =  latestCreditNote.creditNoteDetails.creditNoteNumber;
    const parts = latestCreditNoteNumber.split("-");
    const lastSeq = parseInt(parts[parts.length - 1], 10);
    nextSequence = lastSeq + 1;
  }

  const sequenceStr = String(nextSequence).padStart(4, "0");
  const  newCreditNoteNumber = `CRN-${companyPrefix}-${dateStr}-${sequenceStr}`;

  return newCreditNoteNumber;
} catch (error) {
  if (process.env.NODE_ENV === "development") console.log(error);
   throw error
}
};



const handleUpdate = (creditNote, obj)=>{
    const { creditNoteDetails,customerDetails,productDetails,paymentStatus,approvalForm}=obj
    if(creditNoteDetails){
      if(creditNoteDetails.creditNoteNumber){
        delete creditNoteDetails.creditNoteNumber
      }
        for (const [key, value] of Object.entries(customerDetails)) {
            creditNote.customerDetails[key] = value;
        }
    }
    if(customerDetails){
        for (const [key, value] of Object.entries(customerDetails)) {
            creditNote.customerDetails[key] = value;
        }
    }
    if(productDetails){
        for (const [key, value] of Object.entries(productDetails)) {
            creditNote.productDetails[key] = value;
        }
    }
    if(paymentStatus){
        for (const [key, value] of Object.entries(paymentStatus)) {
            creditNote.paymentStatus[key] = value;
        }
    }
    if(approvalForm){
        for (const [key, value] of Object.entries(approvalForm)) {
            creditNote.approvalForm[key] = value;
        }
    }
   
}

module.exports = {  generateCreditNoteNumber,handleUpdate};
