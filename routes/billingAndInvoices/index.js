 module.exports = (routes) => {
    const saleInvoiceRoutes = require('./saleInvoice')();  
    routes.use('/billingAndInvoices/saleInvoice', saleInvoiceRoutes);
}
