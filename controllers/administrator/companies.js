const OurCompanies = require("../../models/core/companies");
const { checkAllRequiredFields, validateGst, validateCin, validPhone, checkUniqueForField, validateAccountNumber, validatePincode, validEmail, validateIfsc, validateImcrCode } = require("../../utils/validation");
const Error400 = require("../../errors/Error400");
const Error404 = require("../../errors/Error404");
const ApiResponseHandler = require("../../utils/responseHandler");
const cloudinaryServices = require("../../services/cloud");
const { default: mongoose } = require("mongoose");

const addCompany = async (req, res) => {
    try {
        const {
            companyName,
            companyBranchLocation,
            gstNo,
            pincode,
            typesOfDocuments,
            contactPersonName,
            emailId,
            cinNumber,
            companyAddress,
            landmark,
            phoneNumber,
            bankName,
            accountNumber,
            ifscCode,
            bankBranchName,
            bankManagerName,
            bankEmailId,
            imcrCode,
            accountType,
            contactNumber,
        } = req.body;

        const documents = req.files?.map((file) => file.path) || [];

        checkAllRequiredFields({
            companyName,
            companyBranchLocation,
            gstNo,
            pincode,
            typesOfDocuments,
            contactPersonName,
            emailId,
            cinNumber,
            companyAddress,
            landmark,
            phoneNumber,
            documents,
            bankName,
            accountNumber,
            ifscCode,
            bankBranchName,
            bankEmailId,
            imcrCode,
            accountType,
            contactNumber,
        });


        if (!validateGst(gstNo)) throw new Error400("Please enter a valid GST number");

        if (!validatePincode(pincode)) throw new Error400("Please enter a valid pincode");

        if (!validateCin(cinNumber)) throw new Error400("Please enter a valid CIN number");

        if (!validPhone(phoneNumber)) throw new Error400("Please enter a valid phone number");

        if (!validPhone(contactNumber)) throw new Error400("Please enter a valid contact number");

        if (!validEmail(emailId)) throw new Error400("Please enter a valid email address");

        if (!checkUniqueForField("emailId", emailId, OurCompanies)) throw new Error400("Email already exists");

        if (!validEmail(bankEmailId)) throw new Error400("Please enter a valid bank email address");

        if (!validateAccountNumber(accountNumber)) throw new Error400("Please enter a valid account number");

        if (!validateIfsc(ifscCode)) throw new Error400("Please enter a valid IFSC code");

        // if(!validateImcrCode(imcrCode)) throw new Error400("Please enter a valid IMCR code");



        const ourCompany = await OurCompanies.create({
            companyName,
            companyBranchLocation,
            gstNo,
            pincode,
            typesOfDocuments,
            contactPersonName,
            emailId,
            cinNumber,
            companyAddress,
            landmark,
            phoneNumber,
            documents,
            bankName,
            accountNumber,
            ifscCode,
            bankBranchName,
            bankManagerName,
            bankEmailId,
            imcrCode,
            accountType,
            contactNumber,
        });


        ApiResponseHandler.success(req, res, ourCompany.toJSON(), "Company added successfully", 201);
    }
    catch (err) {
       if(process.env.NODE_ENV === "development") console.log(err);
        if (req.files) {
            try {
                await Promise.all((req.files.map(async (file) => await cloudinaryServices.deleteFromCloudinary(file?.path))));
            }
            catch (e) {
                if (process.env.NODE_ENV === "development") console.log(e);
            }
        }
        ApiResponseHandler.error(req, res, err);
    }
}

const getCompanies = async (req, res) => {
    try {
        const search = req.query.search;
        const companies = await OurCompanies.find({ companyBranchLocation: new RegExp(search, 'i') });
        const count = companies.length;

        const response = {
            companies,
            count
        }
        ApiResponseHandler.success(req, res, response, "Companies fetched successfully");
    }
    catch (err) {
        if(process.env.NODE_ENV === "development") console.log(err);
        ApiResponseHandler.error(req, res, err);
    }
}

