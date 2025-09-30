 const router = require('express').Router();
const Permissions = require('../../security/permissions');
const check = require('../../security/check');
const controller = require('../../controllers/vouchers/bankAccount');
 
 
router.post(
  '',
  check(Permissions.values.createBankAccount),
  controller.createBankAccount
);
 
router.put(
  '/:id',
  check(Permissions.values.updateBankAccount),
  controller.updateBankAccount
);

router.get(
  '',
  check(Permissions.values.getBankAccount),
  controller.getAllBankAccounts
);

router.get(
  '/:id',
  check(Permissions.values.getBankAccount),
  controller.getBankAccount
);
 
 

module.exports =  router;