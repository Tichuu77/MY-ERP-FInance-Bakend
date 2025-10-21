const User = require("../../models/core/user");
const ApiResponseHandler = require("../../utils/responseHandler");
const { validEmail,
    validPhone,
    uniqueEmail,
    checkUniqueForField, 
    } = require("../../utils/validation");
const Error400 = require("../../errors/Error400");
const Error404 = require("../../errors/Error404");
const { default: mongoose } = require("mongoose");
const cloudServices = require("../../services/cloud");



const createUser = async (req, res) => {
    let uploadResult = null;
    try {
        const { userName, email, password, userId, phoneNumber, role, fullName, status,joiningDate } = req.body;

        if (!req.file) throw new Error400("No image file uploaded");

        if (!validEmail(email)) {
            throw new Error400("Please enter a valid email address");
        }

        if (!validPhone(phoneNumber)) {
            throw new Error400("Please enter a valid phone number");
        }

    if(req.file){
     uploadResult = await cloudServices.upload(
      req.file.buffer,
      req.file.mimetype
    );
}

        const newUser = await User.create({
            userName,
            email,
            password,
            userId,
            phoneNumber,
            role,
            fullName,
            profileImage: uploadResult?.secure_url,
            status,
            joiningDate
        });

        const user = newUser.toObject();

        ApiResponseHandler.success(req, res, user, "User created successfully", 201);
    }
    catch (err) {
       if(process.env.NODE_ENV === "development") console.log(err);
        // Cleanup uploaded file if something failed
        if (uploadResult) {
            try {
                await cloudServices.delete(uploadResult.secure_url);
            } catch (err) {
                if(process.env.NODE_ENV === "development") console.log(err);
            }
        }
        ApiResponseHandler.error(req, res, err);
    }
}

const getUser = async (req, res) => {
    try {
        const userId = req.params.userId;
        if (!userId) {
            throw new Error400("User ID is required");
        }
        if (!mongoose.Types.ObjectId.isValid(userId)) {
            throw new Error400("Invalid User ID");
        }

        const user = await User.findById(userId)

        if (!user) {
            throw new Error404("User not found");
        }
        ApiResponseHandler.success(req, res, user.toJSON(), "User fetched successfully");
    }
    catch (err) {
        if(process.env.NODE_ENV === "development") console.log(err);
        ApiResponseHandler.error(req, res, err);
    }
}

const getAllUsers = async (req, res) => {
    try {
        const users = await User.find();

        const mappedUsers = users.map((user, index) => {
            return {
                srNo: index + 1,
                ...user.toJSON(),
            }
        });
        const response = {
            users: mappedUsers,
            count: users.length,
        }
        ApiResponseHandler.success(req, res, response, "Users fetched successfully");
    }
    catch (err) {
        if(process.env.NODE_ENV === "development") console.log(err);
        ApiResponseHandler.error(req, res, err);
    }
}

const updateUser = async (req, res) => {
    let uploadResult = null;
    try {
        const id = req.params.id
          const { userName, email, password, userId, phoneNumber, role, fullName, status,joiningDate } = req.body;
        
        if (!id) {
            throw new Error400("User ID is required");
        }
        if (!mongoose.Types.ObjectId.isValid(id)) {
            throw new Error400("Invalid User ID");
        }

        const user = await User.findById(id);

        if (!user) {
            throw new Error404("User not found");
        }

        if (email) {
            if (!validEmail(email)) {
                throw new Error400("Please enter a valid email address");
            }
            user.email = email
        }

        if (phoneNumber) {
            if (!validPhone(phoneNumber)) {
                throw new Error400("Please enter a valid phone number");
            }
            user.phoneNumber = phoneNumber
        }


        if (userId)  user.userId = userId

        if (req.file) {
            try{
            uploadResult = await cloudServices.upload(
                req.file.buffer,
                req.file.mimetype
            );
            if(uploadResult && uploadResult.secure_url){
             await cloudServices.delete(user.profileImage)
             user.profileImage = uploadResult.secure_url
            }
        }
            catch(err){
                console.log(err)
            }
        }


        if (password) {
            user.password = password
        }
        if (userName) {
            user.userName = userName
        }
        if (fullName) {
            user.fullName = fullName
        }
        if (role) {
            user.role = role
        }
        if (status) {
            user.status = status
        }
        if (joiningDate) {
            user.joiningDate = joiningDate
        }
        await user.save();
        ApiResponseHandler.success(req, res, user, "User updated successfully");
    }
    catch (err) {
       if(process.env.NODE_ENV === "development") console.log(err);
        // Cleanup uploaded file if something failed
        if (uploadResult) {
            try {
                await cloudServices.delete(uploadResult.secure_url);
            } catch (err) {
                if(process.env.NODE_ENV === "development") console.log(err);
            }
        }
        ApiResponseHandler.error(req, res, err);
    }
}

const deleteUser = async (req, res) => {
    try {
        const  userId = req.params.id;
        if (!userId) {
            throw new Error400("User ID is required");
        }
        if (!mongoose.Types.ObjectId.isValid(userId)) {
            throw new Error400("Invalid User ID");
        }
        const user = await User.findByIdAndDelete(userId);
        if (!user) {
            throw new Error404("User not found");
        }
        ApiResponseHandler.success(req, res, null, "User deleted successfully");
    }
    catch (err) {
        if(process.env.NODE_ENV === "development") console.log(err);
        ApiResponseHandler.error(req, res, err);
    }
}


module.exports = {
    createUser,
    getUser,
    getAllUsers,
    updateUser,
    deleteUser
}