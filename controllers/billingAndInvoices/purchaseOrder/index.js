const SaleInvoice = require("../../../models/billingAndInvoices/saleInvoice");
const ApiResponseHandler = require("../../../utils/responseHandler");
const validations = require("./validations");
const { handleUpdate, generatePurchaseOrderNumber } = require("./utils");
const Error400 = require("../../../errors/Error400");
const Error404 = require("../../../errors/Error404");
const mongoose = require("mongoose");
const cloudinaryServices = require("../../../services/cloudinary");
const DeliveryNote = require("../../../models/billingAndInvoices/deliveryNote");
const PurchaseOrder = require("../../../models/billingAndInvoices/purchaseOrder");
const purchaseOrder = require("../../../routes/billingAndInvoices/purchaseOrder");


const createOrder = async (req, res) => {
    try {
        const { purchaseOrderDetails, vendorDetails, productDetails, pricingDetails, approvalForm, eWayBillDetails } = req.body
        const { uploadedProof, eWayBillUploaded } = req.files

        approvalForm.uploadedProof = uploadedProof?.length > 0 ? uploadedProof[0]?.path : null;
        eWayBillDetails.eWayBillUploaded = eWayBillUploaded?.length > 0 ? eWayBillUploaded[0]?.path : null;

        const  purchaseOrderNumber = await generatePurchaseOrderNumber(purchaseOrderDetails?.companyName);
        purchaseOrderDetails.purchaseOrderNumber = purchaseOrderNumber

        validations.validatePurchaseOrderDetails(purchaseOrderDetails);
        validations.validateVendorDetails(vendorDetails);
        validations.validateProductDetails(productDetails);
        validations.validatePricingDetails(pricingDetails);
        validations.validateApprovalForm(approvalForm);
        validations.validateEWayBillDetails(eWayBillDetails);

        const  purchaseOrder = await PurchaseOrder.create({  purchaseOrderDetails,  vendorDetails, productDetails, pricingDetails, approvalForm, eWayBillDetails })

        ApiResponseHandler.success(req, res, purchaseOrder.toJSON(), "purchaseOrder created successfully");

    } catch (error) {
        if (process.env.NODE_ENV === "development") console.log(error);
        if(req.files){
            if(req.files.uploadedProof?.length > 0){
                await cloudinaryServices.deleteFromCloudinary(req.files.uploadedProof[0]?.path);
            }
            if(req.files.eWayBillUploaded?.length > 0){
                await cloudinaryServices.deleteFromCloudinary(req.files.eWayBillUploaded[0]?.path);
            }
        }
        ApiResponseHandler.error(req, res, error);
    }
}

