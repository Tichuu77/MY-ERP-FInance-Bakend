
const financialRegistersRoutes = require('./financialRegisters');
module.exports = (routes) => {
    routes.use('/vouchers/financialRegisters', financialRegistersRoutes);
}