const mongoose = require('mongoose');

const invoiceNumberSchema = new mongoose.Schema({
  prefix: String,
  dateStr: String, // YYYY-MM-DD
  sequence: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

invoiceNumberSchema.index({ prefix: 1, dateStr: 1 }, { unique: true });



const InvoiceNumber = mongoose.model('InvoiceNumber', invoiceNumberSchema);
module.exports = InvoiceNumber;
