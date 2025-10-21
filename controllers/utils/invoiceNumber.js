const InvoiceNumber = require("../../models/utils/invoiceNumber");
const ApiResponseHandler = require("../../utils/responseHandler");

const generateInvoiceNumber = async (req, res) => {
  try {
    const prefix = "IN-UIN";
    const date = new Date();

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const dateStr = `${year}-${month}-${day}`;

    // Find the one record we always maintain
    let counter = await InvoiceNumber.findOne({ prefix });

    if (!counter) {
      // First ever invoice
      counter = await InvoiceNumber.create({
        prefix,
        dateStr,
        sequence: 1,
      });
    } else {
      if (counter.dateStr !== dateStr) {
        // New day → reset
        counter.dateStr = dateStr;
        counter.sequence = 1;
      } else {
        // Same day → increment
        counter.sequence += 1;
      }
      await counter.save();
    }

    const sequenceStr = String(counter.sequence).padStart(4, "0");
    const newInvoiceNumber = `${prefix}-${dateStr}-${sequenceStr}`;

    return ApiResponseHandler.success(
      req,
      res,
      newInvoiceNumber,
      "Invoice number generated successfully"
    );
  } catch (err) {
    if (process.env.NODE_ENV === "development") console.error(err);
    return ApiResponseHandler.error(req, res, err);
  }
};

module.exports = { generateInvoiceNumber };
