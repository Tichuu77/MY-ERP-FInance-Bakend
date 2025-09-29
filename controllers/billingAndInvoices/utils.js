// utils/documentNumberGenerator.js
const Error400 = require("../../errors/Error400");
const SaleInvoice = require("../../models/billingAndInvoices/saleInvoice");
const PurchaseOrder = require("../../models/billingAndInvoices/purchaseOrder");
const DebitNote = require("../../models/billingAndInvoices/debitNote");
const CreditNote = require("../../models/billingAndInvoices/creditNote");
const DeliveryNote = require("../../models/billingAndInvoices/deliveryNote");

/**
 * Map prefix based on company
 */
const getPrefixMap = () => ({
  surgisol: "SUR",
  envirosolution: "ENV",
  unisol: "UNI",
  ignitesphere: "IGN",
});

/**
 * Validate company name
 */
const validateCompanyName = (companyName) => {
  if (!companyName) {
    throw new Error400("Company name is required to generate document number");
  }
  if (!["surgisol", "envirosolution", "unisol", "ignitesphere"].includes(companyName.toLowerCase())) {
    throw new Error400("Invalid company name");
  }
};

/**
 * Get formatted date string (DD-MM-YYYY)
 */
const getDateString = () => {
  const date = new Date();
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
};

/**
 * Generate document number based on type
 * @param {string} companyName - Company name
 * @param {string} documentType - Type of document (invoice, purchaseOrder, debitNote, creditNote, deliveryNote)
 * @returns {Promise<string>} Generated document number
 */
const generateDocumentNumber = async (companyName, documentType) => {
  try {
    validateCompanyName(companyName);

    const prefixMap = getPrefixMap();
    const companyPrefix = prefixMap[companyName.toLowerCase()] || "UNI";
    const dateStr = getDateString();

    // Configuration for each document type
    const documentConfig = {
      invoice: {
        prefix: "IN",
        model: SaleInvoice,
        fieldPath: "invoiceDetails",
        numberField: "invoiceNumber"
      },
      purchaseOrder: {
        prefix: "PO",
        model: PurchaseOrder,
        fieldPath: "purchaseOrderDetails",
        numberField: "purchaseOrderNumber"
      },
      debitNote: {
        prefix: "DBT",
        model: DebitNote,
        fieldPath: "debitNoteDetails",
        numberField: "debitNoteNumber"
      },
      creditNote: {
        prefix: "CRN",
        model: CreditNote,
        fieldPath: "creditNoteDetails",
        numberField: "creditNoteNumber"
      },
      deliveryNote: {
        prefix: "DLN",
        model: DeliveryNote,
        fieldPath: "deliveryNoteDetails",
        numberField: "deliveryNoteNumber"
      }
    };

    const config = documentConfig[documentType];
    if (!config) {
      throw new Error400("Invalid document type");
    }

    // Regex to match today's documents for this company
    const regex = new RegExp(`^${config.prefix}-${companyPrefix}-${dateStr}-\\d{4}$`);

    // Build query dynamically
    const query = {
      [`${config.fieldPath}.companyName`]: companyName,
      [`${config.fieldPath}.${config.numberField}`]: { $regex: regex }
    };

    // Find latest document for this company & date
    const latestDocument = await config.model.findOne(query)
      .sort({ createdAt: -1 })
      .lean();

    let nextSequence = 1;

    if (latestDocument) {
      const lastDocumentNumber = latestDocument[config.fieldPath][config.numberField];
      const parts = lastDocumentNumber.split("-");
      const lastSeq = parseInt(parts[parts.length - 1], 10);
      nextSequence = lastSeq + 1;
    }

    const sequenceStr = String(nextSequence).padStart(4, "0");
    const newDocumentNumber = `${config.prefix}-${companyPrefix}-${dateStr}-${sequenceStr}`;

    return newDocumentNumber;
  } catch (error) {
    if (process.env.NODE_ENV === "development") console.log(error);
    throw error;
  }
};

/**
 * Generic update handler for nested document fields
 * @param {Object} document - Mongoose document to update
 * @param {Object} updates - Update object with nested fields
 * @param {Array<string>} allowedFields - List of allowed top-level fields
 * @param {string} numberField - Name of the number field to delete (e.g., 'invoiceNumber')
 */
const handleUpdate = (document, updates, allowedFields, numberField = null) => {
  allowedFields.forEach(field => {
    if (updates[field]) {
      // Remove auto-generated number field if exists
      if (numberField && updates[field][numberField]) {
        delete updates[field][numberField];
      }
      
      // Update each property
      for (const [key, value] of Object.entries(updates[field])) {
        document[field][key] = value;
      }
    }
  });
};

/**
 * Update Sale Invoice
 */
const updateSaleInvoice = (saleInvoice, obj) => {
  handleUpdate(
    saleInvoice,
    obj,
    ['invoiceDetails', 'customerDetails', 'productDetails', 'pricingDetails', 'approvalForm', 'eWayBillDetails'],
    'invoiceNumber'
  );
};

/**
 * Update Purchase Order
 */
const updatePurchaseOrder = (purchaseOrder, obj) => {
  handleUpdate(
    purchaseOrder,
    obj,
    ['purchaseOrderDetails', 'vendorDetails', 'productDetails', 'pricingDetails', 'approvalForm', 'eWayBillDetails'],
    'purchaseOrderNumber'
  );
};

/**
 * Update Debit Note
 */
const updateDebitNoteFunc = (debitNote, obj) => {
  handleUpdate(
    debitNote,
    obj,
    ['debitNoteDetails', 'vendorDetails', 'productDetails', 'paymentStatus', 'approvalForm'],
    'debitNoteNumber'
  );
};

/**
 * Update Credit Note
 */
const updateCreditNoteFunc = (creditNote, obj) => {
  handleUpdate(
    creditNote,
    obj,
    ['creditNoteDetails', 'customerDetails', 'productDetails', 'paymentStatus', 'approvalForm'],
    'creditNoteNumber'
  );
};

/**
 * Update Delivery Note
 */
const updateDeliveryNoteFunc = (deliveryNote, obj) => {
  handleUpdate(
    deliveryNote,
    obj,
    ['deliveryNoteDetails', 'dispatchDetails', 'statusDetails'],
    'deliveryNoteNumber'
  );
};

// Backward compatibility - individual generator functions
const generateInvoiceNumber = (companyName) => generateDocumentNumber(companyName, 'invoice');
const generatePurchaseOrderNumber = (companyName) => generateDocumentNumber(companyName, 'purchaseOrder');
const generateDebitNoteNumber = (companyName) => generateDocumentNumber(companyName, 'debitNote');
const generateCreditNoteNumber = (companyName) => generateDocumentNumber(companyName, 'creditNote');
const generateDeliveryNoteNumber = (companyName) => generateDocumentNumber(companyName, 'deliveryNote');

module.exports = {
  // Main function
  generateDocumentNumber,
  
  // Individual generators (for backward compatibility)
  generateInvoiceNumber,
  generatePurchaseOrderNumber,
  generateDebitNoteNumber,
  generateCreditNoteNumber,
  generateDeliveryNoteNumber,
  
  // Update handlers
  updateSaleInvoice,
  updatePurchaseOrder,
  updateDebitNoteFunc,
  updateCreditNoteFunc,
  updateDeliveryNoteFunc
}; 