const router = require('express').Router();
const Permissions = require('../../security/permissions');
const check = require('../../security/check');
const controller = require('../../controllers/billingAndInvoices/purchaseOrder');
const multer = require("multer");
const { storage } = require("../../config/cloudinary");

const upload = multer({ storage });

 
router.post(
  '',
  check(Permissions.values.createPurchaseOrder),
  upload.fields([
    { name: 'uploadedProof', maxCount: 1 },
    { name: 'eWayBillUploaded', maxCount: 1 }
  ]),
  controller.createOrder
);

router.put(
  '/:id',
  check(Permissions.values.updatePurchaseOrder),
  upload.fields([
    { name: 'uploadedProof', maxCount: 1 },
    { name: 'eWayBillUploaded', maxCount: 1 }
  ]),
  controller.updateInvoice
);

router.get(
  '',
  check(Permissions.values.getPurchaseOrder),
  controller.getAllPurchaseOrders
);

router.get(
  '/:id',
  check(Permissions.values.getPurchaseOrder),
  controller.getPurchaseOrder
);

router.get(
  '/generated/:id',
  check(Permissions.values.getPurchaseOrder),
  controller.getGeneratedPurchaseOrder
);

module.exports = () => router;
