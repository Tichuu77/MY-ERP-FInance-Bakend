const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// user schema 
const userSchema =  new mongoose.Schema({
     profileImage: {
        type: String,
     },
     userName: {
        type: String,
        required: true,
        maxlength: 20
     },
     email:{
        type: String,
        required: true,
        unique: true,
        validate:{
            validator: function(v){
                return /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/.test(v.toLowerCase());
            },
            message: 'Please enter a valid email address'
        }
     },
     password:{
        type: String,
        required: true
     },
     joiningDate: {
        type: Date,
        default: Date.now
     },
     fullName:{
        type: String,

     },
     userId: {
        type: String,
        required: true,
        unique: true,
        maxlength: 10,
        minlength: 4,
        validate: {
            validator: function(v){
                return /^[a-zA-Z0-9]+$/.test(v);
            },
            message: 'User ID must be alphanumeric'
        }
     },
     phoneNumber:{
        type: String,
        unique: true,
        required: true,
        validate: {
            validator: function(v){
                 return /^\+[1-9]\d{1,14}$/.test(v);
            },
            message: 'Please enter a valid phone number'
        }
     },
     role:{
        type: String,
        enum:['financeManager','financeAccountant','financeExecutive'],
        required: true
     },
     status:{
        type: String,
        enum: ['active', 'inactive'],
        required: true
     },
     otp: {
        type: String
     }
})

// Pre-save middleware to hash password
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next(); // only hash if password is modified/new
    try {
        const salt = await bcrypt.genSalt(10); // generate salt
        this.password = await bcrypt.hash(this.password, salt); // hash password
        next();
    } catch (err) {
        next(err);
    }
});

// Method to compare entered password with hashed password
userSchema.methods.comparePassword = async function (enteredPassword) {
    return bcrypt.compare(enteredPassword, this.password);
};

userSchema.methods.toJSON = function () {
    const user = this.toObject();
    delete user.password;
    return user;
};

userSchema.methods.generateToken = function () {
    const token = jwt.sign({ id: this._id }, process.env.JWT_SECRET, { expiresIn:  process.env.JWT_EXPIRES_IN });
    return token;
};


const User = mongoose.model('User', userSchema);
module.exports = User