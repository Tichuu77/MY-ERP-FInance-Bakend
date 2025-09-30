const { default: mongoose } = require("mongoose");
const BankAccount = require("../../models/vouchers/bankAccount");
const ApiResponseHandler = require("../../utils/responseHandler");
const { updateBankAccountFunc } = require("./utils");
const validateBankAccount = require("./validations/bankAccount");
const Error404 = require("../../errors/Error404");
const Error400 = require("../../errors/Error400");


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

const updateBankAccount = async (req, res) => {
    try{
        const { id } = req.params;
        if(!id) throw new Error400("Bank Account ID is required");

        if (!mongoose.Types.ObjectId.isValid(id)) throw new Error400("Invalid Bank Account ID");
        
        const bankAccount = await BankAccount.findById(id);

        if (!bankAccount) throw new Error404("Bank Account not found");

        updateBankAccountFunc(bankAccount, req.body);
        validateBankAccount(bankAccount);
       
        ApiResponseHandler.success(req, res, bankAccount.toJSON(), "Bank Account updated successfully");
    }
    catch(error){
        if (process.env.NODE_ENV === "development") console.log(error);
        ApiResponseHandler.error(req, res, error);
    }
}

const getAllBankAccounts = async (req, res) => {
    try{

        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 10));
        const skip = (page - 1) * limit;

        const bankAccounts = await BankAccount.find().skip(skip).limit(limit).sort({ createdAt: -1 }).lean();

        const formatedBankAccounts = bankAccounts.map((bankAccount,index) => {
            return {
                srNo: index + 1,
                bankAccountName: bankAccount.bankAccountName,
                accountHolderName: bankAccount.accountHolderName,
                accountNumber: bankAccount.accountNumber,
                ifscCode: bankAccount.ifscCode,
                bankBranchName: bankAccount.bankBranchName,
                accountOpeningDate: bankAccount.accountOpeningDate.toISOString().split('T')[0].split('-').reverse().join('-'),
                accountType: bankAccount.accountType,
                 _id: bankAccount._id,
            }
        });
        const totalCount = await BankAccount.countDocuments();
         const response = {
            bankAccounts:formatedBankAccounts,
            pagination: {
                currentPage: page,
                limit,
                totalCount,
                totalPages: Math.ceil(totalCount / limit),
                hasNextPage: page < Math.ceil(totalCount / limit),
                hasPrevPage: page > 1,
                count: formatedBankAccounts.length
            }
        };

        ApiResponseHandler.success(req, res, response, "Bank Accounts fetched successfully");
    }
    catch(error){
        if (process.env.NODE_ENV === "development") console.log(error);
        ApiResponseHandler.error(req, res, error);
    }
}

const getBankAccount = async (req, res) => {
    try{
        const { id } = req.params;
        if(!id) throw new Error400("Bank Account ID is required");

        if (!mongoose.Types.ObjectId.isValid(id)) throw new Error400("Invalid Bank Account ID");
        
        const bankAccount = await BankAccount.findById(id);

        if (!bankAccount) throw new Error404("Bank Account not found");

        ApiResponseHandler.success(req, res, bankAccount.toJSON(), "Bank Account fetched successfully");
    }
    catch(error){
        if (process.env.NODE_ENV === "development") console.log(error);
        ApiResponseHandler.error(req, res, error);
    }
}
module.exports = {
    createBankAccount,
    updateBankAccount,
    getAllBankAccounts,
    getBankAccount
}