const routes = require('express').Router();
require('./isServiceAvailable')(routes);
require('./user')(routes);
require('./auth')(routes);
require('./ourCompanies')(routes);
require('./invoiceNumber')(routes);
require('./billingAndInvoices')(routes);
require('./vouchers')(routes);

module.exports = routes;