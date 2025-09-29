const Error400 = require("../../../errors/Error400");
const { validatePincode, validPhone, validEmail, validateTime } = require("../../../utils/validation");

const validateInvoiceDetails = (invoiceDetails) => {
  if (!invoiceDetails) throw new Error400("Invoice details are required");
  if (!invoiceDetails.invoiceDate) throw new Error400("Invoice date is required");
  if (!invoiceDetails.companyName) throw new Error400("Company name is required");
  if (!invoiceDetails.invoiceNumber) throw new Error400("Invoice number is required");
  if (!invoiceDetails.buyersOrderNo) throw new Error400("Buyers order number is required");
  if (!invoiceDetails.justification) throw new Error400("Justification is required");
  return true;
};

const validateCustomerDetails = (customerDetails) => {
  if (!customerDetails) throw new Error400("Customer details are required");
  if (!customerDetails.customerName) throw new Error400("Customer name is required");
  if (!customerDetails.customerCode) throw new Error400("Customer code is required");
  if (!customerDetails.billingAddress) throw new Error400("Billing address is required");
  if (!customerDetails.billingPincode) throw new Error400("Billing pincode is required");
  if (!validatePincode(customerDetails.billingPincode)) throw new Error400("Invalid billing pincode");
  if (!customerDetails.shippingAddress) throw new Error400("Shipping address is required");
  if (!customerDetails.shippingPincode) throw new Error400("Shipping pincode is required");
  if (!validatePincode(customerDetails.shippingPincode)) throw new Error400("Invalid shipping pincode");
  if (!customerDetails.phoneNumber) throw new Error400("Phone number is required");
  if (!validPhone(customerDetails.phoneNumber)) throw new Error400("Invalid phone number");
  if (!customerDetails.emailId) throw new Error400("Email is required");
  if (!validEmail(customerDetails.emailId)) throw new Error400("Invalid email");
  if (!customerDetails.contactPersonName) throw new Error400("Contact person name is required");
  if (!customerDetails.contactPersonDesignation) throw new Error400("Contact person designation is required");
  if (!customerDetails.contactPersonEmailId) throw new Error400("Contact person email is required");
  if (!validEmail(customerDetails.contactPersonEmailId)) throw new Error400("Invalid contact person email");
  if (!customerDetails.contactPersonCellPhoneNo) throw new Error400("Contact person cell phone number is required");
  if (!validPhone(customerDetails.contactPersonCellPhoneNo)) throw new Error400("Invalid contact person cell phone number");
  return true;
};

const validateProductDetails = (products) => {
  if (!products || !Array.isArray(products) || products.length === 0) {
    throw new Error400("At least one product is required");
  }

  products.forEach((p, index) => {
    if (!p.srNo) throw new Error400(`Product #${index + 1}: SrNo is required`);
    if (!p.productName) throw new Error400(`Product #${index + 1}: Product name is required`);
    if (!p.productCode) throw new Error400(`Product #${index + 1}: Product code is required`);
    if (!p.rate) throw new Error400(`Product #${index + 1}: Rate is required`);
    if (!p.hsnCode) throw new Error400(`Product #${index + 1}: HSN code is required`);
    if (!p.purchaseOrderNumber) throw new Error400(`Product #${index + 1}: Purchase order number is required`);
    if (!p.orderQuantity) throw new Error400(`Product #${index + 1}: Order quantity is required`);
    if (p.orderQuantity <= 0) throw new Error400(`Product #${index + 1}: Order quantity cannot be negative or zero`);
    if (!p.unitOfMeasure) throw new Error400(`Product #${index + 1}: Unit of measure is required`);
    if (p.igst === undefined || p.igst === null) throw new Error400(`Product #${index + 1}: IGST is required`);
    if (p.cgst === undefined || p.cgst === null) throw new Error400(`Product #${index + 1}: CGST is required`);
    if (p.sgst === undefined || p.sgst === null) throw new Error400(`Product #${index + 1}: SGST is required`);
    if (p.igst < 0 || p.cgst < 0 || p.sgst < 0) throw new Error400(`Product #${index + 1}: GST cannot be negative`);
    if (p.igst > 0 && (p.cgst > 0 || p.sgst > 0)) throw new Error400(`Product #${index + 1}: Only one tax can be applicable at a time - either IGST or CGST and SGST`);
    if (!p.totalAmount) throw new Error400(`Product #${index + 1}: Total amount is required`);
  });
  return true;
};

