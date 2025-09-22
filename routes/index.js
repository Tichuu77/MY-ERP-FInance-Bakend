const routes = require('express').Router();
require('./isServiceAvailable')(routes);

module.exports = routes;