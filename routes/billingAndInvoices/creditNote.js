 const router = require('express').Router();
const Permissions = require('../../security/permissions');
const check = require('../../security/check');
const controller = require('../../controllers/billingAndInvoices/creditNote');
const multer = require("multer");
const { storage } = require("../../config/cloudinary");

const upload = multer({ storage });
 
router.post(
  '',
  check(Permissions.values.createCreditNote),
  upload.fields([
    { name: 'uploadedProof', maxCount: 1 }
  ]),
  controller.createCreditNote
);
 
router.put(
  '/:id',
  check(Permissions.values.updateCreditNote),
  upload.fields([
    { name: 'uploadedProof', maxCount: 1 }
  ]),
  controller.updateCreditNote
);
 
router.get(
  '',
  check(Permissions.values.getCreditNote),
  controller.getAllCreditNotes
);
 
router.get(
  '/:id',
  check(Permissions.values.getCreditNote),
  controller.getCreditNote
);
 
router.get(
  '/generated/:id',
  check(Permissions.values.getCreditNote),
  controller.getPrintableCreditNote
);
 

module.exports = () => router;