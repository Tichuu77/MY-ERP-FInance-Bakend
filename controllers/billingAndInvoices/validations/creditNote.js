const Error400 = require("../../../errors/Error400");
const SaleInvoice = require("../../../models/billingAndInvoices/saleInvoice");
const {
  validateCompanyName,
  validateApprovalForm,
  validateProductDetails,
  validatePaymentStatus,
  validateAddressAndContact
} = require("./common");

/**
 * Validate credit note details section
 */
const validateCreditNoteDetails = (creditNoteDetails) => {
  if (!creditNoteDetails) throw new Error400("Credit note details are required");
  
  if (!creditNoteDetails.creditNoteDate) {
    throw new Error400("Credit note date is required");
  }
  
  validateCompanyName(creditNoteDetails.companyName);

  if (!creditNoteDetails.justification) {
    throw new Error400("Justification is required");
  }
  
  return true;
};

/**
 * Validate customer details section (simplified for credit note)
 */
const validateCustomerDetails = async (customerDetails) => {
  if (!customerDetails) throw new Error400("Customer details are required");
  
  if (!customerDetails.customerName) throw new Error400("Customer name is required");
  if (!customerDetails.saleInvoice) throw new Error400("Sale invoice is required");
  const saleInvoice = await SaleInvoice.findOne({ "invoiceDetails.invoiceNumber": customerDetails.saleInvoice });
  if (!saleInvoice) throw new Error400("Sale invoice not found");
  if (!customerDetails.date) throw new Error400("Date is required");
  
  return true;
};

/**
 * Master validation function - validates entire credit note object
 */
const validateCreditNote = async (creditNoteData) => {
  validateCreditNoteDetails(creditNoteData.creditNoteDetails);
  await  validateCustomerDetails(creditNoteData.customerDetails);
  
  // Use shared product validator with credit-specific options
  validateProductDetails(creditNoteData.productDetails, {
    requireCreditQuantity: true,
    requireLotNumber: true,
    requireReasonField: 'credit',
    quantityField: 'totalQuantity'
  });
  
  // Use shared payment validator
  validatePaymentStatus(creditNoteData.paymentStatus, {
    amountField: 'invoiceAmount'
  });
  
  // Use shared approval validator
  validateApprovalForm(creditNoteData.approvalForm);
  
  return true;
};

module.exports = {
  validateCreditNoteDetails,
  validateCustomerDetails,
  validateCreditNote,
};