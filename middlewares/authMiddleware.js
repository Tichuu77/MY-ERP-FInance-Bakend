 
const ApiResponseHandler = require('../utils/responseHandler');
const Error401 = require('../errors/Error401');
const jwt = require('jsonwebtoken');
const User = require('../models/core/user');

/**
 * Authenticates and fills the request with the user if it exists.
 * If no token is passed, it continues the request but without filling the currentUser.
 * If userAutoAuthenticatedEmailForTests exists and no token is passed, it fills with this user for tests.
 */
module.exports = async function authMiddleware(req, res, next) {
  const isTokenEmpty =
    (!req.headers.authorization ||
      !req.headers.authorization.startsWith('Bearer ')) &&
    !(req.cookies && req.cookies.__session);

  if (isTokenEmpty) {
    return next();
  }

  let idToken;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer ')
  ) {
    // Read the ID Token from the Authorization header.
    idToken = req.headers.authorization.split('Bearer ')[1];
  } else if (req.cookies) {
    // Read the ID Token from cookie.
    idToken = req.cookies.__session;
  } else {
    return next();
  }

  try {
    const currentUser  = await findByToken(idToken);

    req.currentUser = currentUser;

    return next();
  } catch (error) {
    console.error(error);
    await ApiResponseHandler.error(
      req,
      res,
      new Error401(),
    );
  }
}

  const  findByToken = function(token) {
    return new Promise((resolve, reject) => {
      jwt.verify(
        token,
        process.env.JWT_SECRET,
        (err, decoded) => {
          if (err) {
            reject(err);
            return;
          }

          const id = decoded.id;
          const jwtTokenIat = decoded.iat;

          User.findById(id)
            .then((user) => {
              const isTokenManuallyExpired =
               jwtTokenIat * 1000 < Date.now() - 1000 * 60 * 60 * 24 * 7;
              if (isTokenManuallyExpired) {
                reject(new Error401());
                return;
              }

              
              if (!user) {
                reject(new Error401());
                return;
              }

              resolve(user);
            })
            .catch((error) => reject(error));
        },
      );
    });
  }
