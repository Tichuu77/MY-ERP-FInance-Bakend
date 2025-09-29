const Error400 = require("../../../errors/Error400");
const {  validPhone, validateTime, } = require("../../../utils/validation");

/**
 * Validate credit note details section
 */
const validateCreditNoteDetails = (creditNoteDetails) => {
  if (!creditNoteDetails) throw new Error400("Credit note details are required");
  
  if (!creditNoteDetails.creditNoteDate) throw new Error400("Credit note date is required");
  
  if (!creditNoteDetails.companyName) throw new Error400("Company name is required");

  if (!creditNoteDetails.justification) throw new Error400("Justification is required");
  
  const validCompanies = ['surgisol', 'envirosolution', 'unisol', 'ignitesphere'];
  if (!validCompanies.includes( creditNoteDetails.companyName.toLowerCase())) {
    throw new Error400("Invalid company name. Must be one of: surgisol, envirosolution, unisol, ignitesphere");
  }
  
  return true;
};

/**
 * Validate customer details section (simplified for credit note)
 */
const validateCustomerDetails = (customerDetails) => {
  if (!customerDetails) throw new Error400("customer details are required");
  
  if (!customerDetails.customerName) throw new Error400("Customer name is required");
  
  if (!customerDetails.saleInvoice) throw new Error400(" Sale invoice is required");
  
  if (!customerDetails.date) throw new Error400("Date is required");
  
  return true;
};

/**
 * Validate product details with credit-specific validations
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
    
    if (!p.creditQuantity) throw new Error400(`${productLabel}: Credit quantity is required`);
    if (p.creditQuantity <= 0) throw new Error400(`${productLabel}: Credit quantity must be greater than 0`);
    
    // Critical validation: debit quantity cannot exceed total quantity
    if (Number(p.creditQuantity) > Number(p.totalQuantity)) {
      throw new Error400(`${productLabel}: credit quantity (${p.creditQuantity}) cannot exceed total quantity (${p.totalQuantity})`);
    }
    
    if (!p.amount) throw new Error400(`${productLabel}: Amount is required`);
    if (p.amount <= 0) throw new Error400(`${productLabel}: Amount must be greater than 0`);
    
    if (!p.reasonForCreditNote) throw new Error400(`${productLabel}: Reason for credit note is required`);
    
    const validReasons = [
      'defectiveStock', 
      'expiredItem', 
      'outOfBoxComplaint', 
      'wrongProduct', 
      'damagePackaging', 
      'excessQuantityProduct', 
      'other'
    ];
    if (!validReasons.includes(p.reasonForCreditNote)) {
      throw new Error400(`${productLabel}: Invalid reason for credit note`);
    }
    
     
    if (p.reasonForCreditNote === 'other' && (!p.otherReason || p.otherReason.trim() === '')) {
      throw new Error400(`${productLabel}: Other reason is required when reason for credit note is 'other'`);
    }
  });
  
  return true;
};

/**
 * Validate payment status section
 */
const validatePaymentStatus = (paymentStatus) => {
  if (!paymentStatus) throw new Error400("Payment status is required");
  
  if (!paymentStatus.invoiceAmount) throw new Error400("Invoice amount is required");
  if (paymentStatus.invoiceAmount <= 0) throw new Error400("Invoice amount must be greater than 0");
  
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
const validateCreditNote = (creditNoteData) => {
  validateCreditNoteDetails(creditNoteData.creditNoteDetails);
  validateCustomerDetails(creditNoteData.customerDetails);
  validateProductDetails(creditNoteData.productDetails);
  validatePaymentStatus(creditNoteData.paymentStatus);
  validateApprovalForm(creditNoteData.approvalForm);
  
  return true;
};

module.exports = {
  validateCreditNoteDetails,
  validateCustomerDetails,
  validateProductDetails,
  validatePaymentStatus,
  validateApprovalForm,
  validateCreditNote,
};