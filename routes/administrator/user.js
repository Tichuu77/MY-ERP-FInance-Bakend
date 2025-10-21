 const Permissions = require('../../security/permissions');
 const multer = require("multer");
 const upload = multer({ storage: multer.memoryStorage() });
 const check = require('../../security/check');
 const  router = require('express').Router();
 

 router.post('/', check( Permissions.values.userCreate), upload.single('profileImage'), require('../../controllers/administrator/user').createUser);

 router.get('/:userId',  check( Permissions.values.userRead), require('../../controllers/administrator/user').getUser);

 router.get('/',  check( Permissions.values.userRead), require('../../controllers/administrator/user').getAllUsers);

 router.put('/:id',  check (Permissions.values.userEdit), upload.single('profileImage'), require('../../controllers/administrator/user').updateUser);

 router.delete('/:id',  check (Permissions.values.userDelete), require('../../controllers/administrator/user').deleteUser);
 
 module.exports = router;
