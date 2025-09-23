module.exports = (routes) => {
    routes.post('/login', require('../controllers/auth').login);
    routes.put('/sendPasswordResetEmail', require('../controllers/auth').sendPasswordResetEmail);
    routes.put('/resetPassword', require('../controllers/auth').resetPassword);
    routes.put('/verifyOtp', require('../controllers/auth').verifyOtp);
};