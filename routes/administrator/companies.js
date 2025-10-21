const Permissions = require('../../security/permissions');
const check = require('../../security/check');
const multer = require("multer");
const { storage } = require("../../config/cloudinary");
const upload = multer({ storage });
const router = require('express').Router();
 
router.post('/', check( Permissions.values.ourCompanyCreate),upload.array('documents',6) ,require('../../controllers/administrator/companies').addCompany);

router.get('/',  check( Permissions.values.ourCompanyRead), require('../../controllers/administrator/companies').getCompanies);

router.get('/:id',  check( Permissions.values.ourCompanyRead), require('../../controllers/administrator/companies').getCompany);

router.put('/:id', check(Permissions.values.ourCompanyEdit), upload.array('documents',6), require('../../controllers/administrator/companies').updateCompany);
 
module.exports = router;