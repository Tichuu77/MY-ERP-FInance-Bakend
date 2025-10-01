const Error400 = require("../errors/Error400");


const validEmail = (email) => {
    if(!email) return false;
    const re = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    return re.test(String(email).toLowerCase());
}

const validPhone = (phone) => {
    if (!phone) return false;
    // Accepts only +91 followed by exactly 10 digits
    const re = /^\+91\d{10}$/;
    return re.test(String(phone));
}

const uniqueEmail = async (email,model,currentUser) => {
       const user = await model.findOne({email:email});
       if(currentUser){
        if(user && user._id.toString() === currentUser._id.toString()) return false;
       }
       if(user) {
        return true;
       }
       return false;
}

const uniquePhone = async (phone,model) => {
    const user = await model.findOne({phone:phone});
    if(user) return true;
    return false;
}

const checkUniqueForField = async (field,value,model,currentUser) => {
    const user = await model.findOne({[field]:value});
    if(currentUser){
        if(user && user._id.toString() === currentUser._id.toString()) return false;
    }
    if(user) return true;
    return false;
}

const checkRequiredFields = (fields) => {
    for(const field of fields) {
        if(!field) return false;
        if (typeof field === 'string' && !field.trim()) return false;
        if(field.length === 0) return false;
    }
    return true;
}

// helper to make camelCase into readable
const toReadable = (str) => {
  return str
    // insert a space before capital letters
    .replace(/([A-Z])/g, ' $1')
    // uppercase the first character
    .replace(/^./, (s) => s.toUpperCase());
};

const checkAllRequiredFields = (obj) => {
  for (const [key, value] of Object.entries(obj)) {
    if (!value || (typeof value === 'string' && !value.trim()) || value.length === 0) {
      throw new Error400(`${toReadable(key)} field is required`);
    }
  }
  return true;
};


const validateGst = (gst) => {
    const re = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
    return re.test(String(gst));
}

const validateCin = (cin) => {
    const re = /^[LU]{1}[0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$/;
    return re.test(String(cin));
}

const validateIfsc = (ifsc) => {
    const re = /^[A-Z]{4}0[A-Z0-9]{6}$/;
    return re.test(String(ifsc));
}

const validatePan = (pan) => {
    const re = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
    return re.test(String(pan));
}

const validateAadhar = (aadhar) => {
    const re = /^[2-9]{1}[0-9]{3}[0-9]{4}[0-9]{4}$/;
    return re.test(String(aadhar));
}

const validatePincode = (pincode) => {
    const re = /^[1-9][0-9]{5}$/;
    return re.test(String(pincode));
}

const validateAccountNumber = (accountNumber) => {
    const re = /^[0-9]{9,18}$/;
    return re.test(String(accountNumber));
}

const validateImcrCode = (imcrCode) => {
    const re = /^[0-9]{9}$/;
    return re.test(String(imcrCode));
}

const validateTime = (time) => {
    // Matches times like 12:30 am, 01:45 PM, 9:05 Am, etc.
    const re = /^(0?[1-9]|1[0-2]):[0-5][0-9]\s?(am|pm)$/i;
    return re.test(String(time).trim());
}

const validateCompanyName = (companyName) => {
  if (!companyName) {
    throw new Error400("Company name is required to generate document number");
  }
  if (!["surgisol", "envirosolution", "unisol", "ignitesphere"].includes(companyName.toLowerCase())) {
    throw new Error400("Invalid company name");
  }
}
module.exports = {validEmail,
                  validPhone,
                  uniqueEmail, 
                  uniquePhone,
                  checkUniqueForField,
                  checkRequiredFields,
                  checkAllRequiredFields,
                  validateGst,
                  validateCin,
                  validateIfsc,
                  validateAccountNumber,
                  validatePan,
                  validateAadhar,
                  validatePincode,
                  validateImcrCode,
                  validateTime,
                  validateCompanyName,
                };
