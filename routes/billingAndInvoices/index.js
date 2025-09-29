const saleInvoiceRoutes = require('./saleInvoice')();
const deliveryNoteRoutes = require('./deliveryNote')();
const purchaseOrderRoutes = require('./purchaseOrder')();
const debitNoteRoutes = require('./debitNote')();

module.exports = (routes) => {
    routes.use('/billingAndInvoices/saleInvoice', saleInvoiceRoutes);
    routes.use('/billingAndInvoices/deliveryNote', deliveryNoteRoutes);
    routes.use('/billingAndInvoices/purchaseOrder', purchaseOrderRoutes);
    routes.use('/billingAndInvoices/debitNote', debitNoteRoutes);
}
