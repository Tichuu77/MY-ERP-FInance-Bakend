const Permissions = require('../security/permissions');
const check = require('../security/check');
 const multer = require("multer");
 const { storage } = require("../config/cloudinary");
 const upload = multer({ storage });
module.exports = (routes) => {
    routes.post('/ourCompanies', check( Permissions.values.ourCompanyCreate),upload.array('documents',6) ,require('../controllers/ourCompanies').addCompany);

    routes.get('/ourCompanies',  check( Permissions.values.ourCompanyRead), require('../controllers/ourCompanies').getCompanies);

    routes.get('/ourCompanies/:id',  check( Permissions.values.ourCompanyRead), require('../controllers/ourCompanies').getCompany);

    routes.put('/ourCompanies/:id', check(Permissions.values.ourCompanyEdit), upload.array('documents',6), require('../controllers/ourCompanies').updateCompany);
}