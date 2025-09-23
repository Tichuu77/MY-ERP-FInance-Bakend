const Error400 = require("../errors/Error400");
const User = require("../models/user");
const ApiResponseHandler = require("../utils/responseHandler");

const login = async (req, res) => {
   try{
    const { email, password, role } = req.body;
    const user = await User.findOne({ email, role });

    if (!user) {
      throw new Error400("Invalid email or password or role");
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      throw new Error400("Invalid email or password");
    }

    const token = user.generateToken();
    ApiResponseHandler.success(req, res, { user:user.toJSON(), token }, "Login successful");

   }
   catch(err){
    console.log(err);
    ApiResponseHandler.error(req, res, err);
   }
};


module.exports = { login };