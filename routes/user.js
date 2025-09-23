 const Permissions = require('../security/permissions');
 const multer = require("multer");
 const { storage } = require("../config/cloudinary");
 const upload = multer({ storage });
 const check = require('../security/check');


const  permissionChecker = (req) => new PermissionChecker(req);
module.exports = (routes) => {
    routes.post('/users', (req, res, next) => check(req, res, next, Permissions.values.userCreate), upload.single('profileImage'), require('../controllers/user').createUser);

    routes.get('/users/:userId', (req,res,next)=> check(req, res, next, Permissions.values.userRead), require('../controllers/user').getUser);

    routes.get('/users', (req,res,next)=> check(req, res, next, Permissions.values.userRead), require('../controllers/user').getAllUsers);

    routes.put('/users/:id', (req, res, next) => check(req, res, next, Permissions.values.userEdit), upload.single('profileImage'), require('../controllers/user').updateUser);
};