const mongoose = require('mongoose');

const billingAndInvoiceSchema = new mongoose.Schema({
    invoiceDetails: {
        invoiceNumber: {
            type: String,
            required: true,
            unique: true
        },
        invoiceDate: {
            type: Date,
            required: true
        }
    },
    
});