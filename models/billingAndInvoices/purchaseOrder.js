const mongoose = require('mongoose');

const purchaseOrderSchema = new mongoose.Schema({
    purchaseOrderDetails: {
        purchaseOrderNumber: {
            type: String,
            required: true,
            unique: true
        },
        date: {
            type: Date,
            required: true
        },
        companyName: {
            type: String,
            required: true,
            enum: ['surgisol', 'envirosolution', 'unisol', 'ignitesphere']
        },
        requestBy: {
            type: String,
            required: true
        },
        justification: {
            type: String,
            required: true
        },
    },
    vendorDetails: {
        vendorName: {
            type: String,
            required: true
        },
        vendorCode: {
            type: String,
            required: true
        },
        supplierAddress: {
            type: String,
            required: true
        },
        billingAddress: {
            type: String,
            required: true
        },
        billingPincode: {
            type: String,
            required: true
        },
        shippingAddress: {
            type: String,
            required: true
        },
        shippingPincode: {
            type: String,
            required: true
        },
        phoneNumber: {
            type: String,
            required: true
        },
        emailId: {
            type: String,
            required: true
        },
        contactPersonName: {
            type: String,
            required: true
        },
        contactPersonDesignation: {
            type: String,
            required: true
        },
        contactPersonEmailId:{
            type: String,
            required: true
        },
        contactPersonCellPhoneNumber: {
            type: String,
            required: true
        },
    },
    productDetails: [{
        srNo: {
            type: Number,
            required: true,
        },
        productName: {
            type: String,
            required: true
        },
        rate: {
            type: Number,
            required: true
        },
        productCode: {
            type: String,
            required: true
        },
        lotNumber: {
            type: String,
            required: true
        },
        hsnCode: {
            type: String,
            required: true
        },
        quantity: {
            type: Number,
            required: true
        },
        unitOfMeasure: {
            type: String,
            required: true
        },
        amount: {
            type: Number,
            required: true
        },
    }],
    pricingDetails: {
        orderQuantity: {
            type: Number,
            required: true
        },
        totalOrderValueWithoutGST: {
            type: Number,
            required: true
        },
        discountOffered: {
            type: String,
            required: true,
            enum: ['yes', 'no']
        },
        discount: {
            type: Number,
            default: 0
        },
        gstApplicable: {
            type: Number,
            required: true
        },
        sgst: {
            type: Number,
            required: true
        },
        cgst: {
            type: Number,
            required: true
        },
        igst: {
            type: Number,
            required: true
        },
        finalAmountIncludingGST: {
            type: Number,
            required: true
        }
    },
    approvalForm: {
        name: {
            type: String,
            required: true
        },
        designation: {
            type: String,
            required: true
        },
        receivedVia: {
            type: String,
            required: true,
            enum: ['email', 'whatsapp']
        },
        uploadedProof: {
            type: String,
            required: true
        },
        contactNumber: {
            type: String,
            required: true
        },
        date: {
            type: Date,
            required: true
        },
        time: {
            type: String,
            required: true
        },
        approvalReceivedByName: {
            type: String,
            required: true
        },
        status: {
            type: String,
            required: true,
            enum: ['approved', 'rejected']
        },
        reason: {
            type: String,
            required: true
        }
    },
    eWayBillDetails: {
        eWayBillNumber: {
            type: String,
            required: true
        },
        eWayBillDate: {
            type: Date,
            required: true
        },
        eWayBillLink: {
            type: String,
            required: true
        },
        eWayBillUploaded: {
            type: String,
            required: true
        }
    }
},
    {
        timestamps: true
    })


purchaseOrderSchema.methods.toJSON = function () {
    const purchaseInvoiceObject = this.toObject();
    purchaseInvoiceObject.id = purchaseInvoiceObject._id;
    delete purchaseInvoiceObject._id;
    return purchaseInvoiceObject;
}

const PurchaseOrder = mongoose.model('PurchaseOrder', purchaseOrderSchema);
module.exports =  PurchaseOrder