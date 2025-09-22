
 module.exports = class Error401 extends Error {
  
   constructor( message) {
    message =
      message || 'unauthorized';

    super(message);
    this.code = 401;
    this.message = message
  }
}