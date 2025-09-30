const BankAccount = require("../../models/vouchers/bankAccount");
const ApiResponseHandler = require("../../utils/responseHandler");
const validateBankaccount = require("./validations/bankAccount");


const createBankAccount = async (req, res) => {
    try {
        const { bankAccountName,
            bankBranchName,
            accountNumber,
            accountType,
            anyOtherRelationWithBank,
            ifscCode,
            accountHolderName,
            accountOpeningDate,
            mortgage,
            otherRelation
        } = req.body;
         
        validateBankaccount({ bankAccountName,
            bankBranchName,
            accountNumber,
            accountType,
            anyOtherRelationWithBank,
            ifscCode,
            accountHolderName,
            accountOpeningDate,
            mortgage,
            otherRelation
        });

        const bankAccount = await BankAccount.create({
            bankAccountName,
            bankBranchName,
            accountNumber,
            accountType,
            anyOtherRelationWithBank,
            ifscCode,
            accountHolderName,
            accountOpeningDate,
            mortgage,
            otherRelation
        });
        ApiResponseHandler.success(req, res, bankAccount.toJSON(), "Bank Account created successfully", 201);
    } catch (error) {
        if (process.env.NODE_ENV === "development") console.log(error);
        ApiResponseHandler.error(req, res, error);
    }
}

module.exports = {
    createBankAccount
}