 module.exports = (routes) => {
    const saleInvoiceRoutes = require('./saleInvoice')(); 
    const deliveryNoteRoutes = require('./deliveryNote')(); 
    routes.use('/billingAndInvoices/saleInvoice', saleInvoiceRoutes);
    routes.use('/billingAndInvoices/deliveryNote', deliveryNoteRoutes);
}
