const Error400 = require("../../../errors/Error400");
const DeliveryNote = require("../../../models/billingAndInvoices/deliveryNote");
 

const generateDeliveryNoteNumber = async (companyName) => {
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
  const regex = new RegExp(`^DLN-${companyPrefix}-${dateStr}-\\d{4}$`);

  // Find latest invoice for this company & date
  const deliveryNote = await DeliveryNote.findOne({
    "deliveryNoteDetails.companyName": companyName,
    "deliveryNoteDetails.deliveryNoteNumber": { $regex: regex },
  })
    .sort({ createdAt: -1 })
    .lean();

  let nextSequence = 1;

  if (deliveryNote) {
    const lastDeliveryNoteNumber = deliveryNote.deliveryNoteDetails.deliveryNoteNumber;
    const parts = lastDeliveryNoteNumber.split("-");
    const lastSeq = parseInt(parts[parts.length - 1], 10);
    nextSequence = lastSeq + 1;
  }

  const sequenceStr = String(nextSequence).padStart(4, "0");
  const newInvoiceNumber = `DEV-${companyPrefix}-${dateStr}-${sequenceStr}`;

  return newInvoiceNumber;
} catch (error) {
  if (process.env.NODE_ENV === "development") console.log(error);
  throw error;
}
};


const handleUpdate = (deliveryNote, obj)=>{
    const {deliveryNoteDetails,dispatchDetails,statusDetails}=obj
    if(deliveryNoteDetails){
      if(deliveryNoteDetails.deliveryNoteNumber){
        delete deliveryNoteDetails.deliveryNoteNumber
      }
        for (const [key, value] of Object.entries(deliveryNoteDetails)) {
            deliveryNote.deliveryNoteDetails[key] = value;
        }
    }
    if(dispatchDetails){
        for (const [key, value] of Object.entries(dispatchDetails)) {
            deliveryNote.dispatchDetails[key] = value;
        }
    }
    if(statusDetails){
        for (const [key, value] of Object.entries(statusDetails)) {
            deliveryNote.statusDetails[key] = value;
        }
    }
    
}

module.exports = {generateDeliveryNoteNumber,handleUpdate}