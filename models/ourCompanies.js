const mongoose = require('mongoose');

 

const ourCompaniesSchema = new mongoose.Schema({
    company:{
     type:String,
     required:true,
     enum:['surgisol','envirosolution','unisol','ignitesphere'],
    },
    companyBranchLocation: {
        type: String,
        required: true,
        trim: true
    },
    gstNo: {
        type: String,
        required: true,
        trim: true,
    },
    pincode: {
        type: String,
        required: true,
        trim: true
    },
    typesOfDocuments: [
        {
        type:  String,
        required: true,
        max: 6,
        min: 1
        }
    ],
    contactPersonName: {
        type: String,
        required: true,
        trim: true
    },
    emailId: {
        type: String,
        required: true,
        trim: true,
        unique: true,
    },
    cinNumber: {
        type: String,
        required: true,
        trim: true,
    },
    companyAddress: {
        type: String,
        required: true,
        trim: true
    },
    landmark: {
        type: String,
        required: true,
        trim: true
    },
    phoneNumber: {
        type: String,
        required: true,
        trim: true,
    },
    documents: [
        {
        type:  String,
        required: true,
        max: 6,
        min: 1
        }
    ],
    bankName: {
        type: String,
        required: true,
        trim: true
    },
    accountNumber: {
        type: String,
        required: true,
        trim: true,
    },
    ifscCode: {
        type: String,
        required: true,
        trim: true,
    },
    bankBranchName: {
        type: String,
        required: true,
        trim: true
    },
    bankManagerName: {
        type: String,
        trim: true
    },
    bankEmailId: {
        type: String,
        required: true,
        trim: true,
    },
    imcrCode: {
        type: String,
        required: true,
        trim: true
    },
    accountType: {
        type: String,
        required: true,
        enum: ['savings', 'current', 'overdraft', 'cashcredit', 'other'],
    },
    contactNumber: {
        type: String,
        required: true,
        trim: true,
    }


});



ourCompaniesSchema.set('timestamps', true);

ourCompaniesSchema.toJSON = function () {
    const { __v, _id, ...object } = this.toObject();
    object.id = _id;
    return object;
};

ourCompaniesSchema.index({ company: 1, companyBranchLocation: 1 });



const OurCompanies = mongoose.model('OurCompanies', ourCompaniesSchema);
module.exports = OurCompanies;