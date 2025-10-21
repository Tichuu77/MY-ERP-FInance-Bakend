const Error400 = require("../../../errors/Error400");
const { validatePincode, validPhone, validEmail, validateTime } = require("../../../utils/validation");
const PurchaseOrder = require("../../../models/billingAndInvoices/purchaseOrder");
const SaleInvoice = require("../../../models/billingAndInvoices/saleInvoice");

// ============================================
// COMMON VALIDATORS (100% reusable)
// ============================================

/**
 * Validate company name across all modules
 */
const validateCompanyName = (companyName, fieldLabel = "Company name") => {
  if (!companyName) throw new Error400(`${fieldLabel} is required`);
  
  const validCompanies = ['surgisol', 'envirosolution', 'unisol', 'ignitesphere'];
  if (!validCompanies.includes(companyName.toLowerCase())) {
    throw new Error400(`Invalid company name. Must be one of: ${validCompanies.join(', ')}`);
  }
  
  return true;
};

/**
 * Common approval form validation (used across ALL modules)
 */
const validateApprovalForm = (approvalForm, options = {}) => {
  const fieldPrefix = options.fieldPrefix || "Approval form";
  
  if (!approvalForm) throw new Error400(`${fieldPrefix} is required`);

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
  
  if (!approvalForm.time) throw new Error400("Approval time is required");
  if (!validateTime(approvalForm.time)) {
    throw new Error400("Invalid approval time - must be in HH:MM AM/PM format");
  }
  
  if (!approvalForm.approvalReceivedByName) {
    throw new Error400("Approval received by name is required");
  }
  
  if (!approvalForm.uploadedProof) throw new Error400("Uploaded proof is required");
  
  // Handle both 'status' and 'approvalstatus' field names
  const statusField = approvalForm.status || approvalForm.approvalstatus;
  if (!statusField) throw new Error400("Approval status is required");
  
  const validStatuses = ['approved', 'rejected'];
  if (!validStatuses.includes(statusField.toLowerCase())) {
    throw new Error400("Approval status must be either 'approved' or 'rejected'");
  }
  
  // Handle both 'reason' and 'reasonForApproval' field names
  const reasonField = approvalForm.reason || approvalForm.reasonForApproval;
  if (!reasonField) throw new Error400("Reason for approval is required");
  
  return true;
};

/**
 * Common E-Way Bill validation (Purchase Order & Sale Invoice)
 */
const validateEWayBillDetails = (eway) => {
  if (!eway) throw new Error400("E-Way Bill details are required");

  if (!eway.eWayBillNumber) throw new Error400("E-Way Bill number is required");
  if (!eway.eWayBillDate) throw new Error400("E-Way Bill date is required");
  if (!eway.eWayBillLink) throw new Error400("E-Way Bill link is required");
  if (!eway.eWayBillUploaded) throw new Error400("E-Way Bill upload is required");
  
  return true;
};

/**
 * Common address & contact validation
 */
const validateAddressAndContact = (entity, entityType = "Entity") => {
  if (!entity) throw new Error400(`${entityType} details are required`);
  
  // Name & Code
  const nameField = entity.customerName || entity.vendorName;
  const codeField = entity.customerCode || entity.vendorCode;
  
  if (!nameField) throw new Error400(`${entityType} name is required`);
  if (!codeField) throw new Error400(`${entityType} code is required`);
  
  // Addresses
  if (entity.supplierAddress !== undefined) {
    if (!entity.supplierAddress) throw new Error400("Supplier address is required");
  }
  
  if (!entity.billingAddress) throw new Error400("Billing address is required");
  if (!entity.billingPincode) throw new Error400("Billing pincode is required");
  if (!validatePincode(entity.billingPincode)) throw new Error400("Invalid billing pincode");
  
  if (!entity.shippingAddress) throw new Error400("Shipping address is required");
  if (!entity.shippingPincode) throw new Error400("Shipping pincode is required");
  if (!validatePincode(entity.shippingPincode)) throw new Error400("Invalid shipping pincode");
  
  // Contact info
  if (!entity.phoneNumber) throw new Error400("Phone number is required");
  if (!validPhone(entity.phoneNumber)) throw new Error400("Invalid phone number");
  
  if (!entity.emailId) throw new Error400("Email is required");
  if (!validEmail(entity.emailId)) throw new Error400("Invalid email");
  
  // Contact person
  if (!entity.contactPersonName) throw new Error400("Contact person name is required");
  if (!entity.contactPersonDesignation) {
    throw new Error400("Contact person designation is required");
  }
  if (!entity.contactPersonEmailId) throw new Error400("Contact person email is required");
  if (!validEmail(entity.contactPersonEmailId)) {
    throw new Error400("Invalid contact person email");
  }
  
  const contactPhoneField = entity.contactPersonCellPhoneNumber || entity.contactPersonCellPhoneNo;
  if (!contactPhoneField) {
    throw new Error400("Contact person cell phone number is required");
  }
  if (!validPhone(contactPhoneField)) {
    throw new Error400("Invalid contact person cell phone number");
  }
  
  return true;
};

