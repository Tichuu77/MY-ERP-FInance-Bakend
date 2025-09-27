const ApiResponseHandler = require("../../../utils/responseHandler");
const validations = require("./validations");
const DeliveryNote = require("../../../models/billingAndInvoices/deliveryNote");
const { generateDeliveryNoteNumber, handleUpdate } = require("./utils");
const cloudinaryServices = require("../../../services/cloudinary");
const { default: mongoose } = require("mongoose");
const SaleInvoice = require("../../../models/billingAndInvoices/saleInvoice");
const Error404 = require("../../../errors/Error404");
  

  const createDeliveryNote= async (req, res) => {
    try {
         const { deliveryNoteDetails, despatchDetails, statusDetails } = req.body;

        const deliveryReferenceDocument = req.files.deliveryReferenceDocument?.length > 0 ? req.files?.deliveryReferenceDocument[0]?.path : null;

        despatchDetails.deliveryReferenceDocument = deliveryReferenceDocument
         
         const deliveryNoteNumber = await generateDeliveryNoteNumber(deliveryNoteDetails.companyName);
         deliveryNoteDetails.deliveryNoteNumber = deliveryNoteNumber;

        // Validate all sections
        await validations.validateDeliveryNoteDetails(deliveryNoteDetails);
        validations.validateDespatchDetails(despatchDetails);
        validations.validateStatusDetails(statusDetails);

        const deliveryNote = await DeliveryNote.create({ deliveryNoteDetails, despatchDetails, statusDetails });
        ApiResponseHandler.success(req, res, deliveryNote.toJSON(), "Delivery Note fetched successfully");
    }
    catch (error) {
        if (process.env.NODE_ENV === "development") console.log(error);
        if(req.files.deliveryReferenceDocument?.length > 0){
            await cloudinaryServices.deleteFromCloudinary(req.files.deliveryReferenceDocument[0]?.path);
        }
        ApiResponseHandler.error(req, res, error);
    }
  }

  const updateDeliveryNote = async (req, res) => {
    try{
        const { id } = req.params;
        const { deliveryNoteDetails, despatchDetails, statusDetails } = req.body;
        const deliveryReferenceDocument = req.files.deliveryReferenceDocument?.length > 0 ? req.files?.deliveryReferenceDocument[0]?.path : null;
       if(deliveryReferenceDocument){
            despatchDetails.deliveryReferenceDocument = deliveryReferenceDocument
       }
        
        if (!id) {
            throw new Error400("Invoice ID is required");
        }
        if (!mongoose.Types.ObjectId.isValid(id)) {
            throw new Error400("Invalid Invoice ID");
        }

        const deliveryNote = await DeliveryNote.findById(id)
        if (!deliveryNote) {
            throw new Error404("Invoice not found");
        }
        
        if(deliveryNoteDetails.deliveryNoteNumber){
            if(deliveryNoteDetails.deliveryNoteNumber.toString() !== deliveryNote.deliveryNoteDetails.deliveryNoteNumber.toString()){
             deliveryNoteDetails.deliveryNoteNumber = await generateDeliveryNoteNumber(deliveryNoteDetails.companyName);
        } 
        }
       

        const oldDeliveryReferenceDocument = deliveryNote.despatchDetails.deliveryReferenceDocument

        handleUpdate(deliveryNote,{deliveryNoteDetails,despatchDetails,statusDetails})

        // Validate all sections
        await validations.validateDeliveryNoteDetails(deliveryNote.deliveryNoteDetails);
        validations.validateDespatchDetails(deliveryNote.despatchDetails);
        validations.validateStatusDetails(deliveryNote.statusDetails);
        await deliveryNote.save();

         if(oldDeliveryReferenceDocument !== despatchDetails.deliveryReferenceDocument){
            await cloudinaryServices.deleteFromCloudinary(oldDeliveryReferenceDocument);
        }
        ApiResponseHandler.success(req, res, deliveryNote.toJSON(), "Delivery Note updated successfully");
    }
    catch (error) {
        if (process.env.NODE_ENV === "development") console.log(error);
        if(req.files.deliveryReferenceDocument?.length > 0){
            await cloudinaryServices.deleteFromCloudinary(req.files.deliveryReferenceDocument[0]?.path);
        }
        ApiResponseHandler.error(req, res, error);
    }
  }


  const getDeliveryNote = async (req, res) => {
    try{
        const { id } = req.params;
        if (!id) {
            throw new Error400("Invoice ID is required");
        }
        if (!mongoose.Types.ObjectId.isValid(id)) {
            throw new Error400("Invalid Invoice ID");
        }
        const deliveryNote = await DeliveryNote.findById(id)
        if (!deliveryNote) {
            throw new Error404("Invoice not found");
        }
        ApiResponseHandler.success(req, res, deliveryNote.toJSON(), "Invoice fetched successfully");
    }
    catch (error) {
        if (process.env.NODE_ENV === "development") console.log(error);
        ApiResponseHandler.error(req, res, error);
    }
  }

  const getAllDeliveryNotes = async (req, res) => {
    try {
        const deliveryNotes = await DeliveryNote.find({});
        ApiResponseHandler.success(req, res, deliveryNotes, "Invoices fetched successfully");
    }
    catch (error) {
        if (process.env.NODE_ENV === "development") console.log(error);
        ApiResponseHandler.error(req, res, error);
    }
  }

  const getGeneratedDeliveryNotes = async (req, res) => {
    try {
        const { id } = req.params;

        if (!id) {
            throw new Error400("Invoice ID is required");
        }
        if (!mongoose.Types.ObjectId.isValid(id)) {
            throw new Error400("Invalid Invoice ID");
        }
        const deliveryNote = await DeliveryNote.findById(id);

        if(!deliveryNote){
            throw new Error404("Invoice not found");
        }

        let invoice = null

        if(deliveryNote.deliveryNoteDetails.deliveryNoteType === 'sales'){
            invoice = await SaleInvoice.findOne({ "invoiceDetails.invoiceNumber": deliveryNote.deliveryNoteDetails.saleOrderReference });
        }
        else if(deliveryNote.deliveryNoteDetails.deliveryNoteType === 'purchase'){
            invoice = await PurchaseInvoice.findOne({ "invoiceDetails.invoiceNumber": deliveryNote.deliveryNoteDetails.purchaseOrderReference });
        }
        if (!invoice) {
            throw new Error404("Invoice not found");
        }

          const response = {
            addressDetails:{ billingAddress: invoice.customerDetails.billingAddress, shippingAddress: invoice.customerDetails.shippingAddress },
            invoiceAndDeliveryDetails: { 
                
                deliveryNoteDate:  deliveryNote.deliveryNoteDetails.deliveryNoteDate || null,
                deliveryNote:  deliveryNote.deliveryNoteDetails.deliveryNoteNumber || null,
                 
                dispatchedBy: deliveryNote.despatchDetails.despatchMode || null,
                dispatchedDate: deliveryNote.despatchDetails.dispatchedDate || null,
                purchaseOrderNumber: deliveryNote?.deliveryNoteDetails?.purchaseOrderReference || null,
                saleOrderNumber: deliveryNote?.deliveryNoteDetails?.saleOrderReference || null,
                customerName: invoice?.customerDetails?.customerName || null,
                vendorName: invoice?.vendorDetails?.vendorName || null,
             },
            productDetails: invoice.productDetails.map((product )=>{
                return {
                    srNo: product.srNo,
                    descriptionOfGoods: {
                        productName: product.productName,
                        productCode: product.productCode
                    },
                    hsnCode: product.hsnCode,
                    quantity: product.orderQuantity,
                    remarks: deliveryNote.statusDetails.status ,
                    amount: product.totalAmount,
                }
            }),
            totalAmount: invoice.pricingDetails.totalAmountIncludingGST,
            approvalFormDetails:  invoice.approvalForm,
            _id: invoice._id
        }

        ApiResponseHandler.success(req, res, response, "Invoices fetched successfully");
    }
    catch (error) {
        if (process.env.NODE_ENV === "development") console.log(error);
        ApiResponseHandler.error(req, res, error);
    }
  }

  module.exports = {createDeliveryNote,updateDeliveryNote,getDeliveryNote,getAllDeliveryNotes,getGeneratedDeliveryNotes};