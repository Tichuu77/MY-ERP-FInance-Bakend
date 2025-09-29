const mongoose = require('mongoose');


const deliveryNoteSchema = new mongoose.Schema({
    deliveryNoteDetails: {
        deliveryNoteNumber: {
            type: String,
            required: true,
            unique: true
        },
        companyName: {
            type: String,
            required: true,
            enum: ['surgisol', 'envirosolution', 'unisol', 'ignitesphere']
        },
        deliveryNoteDate: {
            type: Date,
            required: true
        },
        deliveryNoteType: {
            type: String,
            required: true,
            enum: ['purchase', 'sales']
        },
        purchaseOrderReference: {
            type: String,
        },
        saleOrderReference: {
            type: String,
        }
    },
    dispatchDetails: {
        dispatchMode: {
            type: String,
            required: true,
            enum: ['air', 'rail', 'road', 'courier']
        },
        vehicleNumber: {
            type: String,
            required: true
        },
        dispatchedDate: {
            type: Date,
            required: true
        },
        deliveryReferenceDocument: {
            type: String,
            required: true
        },
         deliveryDate:{
            type: Date
        }
    },
    statusDetails: {
        status: {
            type: String,
            required: true,
            enum: ['pendingWithTransporter', 'returned', 'notDelivered', 'delivered']
        },
    }
})

deliveryNoteSchema.set('timestamps', true);

deliveryNoteSchema.methods.toJSON = function () {
    const deliveryNote = this.toObject();
    delete deliveryNote.__v;
    return deliveryNote;
};

const DeliveryNote = mongoose.model('DeliveryNote', deliveryNoteSchema);
module.exports = DeliveryNote;