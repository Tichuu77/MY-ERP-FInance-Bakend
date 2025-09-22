 

module.exports = class Error404 extends Error {
  
  constructor( message) {
    message =
      message || 'not found';

    super(message);
    this.code = 404;
    this.message = message
  }
}