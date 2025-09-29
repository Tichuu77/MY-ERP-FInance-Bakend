 const router = require('express').Router();
const Permissions = require('../../security/permissions');
const check = require('../../security/check');
const controller = require('../../controllers/billingAndInvoices/debitNote');
const multer = require("multer");
const { storage } = require("../../config/cloudinary");

const upload = multer({ storage });
 
router.post(
  '',
  check(Permissions.values.createDebitNote),
  upload.fields([
    { name: 'uploadedProof', maxCount: 1 }
  ]),
  controller.createDebitNote
);
 
router.put(
  '/:id',
  check(Permissions.values.updateDebitNote),
  upload.fields([
    { name: 'uploadedProof', maxCount: 1 }
  ]),
  controller.updateDebitNote
);
 
router.get(
  '',
  check(Permissions.values.getDebitNote),
  controller.getAllDebitNotes
);
 
router.get(
  '/:id',
  check(Permissions.values.getDebitNote),
  controller.getDebitNote
);
 
router.get(
  '/generated/:id',
  check(Permissions.values.getDebitNote),
  controller.getPrintableDebitNote
);
 

module.exports = () => router;