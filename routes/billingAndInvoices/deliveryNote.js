const router = require('express').Router();
const Permissions = require('../../security/permissions');
const check = require('../../security/check');
const controller = require('../../controllers/billingAndInvoices/deliveryNote');
const multer = require("multer");
const { storage } = require("../../config/cloudinary");

const upload = multer({ storage });

 
router.post(
  '',
  check(Permissions.values.createDeliveryNote),
  upload.fields([
    {name: 'deliveryReferenceDocument', maxCount: 1},
  ]),
  controller.createDeliveryNote
);

router.put(
  '/:id',
  check(Permissions.values.updateDeliveryNote),
  upload.fields([
    {name: 'deliveryReferenceDocument', maxCount: 1},
  ]),
  controller.updateDeliveryNote
);

router.get(
  '',
  check(Permissions.values.getDeliveryNote),
  controller.getAllDeliveryNotes
);

router.get(
  '/:id',
  check(Permissions.values.getDeliveryNote),
  controller.getDeliveryNote
);

router.get(
  '/generated/:id',
  check(Permissions.values.getDeliveryNote),
  controller.getGeneratedDeliveryNotes
);

module.exports = () => router;
