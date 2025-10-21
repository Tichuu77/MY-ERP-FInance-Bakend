 const router = require('express').Router();
 const isServiceAvailableRoutes = require('../../controllers/utils/isServiceAvailable');
 router.get('/', isServiceAvailableRoutes);  
 
module.exports = router;