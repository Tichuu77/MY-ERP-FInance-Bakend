
 const { get } = require('mongoose');
const  Roles = require('./roles');
const { createBankAccount } = require('../controllers/vouchers/bankAccount');
 
 const roles= Roles.values

class Permissions {
  static get values() {
    return {
     // User Permissions
      userEdit: {
        id: 'userEdit',
        allowedRoles: [roles.financeManager],
      },
      userDestroy: {
        id: 'userDestroy',
        allowedRoles: [roles.financeManager],
      },
      userCreate: {
        id: 'userCreate',
        allowedRoles: [roles.financeManager],
      },
      userRead: {
        id: 'userRead',
        allowedRoles: [roles.financeManager, roles.financeAccountant, roles.financeExecutive],
      },
      userDelete: {
        id: 'userDelete',
        allowedRoles: [roles.financeManager],
      },

      // OurCompany Permissions
      ourCompanyCreate: {
        id: 'ourCompanyCreate',
        allowedRoles: [roles.financeManager],
      },
      ourCompanyRead: {
        id: 'ourCompanyRead',
        allowedRoles: [roles.financeManager, roles.financeAccountant, roles.financeExecutive],
      },
      ourCompanyEdit: {
        id: 'ourCompanyEdit',
        allowedRoles: [roles.financeManager],
      },
     
      // Invoice Permissions
      createInvoice: {
        id: 'createInvoice',
        allowedRoles: [roles.financeManager, roles.financeAccountant, roles.financeExecutive],
      },

      updateInvoice: {
        id: 'updateInvoice',
        allowedRoles: [roles.financeManager, roles.financeAccountant, roles.financeExecutive],
      },

      getInvoice: {
        id: 'getInvoice',
        allowedRoles: [roles.financeManager, roles.financeAccountant, roles.financeExecutive],
      },

      //deliveryNote Permissions
      createDeliveryNote: {
        id: 'createDeliveryNote',
        allowedRoles: [roles.financeManager, roles.financeAccountant, roles.financeExecutive],
      },

      updateDeliveryNote: {
        id: 'updateDeliveryNote',
        allowedRoles: [roles.financeManager, roles.financeAccountant, roles.financeExecutive],
      },

      getDeliveryNote: {
        id: 'getDeliveryNote',
        allowedRoles: [roles.financeManager, roles.financeAccountant, roles.financeExecutive],
      },

      //purchase order Permissions
      createPurchaseOrder: {
        id: 'createPurchaseOrder',
        allowedRoles: [roles.financeManager, roles.financeAccountant, roles.financeExecutive],
      },

      updatePurchaseOrder: {
        id: 'updatePurchaseOrder',
        allowedRoles: [roles.financeManager, roles.financeAccountant, roles.financeExecutive],
      },

      getPurchaseOrder: {
        id: 'getPurchaseOrder',
        allowedRoles: [roles.financeManager, roles.financeAccountant, roles.financeExecutive],
      },
    
      //debit note Permissions
      createDebitNote: {
        id: 'createDebitNote',
        allowedRoles: [roles.financeManager, roles.financeAccountant, roles.financeExecutive],
      },

      updateDebitNote: {
        id: 'updateDebitNote',
        allowedRoles: [roles.financeManager, roles.financeAccountant, roles.financeExecutive],
      },

      getDebitNote: {
        id: 'getDebitNote',
        allowedRoles: [roles.financeManager, roles.financeAccountant, roles.financeExecutive],
      },
    
      //credit note Permissions
      createCreditNote: {
        id: 'createCreditNote',
        allowedRoles: [roles.financeManager, roles.financeAccountant, roles.financeExecutive],
      },

      updateCreditNote: {
        id: 'updateCreditNote',
        allowedRoles: [roles.financeManager, roles.financeAccountant, roles.financeExecutive],
      },

      getCreditNote: {
        id: 'getCreditNote',
        allowedRoles: [roles.financeManager, roles.financeAccountant, roles.financeExecutive],
      },

      //financial register Permissions

      getFinancialRegister: {
        id: 'getFinancialRegister',
        allowedRoles: [roles.financeManager, roles.financeAccountant, roles.financeExecutive],
      },
      
      //bankAccount Permissions
      getBankAccount: {
        id: 'getBankAccount',
        allowedRoles: [roles.financeManager, roles.financeAccountant, roles.financeExecutive],
      },
      createBankAccount: {
        id: 'createBankAccount',
        allowedRoles: [roles.financeManager, roles.financeAccountant, roles.financeExecutive],
      },
      updateBankAccount: {
        id: 'updateBankAccount',
        allowedRoles: [roles.financeManager, roles.financeAccountant, roles.financeExecutive],
      },
      deleteBankAccount: {
        id: 'deleteBankAccount',
        allowedRoles: [roles.financeManager, roles.financeAccountant, roles.financeExecutive],
      },
    };
  }

  static get asArray() {
    return Object.keys(this.values).map((value) => {
      return this.values[value];
    });
  }
}

module.exports = Permissions
 
