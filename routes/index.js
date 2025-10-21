const router = require('express').Router();
const isServiceAvailableRoutes = require('./utils/isServiceAvailable');
const userRoutes = require('./administrator/user');
const companiesRoutes = require('./administrator/companies');
const authRoutes = require('./core/auth');


router.use('/isServiceAvailable', isServiceAvailableRoutes);
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/companies', companiesRoutes);

module.exports = router;