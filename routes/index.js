const routes = require('express').Router();
require('./isServiceAvailable')(routes);
require('./user')(routes);
require('./auth')(routes);
require('./ourCompanies')(routes);

module.exports = routes;