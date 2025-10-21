const mongoose = require('mongoose');

 

const companiesSchema = new mongoose.Schema({
    companyName:{
     type:String,
     required:true,
     trim: true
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
    typesOfDocuments: {
        type:[String],
        required: true,
        max: 6,
        min: 1
    },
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
    documents: {
        type:[String],
        required: true,
        max: 6,
        min: 1
    },
    

});



companiesSchema.set('timestamps', true);

companiesSchema.toJSON = function () {
    const { __v, _id, ...object } = this.toObject();
    object.id = _id;
    return object;
};

companiesSchema.index({ companyName: 1, companyBranchLocation: 1 });



const Companies = mongoose.model('Companies', companiesSchema);
module.exports = Companies;