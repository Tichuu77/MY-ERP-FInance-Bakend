const routes = require('express').Router();
require('./isServiceAvailable')(routes);
require('./user')(routes);
require('./auth')(routes);

module.exports = routes;