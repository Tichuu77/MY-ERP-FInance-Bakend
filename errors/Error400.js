

module.exports = class Error400 extends Error {

  constructor(message) {
    message =
      message || 'bad request';

    super(message);
    this.code = 400;
    this.message = message
  }
}