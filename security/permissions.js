
 const  Roles = require('./roles')
 
 const roles= Roles.values

class Permissions {
  static get values() {
    return {
     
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
        
    };
  }

  static get asArray() {
    return Object.keys(this.values).map((value) => {
      return this.values[value];
    });
  }
}

module.exports = Permissions
 