/**
 * Common pricing & discount validation (Purchase Order & Sale Invoice)
 */
const validatePricingDetails = (pricingDetails) => {
  if (!pricingDetails) throw new Error400("Pricing details are required");

  if (!pricingDetails.orderQuantity) throw new Error400("Order quantity is required");
  if (!pricingDetails.totalOrderValueWithoutGST) {
    throw new Error400("Total order value without GST is required");
  }
  if (!pricingDetails.discountOffered) throw new Error400("Discount offered field is required");
  if (!pricingDetails.gstApplicable) throw new Error400("GST applicable is required");
  
  // GST validations
  if (pricingDetails.sgst === undefined || pricingDetails.sgst === null) {
    throw new Error400("SGST is required");
  }
  if (pricingDetails.cgst === undefined || pricingDetails.cgst === null) {
    throw new Error400("CGST is required");
  }
  if (pricingDetails.igst === undefined || pricingDetails.igst === null) {
    throw new Error400("IGST is required");
  }
  
  if (pricingDetails.igst > 0 && (pricingDetails.cgst > 0 || pricingDetails.sgst > 0)) {
    throw new Error400("Only one tax can be applicable - either IGST or (CGST + SGST)");
  }
  
  if (pricingDetails.gstApplicable < 0 || pricingDetails.igst < 0 || 
      pricingDetails.cgst < 0 || pricingDetails.sgst < 0) {
    throw new Error400("GST, IGST, CGST and SGST must be >= 0");
  }
  
  if (!pricingDetails.finalAmountIncludingGST) {
    throw new Error400("Final amount including GST is required");
  }
  
  validateDiscount(pricingDetails);
  
  return true;
};

/**
 * Discount validation logic
 */
const validateDiscount = (pricingDetails) => {
  const {
    discountOffered,
    discount,
    totalOrderValueWithoutGST,
    finalAmountIncludingGST,
    gstApplicable
  } = pricingDetails;

  if (discountOffered === "yes") {
    if (discount === undefined) throw new Error400("Discount % is required");
    if (discount < 0 || discount > 100) {
      throw new Error400("Discount % must be between 0 and 100");
    }

    // const discountValue = (totalOrderValueWithoutGST * discount) / 100;
    // const afterDiscount = totalOrderValueWithoutGST - discountValue;
    const expectedFinal = Number(totalOrderValueWithoutGST) + (totalOrderValueWithoutGST * (gstApplicable / 100));

    if (Math.round(finalAmountIncludingGST) !== Math.round(expectedFinal)) {
      throw new Error400("Final amount must equal (Order Value   + GST)");
    }

  } else if (discountOffered === "no") {
    if (Number(discount) !== 0) {
      throw new Error400("Discount % must be 0 when discount is not offered");
    }

    const expectedFinal = Number(totalOrderValueWithoutGST) + 
      (Number(totalOrderValueWithoutGST) * (Number(gstApplicable) / 100));
    
    if (Math.round(finalAmountIncludingGST) !== Math.round(expectedFinal)) {
      throw new Error400("Final amount must equal (Order Value + GST)");
    }
  }
  
  return true;
};

/**
 * Common product validation with configurable options
 */