const updateInvoice = async (req, res) => {
    try {
         const { purchaseOrderDetails, vendorDetails, productDetails, pricingDetails, approvalForm, eWayBillDetails } = req.body
        const uploadedProof = req.files.uploadedProof?.length > 0 ? req.files?.uploadedProof[0]?.path : null;
        const eWayBillUploaded = req.files.eWayBillUploaded?.length > 0 ? req.files?.eWayBillUploaded[0]?.path : null;
        const { id } = req.params

        if (!id) {
            throw new Error400("Invalid purchaseOrder ID is required");
        }
        if (!mongoose.Types.ObjectId.isValid(id)) {
            throw new Error400("Invalid  purchaseOrder ID");
        }

        const purchaseOrder = await PurchaseOrder.findById(id)
        if (!purchaseOrder) {
            throw new Error404("purchaseOrder not found");
        }
        let oldUploadedProof = purchaseOrder.approvalForm.uploadedProof;
        let oldEWayBillUploaded = purchaseOrder.eWayBillDetails.eWayBillUploaded;
        if (uploadedProof) {
            purchaseOrder.approvalForm.uploadedProof = uploadedProof  
        }

        if (eWayBillUploaded) {
            purchaseOrder.eWayBillDetails.eWayBillUploaded = eWayBillUploaded  
        }

        handleUpdate(purchaseOrder, {  purchaseOrderDetails, vendorDetails, productDetails, pricingDetails, approvalForm, eWayBillDetails })

        validations.validatePurchaseOrderDetails(purchaseOrder.purchaseOrderDetails);
        validations.validateVendorDetails(purchaseOrder.vendorDetails);
        validations.validateProductDetails(purchaseOrder.productDetails);
        validations.validatePricingDetails(purchaseOrder.pricingDetails);
        validations.validateApprovalForm(purchaseOrder.approvalForm);
        validations.validateEWayBillDetails(purchaseOrder.eWayBillDetails);

        await purchaseOrder.save()

        if (oldUploadedProof.toString() !== purchaseOrder.approvalForm.uploadedProof.toString()) {
            await cloudinaryServices.deleteFromCloudinary(oldUploadedProof);
        
        }
        if (oldEWayBillUploaded.toString() !== purchaseOrder.eWayBillDetails.eWayBillUploaded.toString()) {
             await cloudinaryServices.deleteFromCloudinary(oldEWayBillUploaded);
        }

        ApiResponseHandler.success(req, res, purchaseOrder.toJSON(), "Invoice updated successfully");

    }
    catch (error) {
        if (process.env.NODE_ENV === "development") console.log(error);
        if(req.files){
            if(req.files.uploadedProof?.length > 0){
                await cloudinaryServices.deleteFromCloudinary(req.files.uploadedProof[0]?.path);
            }
            if(req.files.eWayBillUploaded?.length > 0){
                await cloudinaryServices.deleteFromCloudinary(req.files.eWayBillUploaded[0]?.path);
            }
        }
        ApiResponseHandler.error(req, res, error);
    }
}

const getAllPurchaseOrders = async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 10));
        const skip = (page - 1) * limit;

        const { VendorName, fromDate, toDate } = req.query;
        
        const matchStage = {};
        if (VendorName) {
            matchStage['vendorDetails.vendorName'] = { $regex: VendorName, $options: 'i' };
        }
        if (fromDate || toDate) {
            matchStage['purchaseOrderDetails.invoiceDate'] = {};
            if (fromDate) matchStage['purchaseOrderDetails.invoiceDate'].$gte = new Date(fromDate).setHours(0, 0, 0, 0);
            if (toDate) matchStage['purchaseOrderDetails.invoiceDate'].$lte = new Date(toDate).setHours(23, 59, 59, 999);
        }

        const pipeline = [
            ...(Object.keys(matchStage).length > 0 ? [{ $match: matchStage }] : []),
            
            {
                $project: {
                    purchaseOrderNumber: "$purchaseOrderDetails.PurchaseOrderNumber",
                    date: "$purchaseOrderDetails.date",
                    vendorName: "$vendorDetails.vendorName",
                    vendorCode: "$vendorDetails.vendorCode",
                    productsNames: {
                        $map: {
                            input: "$productDetails.productName",  
                            as: "name",
                            in: "$$name"
                        }
                    },
                    amount: "$pricingDetails.finalAmountIncludingGST",
                    approvalStatus: "$approvalForm.status",
                    createdAt: 1
                }
            },
            
            { $sort: { createdAt: -1 } },
            
            {
                $facet: {
                    data: [{ $skip: skip }, { $limit: limit }],
                    totalCount: [{ $count: "count" }]
                }
            }
        ];

        const [result] = await  PurchaseOrder.aggregate(pipeline);
        
        const purchaseOrders = (result.data || []).map((order, index) => ({
            srNo: skip + index + 1,
            ...order,
            purchaseOrderDate: order.date?.toISOString?.()?.split('T')[0],
            amount: parseFloat(order.amount?.toFixed(2) || 0),
        }));

        const totalCount = result.totalCount[0]?.count || 0;

        const response = {
            purchaseOrders,
            pagination: {
                currentPage: page,
                limit,
                totalCount,
                totalPages: Math.ceil(totalCount / limit),
                hasNextPage: page < Math.ceil(totalCount / limit),
                hasPrevPage: page > 1,
                count: purchaseOrders.length
            }
        };

        ApiResponseHandler.success(req, res, response, "Invoices fetched successfully");

    } catch (error) {
        console.error('Error fetching invoices:', error);
        ApiResponseHandler.error(req, res, error);
    }
};

