const mongoose = require('mongoose');

const saleInvoiceSchema = new mongoose.Schema({
    invoiceDetails: {
        invoiceNumber: {
            type: String,
            required: true,
            unique: true
        },
        invoiceDate: {
            type: Date,
            required: true
        },
        companyName: {
            type: String,
            required: true,
            enum: ['surgisol', 'envirosolution', 'unisol', 'ignitesphere']
        },
       buyersOrderNo: {
            type: String,
            required: true
        },
        justification: {
            type: String,
            required: true
        },

    },
    customerDetails: {
        customerName: {
            type: String,
            required: true
        },
        customerCode: {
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
        contactPersonEmailId: {
            type: String,
            required: true
        },
        contactPersonCellPhoneNo: {
            type: String,
            required: true
        }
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
        purchaseOrderNumber: {
            type: String,
            required: true
        },
        orderQuantity: {
            type: Number,
            required: true
        },
        unitOfMeasure: {
            type: String,
            required: true
        },
        cgst: {
            type: Number,
            required: true
        },
        sgst: {
            type: Number,
            required: true
        },
        igst: {
            type: Number,
            required: true
        },
        totalAmount: {
            type: Number,
            required: true
        }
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
        },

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
            enum: ['pending', 'approved', 'rejected']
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
    });


saleInvoiceSchema.index({ 'invoiceDetails.invoiceNumber': 1, 'invoiceDetails.invoiceDate': 1 });

saleInvoiceSchema.methods.toJSON = function () {
    const saleInvoice = this.toObject();
    delete saleInvoice.__v;
    return saleInvoice;
};

const SaleInvoice = mongoose.model('SaleInvoice', saleInvoiceSchema);
module.exports = SaleInvoice;