const validateProductDetails = (products, options = {}) => {
  if (!products || !Array.isArray(products) || products.length === 0) {
    throw new Error400("At least one product is required");
  }

  const {
    requireOrderQuantity = false,
    requireCreditQuantity = false,
    requireDebitQuantity = false,
    requirePurchaseOrderNumber = false,
    requireGSTBreakdown = false,
    requireReasonField = null, // 'credit' or 'debit'
    quantityField = 'quantity'
  } = options;

  products.forEach((p, index) => {
    const productLabel = `Product #${index + 1}`;
    
    // Common fields
    if (!p.srNo) throw new Error400(`${productLabel}: Serial number is required`);
    if (!p.productName) throw new Error400(`${productLabel}: Product name is required`);
    if (!p.productCode) throw new Error400(`${productLabel}: Product code is required`);
    if (!p.rate) throw new Error400(`${productLabel}: Rate is required`);
    if (p.rate <= 0) throw new Error400(`${productLabel}: Rate must be > 0`);
    if (!p.hsnCode) throw new Error400(`${productLabel}: HSN code is required`);
    if (!p.unitOfMeasure) throw new Error400(`${productLabel}: Unit of measure is required`);
    if (!p.amount && !p.totalAmount) {
      throw new Error400(`${productLabel}: Amount is required`);
    }
    if ((p.amount && p.amount <= 0) || (p.totalAmount && p.totalAmount <= 0)) {
      throw new Error400(`${productLabel}: Amount must be > 0`);
    }
    
    
    if (!p.lotNumber) throw new Error400(`${productLabel}: Lot number is required`);
   
    // Optional: Total quantity (for credit/debit notes)
    if (p.totalQuantity !== undefined) {
      if (!p.totalQuantity) throw new Error400(`${productLabel}: Total quantity is required`);
      if (p.totalQuantity <= 0) throw new Error400(`${productLabel}: Total quantity must be > 0`);
    }
    
    // Conditional: Purchase Order Number
    if (requirePurchaseOrderNumber) {
      if (!p.purchaseOrderNumber) {
        throw new Error400(`${productLabel}: Purchase order number is required`);
      }
    }
    
    // Conditional: Order Quantity
    if (requireOrderQuantity) {
      if (!p.orderQuantity) throw new Error400(`${productLabel}: Order quantity is required`);
      if (p.orderQuantity <= 0) {
        throw new Error400(`${productLabel}: Order quantity must be > 0`);
      }
    } else {
      // Standard quantity field
        if (!p[quantityField]) throw new Error400(`${productLabel}: Quantity is required`);
        if (p[quantityField] <= 0) throw new Error400(`${productLabel}: Quantity must be > 0`);
    }
    
    // Conditional: Credit Quantity
    if (requireCreditQuantity) {
      if (!p.creditQuantity) throw new Error400(`${productLabel}: Credit quantity is required`);
      if (p.creditQuantity <= 0) throw new Error400(`${productLabel}: Credit quantity must be > 0`);
      
      if (p.totalQuantity && Number(p.creditQuantity) > Number(p.totalQuantity)) {
        throw new Error400(
          `${productLabel}: Credit quantity (${p.creditQuantity}) cannot exceed total (${p.totalQuantity})`
        );
      }
    }
    
    // Conditional: Debit Quantity
    if (requireDebitQuantity) {
      if (!p.debitQuantity) throw new Error400(`${productLabel}: Debit quantity is required`);
      if (p.debitQuantity <= 0) throw new Error400(`${productLabel}: Debit quantity must be > 0`);
      
      if (p.totalQuantity && Number(p.debitQuantity) > Number(p.totalQuantity)) {
        throw new Error400(
          `${productLabel}: Debit quantity (${p.debitQuantity}) cannot exceed total (${p.totalQuantity})`
        );
      }
    }
    
    // Conditional: GST Breakdown (for sale invoice)
    if (requireGSTBreakdown) {
      if (p.igst === undefined || p.igst === null) {
        throw new Error400(`${productLabel}: IGST is required`);
      }
      if (p.cgst === undefined || p.cgst === null) {
        throw new Error400(`${productLabel}: CGST is required`);
      }
      if (p.sgst === undefined || p.sgst === null) {
        throw new Error400(`${productLabel}: SGST is required`);
      }
      
      if (p.igst < 0 || p.cgst < 0 || p.sgst < 0) {
        throw new Error400(`${productLabel}: GST values cannot be negative`);
      }
      
      if (p.igst > 0 && (p.cgst > 0 || p.sgst > 0)) {
        throw new Error400(`${productLabel}: Only IGST or (CGST + SGST) can apply`);
      }

      const totalGST = Number(p.igst) + Number(p.cgst) + Number(p.sgst);
      if (totalGST <= 0) {
        throw new Error400(`${productLabel}: At least one GST value must be > 0`);
      }
      const expectedTotal = Number(p.rate) * Number(p.quantity) * (1 + totalGST / 100);
      const actualTotal = p.totalAmount  ;
      if (Math.round(expectedTotal) !== Math.round(actualTotal)) {
        throw new Error400(
          `${productLabel}: Total amount must equal Rate x Quantity x (1 + GST%)`
        );
      }
    }
    
    // Conditional: Reason for Credit/Debit Note
    if (requireReasonField) {
      const reasonField = requireReasonField === 'credit' 
        ? 'reasonForCreditNote' 
        : 'reasonForDebitNote';
      
      if (!p[reasonField]) {
        throw new Error400(`${productLabel}: Reason for ${requireReasonField} note is required`);
      }
      
      const validReasons = [
        'defectiveStock', 
        'expiredItem', 
        'outOfBoxComplaint', 
        'wrongProduct', 
        'damagePackaging', 
        'excessQuantityProduct', 
        'other'
      ];
      
      if (!validReasons.includes(p[reasonField])) {
        throw new Error400(`${productLabel}: Invalid reason for ${requireReasonField} note `);
      }
      
      if (p[reasonField] === 'other' && (!p.otherReason || p.otherReason.trim() === '')) {
        throw new Error400(`${productLabel}: Other reason must be specified`);
      }
    }
  });
  
  return true;
};

