const router = require('express').Router();
const authControllers = require('../../controllers/core/auth');

router.post('/login', authControllers.login);
router.put('/sendPasswordResetEmail',  authControllers.sendPasswordResetEmail);
router.put('/resetPassword', authControllers.resetPassword);
router.put('/verifyOtp', authControllers.verifyOtp);

module.exports = router;