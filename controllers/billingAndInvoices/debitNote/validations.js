const Error400 = require("../../../errors/Error400");
const {  validPhone,  validateTime } = require("../../../utils/validation");

/**
 * Validate debit note details section
 */
const validateDebitNoteDetails = (debitNoteDetails) => {
  if (!debitNoteDetails) throw new Error400("Debit note details are required");
  
  if (!debitNoteDetails.debitNoteDate) throw new Error400("Debit note date is required");
  
  if (!debitNoteDetails.companyName) throw new Error400("Company name is required");

  if (!debitNoteDetails.justification) throw new Error400("Justification is required");
  
  const validCompanies = ['surgisol', 'envirosolution', 'unisol', 'ignitesphere'];
  if (!validCompanies.includes(debitNoteDetails.companyName.toLowerCase())) {
    throw new Error400("Invalid company name. Must be one of: surgisol, envirosolution, unisol, ignitesphere");
  }
  
  return true;
};

/**
 * Validate vendor details section (simplified for debit note)
 */
const validateVendorDetails = (vendorDetails) => {
  if (!vendorDetails) throw new Error400("Vendor details are required");
  
  if (!vendorDetails.vendorName) throw new Error400("Vendor name is required");
  
  if (!vendorDetails.purchaseOrder) throw new Error400("Purchase order reference is required");
  
  if (!vendorDetails.date) throw new Error400("Date is required");
  
  return true;
};

/**
 * Validate product details with debit-specific validations
 */
const validateProductDetails = (products) => {
  if (!products || !Array.isArray(products) || products.length === 0) {
    throw new Error400("At least one product is required");
  }

  products.forEach((p, index) => {
    const productLabel = `Product #${index + 1}`;
    
    if (!p.srNo) throw new Error400(`${productLabel}: Serial number is required`);
    
    if (!p.productName) throw new Error400(`${productLabel}: Product name is required`);
    
    if (!p.productCode) throw new Error400(`${productLabel}: Product code is required`);
    
    if (!p.rate) throw new Error400(`${productLabel}: Rate is required`);
    if (p.rate <= 0) throw new Error400(`${productLabel}: Rate must be greater than 0`);
    
    if (!p.hsnCode) throw new Error400(`${productLabel}: HSN code is required`);
    
    if (!p.lotNumber) throw new Error400(`${productLabel}: Lot number is required`);
    
    if (!p.totalQuantity) throw new Error400(`${productLabel}: Total quantity is required`);
    if (p.totalQuantity <= 0) throw new Error400(`${productLabel}: Total quantity must be greater than 0`);
    
    if (!p.unitOfMeasure) throw new Error400(`${productLabel}: Unit of measure is required`);
    
    if (!p.debitQuantity) throw new Error400(`${productLabel}: Debit quantity is required`);
    if (p.debitQuantity <= 0) throw new Error400(`${productLabel}: Debit quantity must be greater than 0`);
    
    // Critical validation: debit quantity cannot exceed total quantity
    if (Number(p.debitQuantity) > Number(p.totalQuantity)) {
      throw new Error400(`${productLabel}: Debit quantity (${p.debitQuantity}) cannot exceed total quantity (${p.totalQuantity})`);
    }
    
    if (!p.amount) throw new Error400(`${productLabel}: Amount is required`);
    if (p.amount <= 0) throw new Error400(`${productLabel}: Amount must be greater than 0`);
    
    if (!p.reasonForDebitNote) throw new Error400(`${productLabel}: Reason for debit note is required`);
    
    const validReasons = [
      'defectiveStock', 
      'expiredItem', 
      'outOfBoxComplaint', 
      'wrongProduct', 
      'damagePackaging', 
      'excessQuantityProduct', 
      'other'
    ];
    if (!validReasons.includes(p.reasonForDebitNote)) {
      throw new Error400(`${productLabel}: Invalid reason for debit note`);
    }
    
     
    if (p.reasonForDebitNote === 'other' && (!p.otherReason || p.otherReason.trim() === '')) {
      throw new Error400(`${productLabel}: Other reason is required when reason for debit note is 'other'`);
    }
  });
  
  return true;
};

/**
 * Validate payment status section
 */
const validatePaymentStatus = (paymentStatus) => {
  if (!paymentStatus) throw new Error400("Payment status is required");
  
  if (!paymentStatus.purchaseOrderAmount) throw new Error400("Purchase order amount is required");
  if (paymentStatus.purchaseOrderAmount <= 0) throw new Error400("Purchase order amount must be greater than 0");
  
  if (!paymentStatus.paidOn) throw new Error400("Paid on date is required");
  
  if (!paymentStatus.balanceDueDate) throw new Error400("Balance due date is required");
  
  const paidOnDate = new Date(paymentStatus.paidOn);
  const balanceDueDate = new Date(paymentStatus.balanceDueDate);
  
  if (balanceDueDate < paidOnDate) {
    throw new Error400("Balance due date cannot be before paid on date");
  }
  
  return true;
};

/**
 * Validate approval form section
 */
const validateApprovalForm = (approvalForm) => {
  if (!approvalForm) throw new Error400("Approval form is required");

  if (!approvalForm.name) throw new Error400("Approver name is required");
  
  if (!approvalForm.designation) throw new Error400("Approver designation is required");
  
  if (!approvalForm.receivedVia) throw new Error400("Received via is required");
  const validReceivedVia = ['email', 'whatsapp'];
  if (!validReceivedVia.includes(approvalForm.receivedVia.toLowerCase())) {
    throw new Error400("Received via must be either 'email' or 'whatsapp'");
  }
  
  if (!approvalForm.contactNumber) throw new Error400("Contact number is required");
  if (!validPhone(approvalForm.contactNumber)) throw new Error400("Invalid contact number");
  
  if (!approvalForm.date) throw new Error400("Approval date is required");

   if(!approvalForm.time) throw new Error400("Approval time is required");
  
    if(!validateTime(approvalForm.time)) throw new Error400("Invalid approval time it should be in HH:MM AM/PM format");
    
  
  if (!approvalForm.approvalReceivedByName) throw new Error400("Approval received by name is required");
  
  if (!approvalForm.uploadedProof) throw new Error400("Uploaded proof is required");
  
  if (!approvalForm.approvalstatus) throw new Error400("Approval status is required");
  const validStatuses = ['approved', 'rejected'];
  if (!validStatuses.includes(approvalForm.approvalstatus.toLowerCase())) {
    throw new Error400("Approval status must be either 'approved' or 'rejected'");
  }
  
  if (!approvalForm.reasonForApproval) throw new Error400("Reason for approval is required");
  
  return true;
};

/**
 * Master validation function - validates entire debit note object
 */
const validateDebitNote = (debitNoteData) => {
  validateDebitNoteDetails(debitNoteData.debitNoteDetails);
  validateVendorDetails(debitNoteData.vendorDetails);
  validateProductDetails(debitNoteData.productDetails);
  validatePaymentStatus(debitNoteData.paymentStatus);
  validateApprovalForm(debitNoteData.approvalForm);
  
  return true;
};

module.exports = {
  validateDebitNoteDetails,
  validateVendorDetails,
  validateProductDetails,
  validatePaymentStatus,
  validateApprovalForm,
  validateDebitNote,  
};