const getCompany = async (req, res) => {
    try {
        const id = req.params.id;
        if (!id) {
            throw new Error400("Company ID is required");
        }
        if (!mongoose.Types.ObjectId.isValid(id)) {
            throw new Error400("Invalid Company ID");
        }
        const company = await OurCompanies.findById(id);

        if (!company) {
            throw new Error404("Company not found");
        }
        ApiResponseHandler.success(req, res, company.toJSON(), "Company fetched successfully");
    }
    catch (err) {
       if(process.env.NODE_ENV === "development") console.log(err);
        ApiResponseHandler.error(req, res, err);
    }
}

const updateCompany = async (req, res) => {
    try {
        const id = req.params.id;
        const {
            companyName,
            companyBranchLocation,
            gstNo,
            pincode,
            typesOfDocuments,
            contactPersonName,
            emailId,
            cinNumber,
            companyAddress,
            landmark,
            phoneNumber,
            bankName,
            accountNumber,
            ifscCode,
            bankBranchName,
            bankManagerName,
            bankEmailId,
            imcrCode,
            accountType,
            contactNumber,
            oldDocuments,
        } = req.body;

        const documents = req.files?.map((file) => file.path) || [];

        if (!id) {
            throw new Error400("Company ID is required");
        }
        if (!mongoose.Types.ObjectId.isValid(id)) {
            throw new Error400("Invalid Company ID");
        }

        const company = await OurCompanies.findById(id);

        if (!company) {
            throw new Error404("Company not found");
        }

        if (emailId) {
            if (!validEmail(emailId)) {
                throw new Error400("Please enter a valid email address");
            }
            company.emailId = emailId
        }

        if (phoneNumber) {
            if (!validPhone(phoneNumber)) {
                throw new Error400("Please enter a valid phone number");
            }
            company.phoneNumber = phoneNumber
        }

        if (gstNo) {
            if (!validateGst(gstNo)) {
                throw new Error400("Please enter a valid GST number");
            }
            company.gstNo = gstNo
        }

        if (pincode) {
            if (!validatePincode(pincode)) {
                throw new Error400("Please enter a valid pincode");
            }
            company.pincode = pincode
        }

        if (cinNumber) {
            if (!validateCin(cinNumber)) {
                throw new Error400("Please enter a valid CIN number");
            }
            company.cinNumber = cinNumber
        }

        if (ifscCode) {
            if (!validateIfsc(ifscCode)) {
                throw new Error400("Please enter a valid IFSC code");
            }
            company.ifscCode = ifscCode
        }

        if (bankEmailId) {
            if (!validEmail(bankEmailId)) {
                throw new Error400("Please enter a valid email address");
            }
            company.bankEmailId = bankEmailId
        }

        if (accountNumber) {
            if (!validateAccountNumber(accountNumber)) {
                throw new Error400("Please enter a valid account number");
            }
            company.accountNumber = accountNumber
        }
        

        if (oldDocuments) {
             try{
                 const deletedDocuments =  company.documents.filter((doc) => !oldDocuments.includes(doc));
                const result = await Promise.all((deletedDocuments.map(async (doc) => await cloudinaryServices.deleteFromCloudinary(doc))));
                company.documents = company.documents.filter((doc) => !deletedDocuments.includes(doc));
                console.log(result);
             }
             catch(e){
                 if (process.env.NODE_ENV !== "development") console.log(e);
             }
        }
        
        if (documents) {
           company.documents.push(...documents);
        }


        if (companyName) company.companyName = companyName;
        if (companyBranchLocation) company.companyBranchLocation = companyBranchLocation;
        if (typesOfDocuments) company.typesOfDocuments = typesOfDocuments;
        if (contactPersonName) company.contactPersonName = contactPersonName;
        if (companyAddress) company.companyAddress = companyAddress;
        if (landmark) company.landmark = landmark;
        if (bankName) company.bankName = bankName;
        if (bankBranchName) company.bankBranchName = bankBranchName;
        if (bankManagerName) company.bankManagerName = bankManagerName;
        if (imcrCode) company.imcrCode = imcrCode;
        if (accountType) company.accountType = accountType;
        if (contactNumber) company.contactNumber = contactNumber;

        await company.save();
        ApiResponseHandler.success(req, res, company.toJSON(), "Company updated successfully");

    }
    catch (err) {
        if( process.env.NODE_ENV !== "development")console.log(err);
        ApiResponseHandler.error(req, res, err);
    }
}

module.exports = { addCompany, getCompanies, getCompany, updateCompany };