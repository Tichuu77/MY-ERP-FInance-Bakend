const Error400 = require("../../../errors/Error400");
const PurchaseOrder = require("../../../models/billingAndInvoices/purchaseOrder");
const SaleInvoice = require("../../../models/billingAndInvoices/saleInvoice");

const validateDeliveryNoteDetails = async (deliveryNoteDetails) => {
  if (!deliveryNoteDetails) throw new Error400("Delivery note details are required");
  
  if (!deliveryNoteDetails.deliveryNoteNumber) throw new Error400("Delivery note number is required");
  if (!deliveryNoteDetails.companyName) throw new Error400("Company name is required");
  
  const validCompanies = ['surgisol', 'envirosolution', 'unisol', 'ignitesphere'];
  if (!validCompanies.includes(deliveryNoteDetails.companyName)) {
    throw new Error400("Invalid company name. Must be one of: surgisol, envirosolution, unisol, ignitesphere");
  }
  
  if (!deliveryNoteDetails.deliveryNoteDate) throw new Error400("Delivery note date is required");
  if (!deliveryNoteDetails.deliveryNoteType) throw new Error400("Delivery note type is required");
  
  const validTypes = ['purchase', 'sales'];
  if (!validTypes.includes(deliveryNoteDetails.deliveryNoteType)) {
    throw new Error400("Invalid delivery note type. Must be either 'purchase' or 'sales'");
  }
  
  // Validate reference based on delivery note type
  if (deliveryNoteDetails.deliveryNoteType === 'purchase') {
    if (!deliveryNoteDetails.purchaseOrderReference) {
      throw new Error400("Purchase order reference is required for purchase delivery notes");
    }

    const purchaseOrder = await PurchaseOrder.findOne({  "purchaseOrderDetails.purchaseOrderNumber": deliveryNoteDetails.purchaseOrderReference });

    if (!purchaseOrder) {
      throw new Error400("Invalid purchase order reference");
    }

    if(deliveryNoteDetails.saleOrderReference){ 
      deliveryNoteDetails.saleOrderReference = undefined
    }
  }
  
  if (deliveryNoteDetails.deliveryNoteType === 'sales') {
    if (!deliveryNoteDetails.saleOrderReference) {
      throw new Error400("Sale order reference is required for sales delivery notes");
    }

    const saleInvoice = await SaleInvoice.findOne({ "invoiceDetails.invoiceNumber": deliveryNoteDetails.saleOrderReference });

    if (!saleInvoice) {
      throw new Error400("Invalid sale order reference");
    }

    if(deliveryNoteDetails.purchaseOrderReference){
      deliveryNoteDetails.purchaseOrderReference = undefined
    }
  }
  
  return true;
};

const validateDespatchDetails = (dispatchDetails) => {
  if (!dispatchDetails) throw new Error400("Dispatch details are required");
  
  if (!dispatchDetails.dispatchMode) throw new Error400("Dispatch mode is required");
  
  const validDespatchModes = ['air', 'rail', 'road', 'courier'];
  if (!validDespatchModes.includes(dispatchDetails.dispatchMode)) {
    throw new Error400("Invalid despatch mode. Must be one of: air, rail, road, courier");
  }
  
  if (!dispatchDetails.vehicleNumber) throw new Error400("Vehicle number is required");
  if (!dispatchDetails.dispatchedDate) throw new Error400("Dispatch date is required");
  if (!dispatchDetails.deliveryReferenceDocument) throw new Error400("Delivery reference document is required");
  
  return true;
};

const validateStatusDetails = (statusDetails) => {
  if (!statusDetails) throw new Error400("Status details are required");
  
  if (!statusDetails.status) throw new Error400("Status is required");
  
  const validStatuses = ['pendingWithTransporter', 'returned', 'notDelivered', 'delivered'];
  if (!validStatuses.includes(statusDetails.status)) {
    throw new Error400("Invalid status. Must be one of: pendingWithTransporter, returned, notDelivered, delivered");
  }
  
  return true;
};

const validateDeliveryNote =  async (deliveryNoteData) => {
  if (!deliveryNoteData) throw new Error400("Delivery note data is required");
  
  // Validate all sections
  await validateDeliveryNoteDetails(deliveryNoteData.deliveryNoteDetails);
  validateDespatchDetails(deliveryNoteData.dispatchDetails);
  validateStatusDetails(deliveryNoteData.statusDetails);
  
  return true;
};

module.exports = {
  validateDeliveryNoteDetails,
  validateDespatchDetails,
  validateStatusDetails,
  validateDeliveryNote,
};