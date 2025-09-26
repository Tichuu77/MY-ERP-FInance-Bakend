const router = require('express').Router();
const Permissions = require('../../security/permissions');
const check = require('../../security/check');
const controller = require('../../controllers/billingAndInvoices/saleInvoice');
const multer = require("multer");
const { storage } = require("../../config/cloudinary");

const upload = multer({ storage });

 
router.post(
  '',
  check(Permissions.values.createInvoice),
  upload.fields([
    { name: 'uploadedProof', maxCount: 1 },
    { name: 'eWayBillUploaded', maxCount: 1 }
  ]),
  controller.createInvoice
);

router.put(
  '/:id',
  check(Permissions.values.updateInvoice),
  upload.fields([
    { name: 'uploadedProof', maxCount: 1 },
    { name: 'eWayBillUploaded', maxCount: 1 }
  ]),
  controller.updateInvoice
);

router.get(
  '',
  check(Permissions.values.getInvoice),
  controller.getAllInvoices
);

router.get(
  '/:id',
  check(Permissions.values.getInvoice),
  controller.getInvoice
);

router.get(
  '/generated/:id',
  check(Permissions.values.getInvoice),
  controller.getGeneratedInvoice
);

module.exports = () => router;
