const ApiResponseHandler = require("../utils/responseHandler");
const PermissionChecker = require("./permissionChecker");


module.exports = (req, res, next, permission) => {
    try {
        new PermissionChecker(req, res, next).validateHas(permission);
        next();
    } catch (err) {
        ApiResponseHandler.error(req, res, err);
    }
}