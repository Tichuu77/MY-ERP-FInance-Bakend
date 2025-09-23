module.exports = (routes) => {
    routes.post('/login', require('../controllers/auth').login);
};