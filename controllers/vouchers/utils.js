

const updateBankAccountFunc = (bankAccount, obj) => {
    if(!obj) return bankAccount;
     if (obj.companyName) bankAccount.companyName = obj.companyName;
     if (obj.bankAccountName) bankAccount.bankAccountName = obj.bankAccountName;
     if (obj.bankBranchName) bankAccount.bankBranchName = obj.bankBranchName;
     if (obj.accountNumber) bankAccount.accountNumber = obj.accountNumber;
     if (obj.accountType) bankAccount.accountType = obj.accountType;
     if (obj.anyOtherRelationWithBank) bankAccount.anyOtherRelationWithBank = obj.anyOtherRelationWithBank;
     if (obj.ifscCode) bankAccount.ifscCode = obj.ifscCode;
     if (obj.accountHolderName) bankAccount.accountHolderName = obj.accountHolderName;
     if (obj.accountOpeningDate) bankAccount.accountOpeningDate = obj.accountOpeningDate;
     if (obj.mortgage) bankAccount.mortgage = obj.mortgage;
     if (obj.otherRelation) bankAccount.otherRelation = obj.otherRelation;
    return bankAccount;
};


module.exports = {
    updateBankAccountFunc
}