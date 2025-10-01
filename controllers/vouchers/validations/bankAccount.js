const Error400 = require("../../../errors/Error400");
const { validateAccountNumber, validateIfsc, validateCompanyName } = require("../../../utils/validation");

const validateBankAccount = (bankaccount) => {
    validateCompanyName(bankaccount.companyName);
    if (!bankaccount.bankAccountName) throw new Error400("Bank account name is required");
    if (!bankaccount.bankBranchName) throw new Error400("Bank branch name is required");
    if (!bankaccount.accountNumber) throw new Error400("Account number is required");
    if(!validateAccountNumber(bankaccount.accountNumber)) throw new Error400("Invalid account number");
    if (!bankaccount.accountType) throw new Error400("Account type is required");
    const validAccountType = ['savings', 'current', 'overdraft', 'cashCredit', 'other'];
    if (!validAccountType.includes(bankaccount.accountType.toLowerCase())) {
        throw new Error400("Invalid account type. Must be one of: savings, current, overdraft, cashCredit, other");
    }
    if (!bankaccount.ifscCode) throw new Error400("IFSC code is required");
    if(!validateIfsc(bankaccount.ifscCode)) throw new Error400("Invalid IFSC code");
    if (!bankaccount.accountHolderName) throw new Error400("Account holder name is required");
    if (!bankaccount.accountOpeningDate) throw new Error400("Account opening date is required");
    if (bankaccount.anyOtherRelationWithBank) {
        const validAnyOtherRelationWithBank = ['demat','cashLessInsurance', 'loan','payroll','accidential', 'anyOther'];
        if (!validAnyOtherRelationWithBank.includes(bankaccount.anyOtherRelationWithBank.toLowerCase())) {
            throw new Error400("Invalid anyOtherRelationWithBank. Must be one of: demat, cashLessInsurance, loan, payroll, accidential, anyOther");
        }
    }
    return true;
}

module.exports = validateBankAccount ;