const getPurchaseOrder = async (req, res) => {
    try{
        const { id } = req.params
        if (!id) {
            throw new Error400("Purchase Order ID is required");
        }
        if (!mongoose.Types.ObjectId.isValid(id)) {
            throw new Error400("Invalid  Purchase Order ID");
        }
        const purchaseOrder = await  PurchaseOrder.findById(id)
        if (!purchaseOrder) {
            throw new Error404("purchase order not found");
        }
        ApiResponseHandler.success(req, res, purchaseOrder.toJSON(), "purchase order fetched successfully");
    }
    catch (error) {
        if (process.env.NODE_ENV === "development") console.log(error);
        ApiResponseHandler.error(req, res, error);
    }
}

const getGeneratedPurchaseOrder = async (req, res) => {
    try {
        const {id} = req.params
        if (!id) {
            throw new Error400("purchase order ID is required");
        }
        if (!mongoose.Types.ObjectId.isValid(id)) {
            throw new Error400("Invalid  purchase order ID");
        }
        const purchaseOrder = await  PurchaseOrder.findById(id)

        if (!purchaseOrder) {
            throw new Error404("purchase order not found");
        }

        const deliveryNote = await DeliveryNote.findOne({ "deliveryNoteDetails.purchaseOrderReference": purchaseOrder.purchaseOrderDetails.purchaseOrderNumber });

        
        const response = {
            addressDetails:{ billingAddress: purchaseOrder.vendorDetails.billingAddress, shippingAddress: purchaseOrder.vendorDetails.shippingAddress },
            invoiceAndDeliveryDetails: { 
                purchaseOrderNumber: purchaseOrder.purchaseOrderDetails.purchaseOrderNumber || "NA", 
                purchaseOrderDate: purchaseOrder.purchaseOrderDetails.date || "NA", 
                deliveryNoteDate:  deliveryNote?.deliveryNoteDetails?.deliveryNoteDate || "NA",
                deliveryNote: deliveryNote?.deliveryNoteDetails?.deliveryNoteNumber || "NA",
                supplierName: purchaseOrder.vendorDetails.vendorName || "NA",
                supplierAddress: purchaseOrder.vendorDetails.supplierAddress || "NA",
                requestBy: purchaseOrder.purchaseOrderDetails?.requestBy || "NA",
                deliveryDate: deliveryNote?.dispatchDetails?.deliveryDate || "NA",

             },
            productDetails: purchaseOrder.productDetails.map((product )=>{
                return {
                    srNo: product.srNo,
                    descriptionOfGoods: {
                        productName: product.productName,
                        productCode: product.productCode
                    },
                    hsnCode: product.hsnCode,
                    rate: product.rate || 0 ,
                    quantity: product.quantity,
                    unitOfMeasure: product.unitOfMeasure,
                    amount: product.amount,
                }
            }),
            totalAmount: purchaseOrder.pricingDetails.totalAmountIncludingGST,
            approvalFormDetails: purchaseOrder.approvalForm,
            _id: purchaseOrder._id
        }
  
        ApiResponseHandler.success(req, res,  response, "purchase order fetched successfully");
    }
    catch (error) {
        if (process.env.NODE_ENV === "development") console.log(error);
        ApiResponseHandler.error(req, res, error);
    }
}

module.exports = {
    createOrder,
    updateInvoice,
    getPurchaseOrder,
    getAllPurchaseOrders,
    getGeneratedPurchaseOrder
}