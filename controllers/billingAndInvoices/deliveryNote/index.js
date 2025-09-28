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
         const { deliveryNoteDetails, dispatchDetails, statusDetails } = req.body;

        const deliveryReferenceDocument = req.files.deliveryReferenceDocument?.length > 0 ? req.files?.deliveryReferenceDocument[0]?.path : null;

        dispatchDetails.deliveryReferenceDocument = deliveryReferenceDocument
         
         const deliveryNoteNumber = await generateDeliveryNoteNumber(deliveryNoteDetails.companyName);
         deliveryNoteDetails.deliveryNoteNumber = deliveryNoteNumber;

        // Validate all sections
        await validations.validateDeliveryNoteDetails(deliveryNoteDetails);
        validations.validateDespatchDetails(dispatchDetails);
        validations.validateStatusDetails(statusDetails);

        const deliveryNote = await DeliveryNote.create({ deliveryNoteDetails, dispatchDetails, statusDetails });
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
        const { deliveryNoteDetails, dispatchDetails, statusDetails } = req.body;
        const deliveryReferenceDocument = req.files.deliveryReferenceDocument?.length > 0 ? req.files?.deliveryReferenceDocument[0]?.path : null;
       if(deliveryReferenceDocument){
            dispatchDetails.deliveryReferenceDocument = deliveryReferenceDocument
       }
        
        if (!id) {
            throw new Error400("Delivery Note ID is required");
        }
        if (!mongoose.Types.ObjectId.isValid(id)) {
            throw new Error400("Invalid  Delivery Note ID");
        }

        const deliveryNote = await DeliveryNote.findById(id)
        if (!deliveryNote) {
            throw new Error404("Delivery Note not found");
        }
        
        if(deliveryNoteDetails.deliveryNoteNumber){
            if(deliveryNoteDetails.deliveryNoteNumber.toString() !== deliveryNote.deliveryNoteDetails.deliveryNoteNumber.toString()){
             deliveryNoteDetails.deliveryNoteNumber = await generateDeliveryNoteNumber(deliveryNoteDetails.companyName);
        } 
        }
       

        const oldDeliveryReferenceDocument = deliveryNote.dispatchDetails.deliveryReferenceDocument

        handleUpdate(deliveryNote,{deliveryNoteDetails,dispatchDetails,statusDetails})

        // Validate all sections
        await validations.validateDeliveryNoteDetails(deliveryNote.deliveryNoteDetails);
        validations.validateDespatchDetails(deliveryNote.dispatchDetails);
        validations.validateStatusDetails(deliveryNote.statusDetails);
        await deliveryNote.save();

         if(oldDeliveryReferenceDocument !== dispatchDetails.deliveryReferenceDocument){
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
            throw new Error400("Delivery Note ID is required");
        }
        if (!mongoose.Types.ObjectId.isValid(id)) {
            throw new Error400("Invalid Delivery Note ID");
        }
        const deliveryNote = await DeliveryNote.findById(id)
        if (!deliveryNote) {
            throw new Error404("Delivery Note not found");
        }
        ApiResponseHandler.success(req, res, deliveryNote.toJSON(), "Delivery Note fetched successfully");
    }
    catch (error) {
        if (process.env.NODE_ENV === "development") console.log(error);
        ApiResponseHandler.error(req, res, error);
    }
  }

  const getAllDeliveryNotes = async (req, res) => {
    try {
        const deliveryNotes = await DeliveryNote.find({});
        ApiResponseHandler.success(req, res, deliveryNotes, "Delivery Notes fetched successfully");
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
            throw new Error400("Delivery Note ID is required");
        }
        if (!mongoose.Types.ObjectId.isValid(id)) {
            throw new Error400("Invalid Delivery Note ID");
        }
        const deliveryNote = await DeliveryNote.findById(id);

        if(!deliveryNote){
            throw new Error404("Delivery Note not found");
        }

        let invoice = null

        if(deliveryNote.deliveryNoteDetails.deliveryNoteType === 'sales'){
            invoice = await SaleInvoice.findOne({ "invoiceDetails.invoiceNumber": deliveryNote.deliveryNoteDetails.saleOrderReference });
        }
        else if(deliveryNote.deliveryNoteDetails.deliveryNoteType === 'purchase'){
            invoice = await PurchaseInvoice.findOne({ "invoiceDetails.invoiceNumber": deliveryNote.deliveryNoteDetails.purchaseOrderReference });
        }

          const response = {
            addressDetails:{ billingAddress: invoice.customerDetails.billingAddress, shippingAddress: invoice.customerDetails.shippingAddress },
            invoiceAndDeliveryDetails: { 
                
                deliveryNoteDate:  deliveryNote.deliveryNoteDetails.deliveryNoteDate || "NA",
                deliveryNote:  deliveryNote.deliveryNoteDetails.deliveryNoteNumber || "NA",
                 
                dispatchedBy: deliveryNote.dispatchDetails.despatchMode || "NA",
                dispatchedDate: deliveryNote.dispatchDetails.dispatchedDate || "NA",
                purchaseOrderNumber: deliveryNote?.deliveryNoteDetails?.purchaseOrderReference || "NA",
                saleOrderNumber: deliveryNote?.deliveryNoteDetails?.saleOrderReference || "NA",
                customerName: invoice?.customerDetails?.customerName || "NA",
                vendorName: invoice?.vendorDetails?.vendorName || "NA",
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
            totalAmount: invoice.pricingDetails.finalAmountIncludingGST,
            approvalFormDetails:  invoice.approvalForm,
            _id: invoice._id
        }

        ApiResponseHandler.success(req, res, response, "Delivery Note fetched successfully");
    }
    catch (error) {
        if (process.env.NODE_ENV === "development") console.log(error);
        ApiResponseHandler.error(req, res, error);
    }
  }

  module.exports = {createDeliveryNote,updateDeliveryNote,getDeliveryNote,getAllDeliveryNotes,getGeneratedDeliveryNotes};