/**
 * Payment status validation (for credit/debit notes)
 */
const validatePaymentStatus = (paymentStatus, options = {}) => {
  const { amountField = 'invoiceAmount' } = options;
  
  if (!paymentStatus) throw new Error400("Payment status is required");
  
  if (!paymentStatus[amountField]) {
    throw new Error400(`${amountField.replace(/([A-Z])/g, ' $1').trim()} is required`);
  }
  if (paymentStatus[amountField] <= 0) {
    throw new Error400("Amount must be greater than 0");
  }
  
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
 * Delivery Note validation
 */
const validateDeliveryNoteDetails = async (deliveryNoteDetails) => {
  if (!deliveryNoteDetails) throw new Error400("Delivery note details are required");
  
  if (!deliveryNoteDetails.deliveryNoteNumber) {
    throw new Error400("Delivery note number is required");
  }
  
  validateCompanyName(deliveryNoteDetails.companyName);
  
  if (!deliveryNoteDetails.deliveryNoteDate) {
    throw new Error400("Delivery note date is required");
  }
  if (!deliveryNoteDetails.deliveryNoteType) {
    throw new Error400("Delivery note type is required");
  }
  
  const validTypes = ['purchase', 'sales'];
  if (!validTypes.includes(deliveryNoteDetails.deliveryNoteType)) {
    throw new Error400("Invalid delivery note type. Must be 'purchase' or 'sales'");
  }
  
  // Validate reference based on type
  if (deliveryNoteDetails.deliveryNoteType === 'purchase') {
    if (!deliveryNoteDetails.purchaseOrderReference) {
      throw new Error400("Purchase order reference is required for purchase delivery notes");
    }

    const purchaseOrder = await PurchaseOrder.findOne({
      "purchaseOrderDetails.purchaseOrderNumber": deliveryNoteDetails.purchaseOrderReference
    });

    if (!purchaseOrder) {
      throw new Error400("Invalid purchase order reference");
    }
  }
  
  if (deliveryNoteDetails.deliveryNoteType === 'sales') {
    if (!deliveryNoteDetails.saleOrderReference) {
      throw new Error400("Sale order reference is required for sales delivery notes");
    }

    const saleInvoice = await SaleInvoice.findOne({
      "invoiceDetails.invoiceNumber": deliveryNoteDetails.saleOrderReference
    });

    if (!saleInvoice) {
      throw new Error400("Invalid sale order reference");
    }
  }
  
  return true;
};

const validateDispatchDetails = (dispatchDetails) => {
  if (!dispatchDetails) throw new Error400("Dispatch details are required");
  
  if (!dispatchDetails.dispatchMode) throw new Error400("Dispatch mode is required");
  
  const validModes = ['air', 'rail', 'road', 'courier'];
  if (!validModes.includes(dispatchDetails.dispatchMode)) {
    throw new Error400("Invalid dispatch mode. Must be one of: air, rail, road, courier");
  }
  
  if (!dispatchDetails.vehicleNumber) throw new Error400("Vehicle number is required");
  if (!dispatchDetails.dispatchedDate) throw new Error400("Dispatch date is required");
  if (!dispatchDetails.deliveryReferenceDocument) {
    throw new Error400("Delivery reference document is required");
  }
  
  return true;
};

const validateStatusDetails = (statusDetails) => {
  if (!statusDetails) throw new Error400("Status details are required");
  
  if (!statusDetails.status) throw new Error400("Status is required");
  
  const validStatuses = ['pendingWithTransporter', 'returned', 'notDelivered', 'delivered'];
  if (!validStatuses.includes(statusDetails.status)) {
    throw new Error400(
      "Invalid status. Must be one of: pendingWithTransporter, returned, notDelivered, delivered"
    );
  }
  
  return true;
};

// ============================================
// EXPORTS
// ============================================

module.exports = {
  // Shared validators
  validateCompanyName,
  validateApprovalForm,
  validateEWayBillDetails,
  validateAddressAndContact,
  validatePricingDetails,
  validateDiscount,
  validateProductDetails,
  validatePaymentStatus,
  
  // Delivery note specific
  validateDeliveryNoteDetails,
  validateDispatchDetails,
  validateStatusDetails,
};