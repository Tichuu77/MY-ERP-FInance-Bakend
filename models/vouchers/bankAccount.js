const mongoose = require('mongoose');

const bankAccountSchema = new mongoose.Schema({
    companyName: {
        type: String,
        required: true,
        enum: ['surgisol', 'envirosolution', 'unisol', 'ignitesphere']
    },
    bankAccountName: {
        type: String,
        required: true
    },
    bankBranchName: {
        type: String,
        required: true
    },
    accountNumber: {
        type: String,
        required: true
    },
      accountType: {
        type: String,
        required: true,
        enum: ['savings', 'current', 'overdraft', 'cashCredit', 'other'],
    },
    anyOtherRelationWithBank: {
        type: String,
        enum: ['demat','cashLessInsurance', 'loan','payroll','accidential', 'anyOther'],
    },
    ifscCode: {
        type: String,
        required: true
    },
    accountHolderName: {
        type: String,
        required: true
    },
    accountOpeningDate:{
        type: Date,
        required: true
    },
    mortgage:{
        type: String,
        required: true,
        enum: ['yes', 'no'],
    },
    otherRelation: {
        type: String,
    },
});

bankAccountSchema.methods.toJSON = function () {
    const bankAccount = this.toObject();
    delete bankAccount.__v;
    return bankAccount;
};

const BankAccount = mongoose.model('BankAccount', bankAccountSchema);
module.exports = BankAccount;