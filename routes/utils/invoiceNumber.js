
module.exports = (routes) => {
    routes.post('/generateInvoiceNumber', require('../../controllers/invoiceNumber').generateInvoiceNumber);  
}