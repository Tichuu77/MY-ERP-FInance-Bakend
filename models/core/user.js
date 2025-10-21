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
        trim: true,
        maxlength: 20
     },
     email:{
        type: String,
        required: true,
        unique: true,
     },
     password:{
        type: String,
        required: true,
     },
     joiningDate: {
        type: Date,
        default: Date.now
     },
     fullName:{
        type: String,
        required: true,
        trim: true,
     },
     userId: {
        type: String,
        required: true,
        unique: true,
        maxlength: 10,
        minlength: 4,
        validate: {
            validator: function(v) {
                // Alphanumeric check
                return /^[a-zA-Z0-9]+$/.test(v);
            },
            message: props => `User ID must be alphanumeric`
        }
     },
     phoneNumber:{
        type: String,
        unique: true,
        required: true,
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
     },
     company:{
         type: mongoose.Schema.Types.ObjectId,
         ref: 'Companies',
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