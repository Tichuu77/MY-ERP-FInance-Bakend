 module.exports = class ApiResponseHandler {
 
  static  success(req, res, payload) {
    if (payload !== undefined) {
      res.status(200).json({success:res.success===undefined?true:res.success,data:payload});
    } else {
      res.sendStatus(200);
    }
  }

  static  error(req, res, error) {
    if (
      error &&
      [400, 401, 403, 404].includes(error.code)
    ) {
      res.status(error.code).send(process.env.NODE_ENV === 'development' ? {success:false,error:error.message} : {success:false,error:'Something went wrong'});
    } else {
      console.error(error);
      res.status(500).send(error.message);
    }
  }
}