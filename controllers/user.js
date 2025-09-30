const User = require("../models/user");
const ApiResponseHandler = require("../utils/responseHandler");
const { validEmail,
    validPhone,
    uniqueEmail,
    checkUniqueForField, 
    checkAllRequiredFields} = require("../utils/validation");
const Error400 = require("../errors/Error400");
const Error404 = require("../errors/Error404");
const { cloudinary } = require("../config/cloudinary");
const { default: mongoose } = require("mongoose");
const cloudinaryServices = require("../services/cloudinary");



const createUser = async (req, res) => {
    try {
        const { userName, email, password, userId, phoneNumber, role, fullName, status,joiningDate } = req.body;

        if (!req.file || !req.file.path) {
            throw new Error400('No image file uploaded');
        }
        const profileImage = req.file.path;

        checkAllRequiredFields({
            userName,
            email,
            password,
            userId,
            phoneNumber,
            role,
            fullName,
            profileImage,
            status,
            joiningDate
        });

        if (!validEmail(email)) {
            throw new Error400("Please enter a valid email address");
        }

        if (!validPhone(phoneNumber)) {
            throw new Error400("Please enter a valid phone number");
        }

        if (await uniqueEmail(email, User)) {
            throw new Error400("Email already exists");
        }

        if (await checkUniqueForField("phoneNumber", phoneNumber, User)) {
            throw new Error400("Phone number already exists");
        }

        if (await checkUniqueForField("userId", userId, User)) {
            throw new Error400("User ID already exists");
        }

        if (userId.length < 4 || userId.length > 10 || !userId.match(/^[a-zA-Z0-9]+$/)) {
            throw new Error400("User ID must be alphanumeric and between 4 and 10 characters long");
        }
        const newUser = await User.create({
            userName,
            email,
            password,
            userId,
            phoneNumber,
            role,
            fullName,
            profileImage,
            status,
            joiningDate
        });

        const user = newUser.toObject();

        ApiResponseHandler.success(req, res, user, "User created successfully", 201);
    }
    catch (err) {
       if(process.env.NODE_ENV === "development") console.log(err);
        // Cleanup uploaded file if something failed
        if (req.file && req.file.filename) {
            try {
                await cloudinary.uploader.destroy(req.file.filename, { resource_type: "image" });
            } catch (cloudErr) {
               if(process.env.NODE_ENV === "development") console.error("Cloudinary cleanup failed:", cloudErr);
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
    try {
        const id = req.params.id
          const { userName, email, password, userId, phoneNumber, role, fullName, status,joiningDate } = req.body;
        const profileImage = req.file?.path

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
            if (await uniqueEmail(email, User, user)) {
                throw new Error400("Email already exists");
            }
            user.email = email
        }

        if (phoneNumber) {
            if (!validPhone(phoneNumber)) {
                throw new Error400("Please enter a valid phone number");
            }
            if (await checkUniqueForField("phoneNumber", phoneNumber, User, user)) {
                throw new Error400("Phone number already exists");
            }
            user.phoneNumber = phoneNumber
        }


        if (userId) {
            if (userId.length < 4 || userId.length > 10 || !userId.match(/^[a-zA-Z0-9]+$/)) {
                throw new Error400("User ID must be alphanumeric and between 4 and 10 characters long");
            }

            if (await checkUniqueForField("userId", userId, User, user)) {
                throw new Error400("User ID already exists");
            }
            user.userId = userId
        }

        if (profileImage) {
            try{
                 await cloudinaryServices.deleteFromCloudinary(user.profileImage)
            }
            catch(err){
                console.log(err)
            }
            user.profileImage = profileImage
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
        if (req.file && req.file.filename) {
            try {
                await cloudinary.uploader.destroy(req.file.filename, { resource_type: "image" });
            } catch (cloudErr) {
                if(process.env.NODE_ENV === "development") console.error("Cloudinary cleanup failed:", cloudErr);
            }
        }
        ApiResponseHandler.error(req, res, err);
    }
}


module.exports = {
    createUser,
    getUser,
    getAllUsers,
    updateUser,
}