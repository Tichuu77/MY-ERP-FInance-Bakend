class Roles {
  static get values() {
    return {
       financeManager: 'financeManager',
       financeAccountant: 'financeAccountant',
       financeExecutive: 'financeExecutive',
  }
}

static get asArray() {
  return Object.keys(this.values).map((value) => {
    return this.values[value];
  });
}
}

module.exports = Roles
 
