 module.exports = class ApiResponseHandler {
 
  static  success(req, res, payload,message,statusCode=200) {
    if (payload !== undefined) {
      res.status(statusCode)
      .json({success:res.success===undefined?
        true:res.success,data:
        payload,message:message||'success'});
    } else {
      res.sendStatus(statusCode);
    }
  }

static error(req, res, error, message) {
  let statusCode = 500;
  let finalMessage = message || error.message;

  // Handle known error codes
  if (error && [400, 401, 403, 404].includes(error.code)) {
    statusCode = error.code;
  }

  // Handle mongoose validation errors
 // inside ApiResponseHandler.error
if (error.name === "ValidationError") {
  statusCode = 400;
  let errors = [];

  for (let field in error.errors) {
    const e = error.errors[field];
    const fieldName = field
      .replace(/([A-Z])/g, " $1") // split camelCase
      .replace(/^./, (s) => s.toUpperCase()); // capitalize first letter

    let msg = e.message
      .replace(/^User validation failed:\s*/i, "") // remove prefix if present
      .replace(`Path \`${field}\``, fieldName) // replace Mongoose path text
      .trim();

    if (e.kind === "enum") {
      msg = `${fieldName} must be one of: ${e.properties.enumValues.join(", ")}`;
    }

    errors.push(msg);
  }

  // Take only the first clean error message
  finalMessage = errors[0];
}

  // Handle unique index error (E11000)
 if (error.code === 11000) {
  statusCode = 400;
  const key = Object.keys(error.keyValue)[0];
  const value = error.keyValue[key];
  const fieldName = key
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, s => s.toUpperCase());
  
  finalMessage = `This ${fieldName.toLowerCase()} ${value}  is already  exists.`;
}

  res.status(statusCode).json({
    success: false,
    error: error.message,
    message: finalMessage
  });
}

}