const validatePricingDetails = (pricingDetails) => {
  if (!pricingDetails) throw new Error400("Pricing details are required");

  if (!pricingDetails.orderQuantity) throw new Error400("Order quantity is required");
  if (!pricingDetails.totalOrderValueWithoutGST) throw new Error400("Total order value without GST is required");
  if (!pricingDetails.discountOffered) throw new Error400("Discount offered field is required");
  if (!pricingDetails.gstApplicable) throw new Error400("GST applicable is required");
  if (pricingDetails.sgst === undefined || pricingDetails.sgst === null) throw new Error400("SGST is required");
  if (pricingDetails.cgst === undefined || pricingDetails.cgst === null) throw new Error400("CGST is required");
  if (pricingDetails.igst === undefined || pricingDetails.igst === null) throw new Error400("IGST is required");
  if (pricingDetails.igst > 0 && (pricingDetails.cgst > 0 || pricingDetails.sgst > 0)) throw new Error400("Only one tax can be applicable at a time - either IGST or CGST and SGST");
  if (pricingDetails.gstApplicable < 0 || pricingDetails.igst < 0 || pricingDetails.cgst < 0 || pricingDetails.sgst < 0) throw new Error400("GST, IGST, CGST and SGST should be greater than 0");
  if (!pricingDetails.finalAmountIncludingGST) throw new Error400("Final amount including GST is required");
  // validateDiscount(pricingDetails);

  return true;
};

const validateApprovalForm = (approvalForm) => {
  if (!approvalForm) throw new Error400("Approval form is required");

  if (!approvalForm.name) throw new Error400("Approver name is required");
  if (!approvalForm.designation) throw new Error400("Approver designation is required");
  if (!approvalForm.receivedVia) throw new Error400("Received via is required");
  if (!approvalForm.contactNumber) throw new Error400("Contact number is required");
  if (!validPhone(approvalForm.contactNumber)) throw new Error400("Invalid contact number");
  if (!approvalForm.date) throw new Error400("Approval date is required");
  if (!approvalForm.time) throw new Error400("Approval time is required");

  if (!validateTime(approvalForm.time)) throw new Error400("Invalid approval time it should be in HH:MM AM/PM format");

  if (!approvalForm.approvalReceivedByName) throw new Error400("Approval received by name is required");
  if (!approvalForm.uploadedProof) throw new Error400("Uploaded proof is required");
  if (!approvalForm.status) throw new Error400("Approval status is required");
  if (!approvalForm.reason) throw new Error400("Approval reason is required");
  return true;
};

const validateEWayBillDetails = (eway) => {
  if (!eway) throw new Error400("E-Way Bill details are required");

  if (!eway.eWayBillNumber) throw new Error400("E-Way Bill number is required");
  if (!eway.eWayBillDate) throw new Error400("E-Way Bill date is required");
  if (!eway.eWayBillLink) throw new Error400("E-Way Bill link is required");
  if (!eway.eWayBillUploaded) throw new Error400("E-Way Bill upload is required");
  return true;
};


function validateDiscount(pricingDetails) {
  const {
    discountOffered,
    discount,
    totalOrderValueWithoutGST,
    finalAmountIncludingGST,
    gstApplicable
  } = pricingDetails;

  if (discountOffered === "yes") {
    if (discount === undefined)
      throw new Error400("Discount % is required");

    if (discount < 0 || discount > 100)
      throw new Error400("Discount % must be between 0 and 100");


    const discountValue = (totalOrderValueWithoutGST * discount) / 100;

    const expectedFinal = (totalOrderValueWithoutGST - discountValue) +
      Number((totalOrderValueWithoutGST - discountValue) * (gstApplicable / 100));

    if (Math.round(finalAmountIncludingGST) !== Math.round(expectedFinal))
      throw new Error400("Final amount including GST must equal (Order Value - Discount% + GST)");

  } else if (discountOffered === "no") {
    if (Number(discount) !== 0)
      throw new Error400("Discount % must be 0 when discount is not offered");

    const expectedFinal = Number(totalOrderValueWithoutGST) +
      Number(totalOrderValueWithoutGST * (Number(gstApplicable) / 100));
    if (Math.round(finalAmountIncludingGST) !== Math.round(expectedFinal))
      throw new Error400("Final amount including GST must equal (Order Value + GST)");
  }
}


module.exports = {
  validateInvoiceDetails,
  validateCustomerDetails,
  validateProductDetails,
  validatePricingDetails,
  validateApprovalForm,
  validateEWayBillDetails,
};
