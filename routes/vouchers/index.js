
const financialRegistersRoutes = require('./financialRegisters');
const bankAccountRoutes = require('./bankAccount');
module.exports = (routes) => {
    routes.use('/vouchers/financialRegisters', financialRegistersRoutes);
    routes.use('/vouchers/bankAccount', bankAccountRoutes);
    
}