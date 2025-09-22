 

 module.exports = class Error403 extends Error {
  
   constructor( message) {
    message =
      message || 'forbidden';

    super(message);
    this.code = 403;
    this.message = message
  }
}