const mongoose = require('mongoose');

const creditNoteSchema = new mongoose.Schema({
    creditNoteDetails: {
        creditNoteNumber: {
            type: String,
            required: true,
            unique: true
        },
        creditNoteDate: {
            type: Date,
            required: true
        },
        companyName: {
            type: String,
            required: true,
            enum: ['surgisol', 'envirosolution', 'unisol', 'ignitesphere']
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
        saleInvoice: {
            type: String,
            required: true
        },
        date:{
            type: Date,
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
        lotNumber: {
            type: String,
            required: true
        },
        productCode: {
            type: String,
            required: true
        },
        hsnCode: {
            type: String,
            required: true
        },
        totalQuantity: {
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
        creditQuantity: {
            type: Number,
            required: true
        },
        reasonForCreditNote:{
            type: String,
            required: true,
            enum:['defectiveStock', 'expiredItem','outOfBoxComplaint','wrongProduct','damagePackaging','excessQuantityProduct','other']
        },
        otherReason:{
            type: String
        }
    }],
    paymentStatus:{
     invoiceAmount: {
        type: Number,
        required: true
     },
     paidOn:{
        type: Date,
        required: true
     },
     balanceDueDate:{
        type: Date,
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
        approvalstatus: {
            type: String,
            required: true,
            enum: ['approved', 'rejected']
        },
        reasonForApproval: {
            type: String,
            required: true
        }
    },
},
    {
        timestamps: true
    })

creditNoteSchema.methods.toJSON = function () {
    const creditNote = this.toObject();
    delete creditNote.__v;
    return creditNote;
}

const CreditNote = mongoose.model('CreditNote', creditNoteSchema);
module.exports = CreditNote
