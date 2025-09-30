const Error400 = require("../../../errors/Error400");
const PurchaseOrder = require("../../../models/billingAndInvoices/purchaseOrder");
const {
  validateCompanyName,
  validateApprovalForm,
  validateProductDetails,
  validatePaymentStatus
} = require("./common");

/**
 * Validate debit note details section
 */
const validateDebitNoteDetails = (debitNoteDetails) => {
  if (!debitNoteDetails) throw new Error400("Debit note details are required");
  
  if (!debitNoteDetails.debitNoteDate) {
    throw new Error400("Debit note date is required");
  }
  
  validateCompanyName(debitNoteDetails.companyName);

  if (!debitNoteDetails.justification) {
    throw new Error400("Justification is required");
  }
  
  return true;
};

/**
 * Validate vendor details section (simplified for debit note)
 */
const validateVendorDetails = async (vendorDetails) => {
  if (!vendorDetails) throw new Error400("Vendor details are required");
  
  if (!vendorDetails.vendorName) throw new Error400("Vendor name is required");
  if (!vendorDetails.purchaseOrder) throw new Error400("Purchase order reference is required");
  const purchaseOrder = await PurchaseOrder.findOne({ "purchaseOrderDetails.purchaseOrderNumber": vendorDetails.purchaseOrder });
  if (!purchaseOrder) throw new Error400("Purchase order not found");
  if (!vendorDetails.date) throw new Error400("Date is required");
  
  return true;
};

/**
 * Master validation function - validates entire debit note object
 */
const validateDebitNote = async(debitNoteData) => {
  validateDebitNoteDetails(debitNoteData.debitNoteDetails);
  await validateVendorDetails(debitNoteData.vendorDetails);
  
  // Use shared product validator with debit-specific options
  validateProductDetails(debitNoteData.productDetails, {
    requireDebitQuantity: true,
    requireLotNumber: true,
    requireReasonField: 'debit',
     quantityField: 'totalQuantity'
  });
  
  // Use shared payment validator
  validatePaymentStatus(debitNoteData.paymentStatus, {
    amountField: 'purchaseOrderAmount'
  });
  
  // Use shared approval validator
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