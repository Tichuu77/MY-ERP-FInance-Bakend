const Error400 = require("../../errors/Error400");
const Error404 = require("../../errors/Error404");
const User = require("../../models/core/user");
const EmailSender = require("../../services/emailSender");
const ApiResponseHandler = require("../../utils/responseHandler");
const { validEmail } = require("../../utils/validation");

const login = async (req, res) => {
   try{
    const { email, password } = req.body;
    const user = await User.findOne({ email});

    if (!user) {
      throw new Error400("Invalid email or password");
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      throw new Error400("Invalid email or password");
    }

    const token = user.generateToken();
    ApiResponseHandler.success(req, res, { user:user.toJSON(), token }, "Login successful");

   }
   catch(err){
    if (process.env.NODE_ENV === "development") console.log(err);
    ApiResponseHandler.error(req, res, err);
   }
};

const sendPasswordResetEmail = async (req, res) => {
  try {
    const { email } = req.body;

    if(!email) {
      throw new Error400("Email is required");
    }

    if(!validEmail(email)) {
      throw new Error400("Please enter a valid email address");
    }
    const user = await User.findOne({ email });

    if (!user) {
      throw new Error404("User not found");
    }

    const otp = Math.floor(Math.random() * 1000000); // Generate a random OTP
    user.otp = otp;
    await user.save();

    await EmailSender.sendPasswordResetEmail(email, otp);

    ApiResponseHandler.success(req, res, null, "Password reset email sent successfully");
  } catch (err) {
    if (process.env.NODE_ENV === "development") console.log(err);
    ApiResponseHandler.error(req, res, err);
  }

};

const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if(!email) {
      throw new Error400("Email is required");
    }

    if(!otp) {
      throw new Error400("OTP is required");
    }

    const user = await User.findOne({ email });

    if (!user) {
      throw new Error404("User not found");
    }

    if(user.otp !== otp) {
      throw new Error400("Invalid OTP");
    }

    user.otp = null;
    await user.save();

    ApiResponseHandler.success(req, res, null, "OTP verified successfully");
  } catch (err) {
    if (process.env.NODE_ENV === "development") console.log(err);
    ApiResponseHandler.error(req, res, err);
  }
}



const resetPassword = async (req, res) => {
  try {
    const { newPassword, confirmPassword, email } = req.body;
 
    if(!email) {
      throw new Error400("Email is required");
    }
   
    if(!validEmail(email)) {
      throw new Error400("Please enter a valid email address");
    }

    if(!newPassword) {
      throw new Error400("New password is required");
    }

    if(!confirmPassword) {
      throw new Error400("Confirm password is required");
    }

    if(newPassword !== confirmPassword) {
      throw new Error400("New password and confirm password do not match");
    }

    const user = await User.findOne({ email });

    if (!user) {
      throw new Error404("User not found");
    }
 
    user.password = newPassword;
    await user.save();

    ApiResponseHandler.success(req, res, null, "Password reset successful");
  } catch (err) {
    if (process.env.NODE_ENV === "development") console.log(err);
    ApiResponseHandler.error(req, res, err);
  }
}

module.exports = { login ,sendPasswordResetEmail,resetPassword,verifyOtp};