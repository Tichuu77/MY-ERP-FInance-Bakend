 module.exports = class ApiResponseHandler {
 
  static  success(req, res, payload,message) {
    if (payload !== undefined) {
      res.status(200)
      .json({success:res.success===undefined?
        true:res.success,data:
        payload,message:message||'success'});
    } else {
      res.sendStatus(200);
    }
  }

  static  error(req, res, error,message) {
    if (
      error &&
      [400, 401, 403, 404].includes(error.code)
    ) {
      res.status(error.code)
      .json(
        {success:false,error:error.message,message: message||error.message}
      );
    } else {
      console.error(error);
      res.status(500)
      .json(
        process.env.NODE_ENV === 'development' ? 
        {success:false,error:error.message,message:message||error.message} :
         {success:false,error:'Something went wrong',message:'Something went wrong'});
    }
  }
}