const ApiResponseHandler = require("../../utils/responseHandler")

module.exports=(req,res)=>{
    ApiResponseHandler.success(req,res,{message:"Service is available"});
}