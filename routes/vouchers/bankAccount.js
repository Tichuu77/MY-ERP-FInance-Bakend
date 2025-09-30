 const router = require('express').Router();
const Permissions = require('../../security/permissions');
const check = require('../../security/check');
const controller = require('../../controllers/vouchers/bankAccount');
 
 
router.post(
  '',
  check(Permissions.values.createCreditNote),
  controller.createBankAccount
);
 
 
 

module.exports =  router;