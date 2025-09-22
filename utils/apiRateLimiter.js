 const RateLimit = require('express-rate-limit');
 

 function createRateLimiter({
  max,
  windowMs,
  message,
} ) {

    
  return RateLimit({
    max,
    windowMs,
    message,
    skip: (req) => {
      if (req.method === 'OPTIONS') {
        return true;
      }

      return false;
    },
  });
}

module.exports = { createRateLimiter };