
 const router = require('express').Router();
const Permissions = require('../../security/permissions');
const check = require('../../security/check');
const controller = require('../../controllers/vouchers/financialRegisters');


router.get(
  '',
  check(Permissions.values.getFinancialRegister),
  controller.getFinancialRegisters
);

module.exports =  router