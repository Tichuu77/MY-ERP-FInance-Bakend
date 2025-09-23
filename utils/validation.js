

const validEmail = (email) => {
    if(!email) return false;
    const re = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    return re.test(String(email).toLowerCase());
}

const validPhone = (phone) => {
    if(!phone) return false;
    const re = /^\+[1-9]\d{1,14}$/; 
    return re.test(String(phone).toLowerCase());
}

const uniqueEmail = async (email,model) => {
       const user = await model.findOne({email:email});
       if(user) return true;
       return false;
}

const uniquePhone = async (phone,model) => {
    const user = await model.findOne({phone:phone});
    if(user) return true;
    return false;
}

const checkUniqueForField = async (field,value,model) => {
    const user = await model.findOne({[field]:value});
    if(user) return true;
    return false;
}

const checkRequiredFields = (fields) => {
    for(const field of fields) {
        if(!field) return false;
        if(!field.trim()) return false;
        if(field.length === 0) return false;
    }
    return true;
}



module.exports = {validEmail, validPhone,uniqueEmail, uniquePhone,checkUniqueForField,checkRequiredFields};
