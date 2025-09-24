const OurCompanies = require("../models/ourCompanies");
const { checkAllRequiredFields, validateGst, validateCin, validPhone, checkUniqueForField, validateAccountNumber, validatePincode, validEmail, validateIfsc, validateImcrCode } = require("../utils/validation");
const Error400 = require("../errors/Error400");
const Error404 = require("../errors/Error404");
const ApiResponseHandler = require("../utils/responseHandler");
const cloudinaryServices = require("../services/cloudinary");
const { default: mongoose } = require("mongoose");

const addCompany = async (req, res) => {
    try {
        const {
            company,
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
            company,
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

        if(!checkUniqueForField("emailId", emailId, OurCompanies)) throw new Error400("Email already exists");

        if (!validEmail(bankEmailId)) throw new Error400("Please enter a valid bank email address");

        if (!validateAccountNumber(accountNumber)) throw new Error400("Please enter a valid account number");

        if (!validateIfsc(ifscCode)) throw new Error400("Please enter a valid IFSC code");

        // if(!validateImcrCode(imcrCode)) throw new Error400("Please enter a valid IMCR code");
 
        

        const ourCompany = await OurCompanies.create({
            company,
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
            contactNumber
        });


        ApiResponseHandler.success(req, res, ourCompany.toJSON(), "Company added successfully");
    }
    catch (err) {
        console.log(err);
        if(req.files){
            try{
             await Promise.all((req.files.map(async (file) => await cloudinaryServices.deleteFromCloudinary(file?.path))));
            }
            catch(e){
                console.log(e);
            }
        }  
        ApiResponseHandler.error(req, res, err);
    }
}

const getCompanies = async (req, res) => {
    try{
        const search = req.query.search;
        const companies = await OurCompanies.find({companyBranchLocation: new RegExp(search, 'i')});
        const count = companies.length;

        const response = {
            companies,
            count
        }
        ApiResponseHandler.success(req, res, response, "Companies fetched successfully");
    }
    catch(err){
        console.log(err);
        ApiResponseHandler.error(req, res, err);
    }
}

const getCompany = async (req, res) => {
    try{
        const id = req.params.id;
        if(!id){
            throw new Error400("Company ID is required");
        }
        if(!mongoose.Types.ObjectId.isValid(id)){
            throw new Error400("Invalid Company ID");
        }
        const company = await OurCompanies.findById(id);

        if(!company){
            throw new Error404("Company not found");
        }
        ApiResponseHandler.success(req, res, company.toJSON(), "Company fetched successfully");
    }
    catch(err){
        console.log(err);
        ApiResponseHandler.error(req, res, err);
    }
}

module.exports = { addCompany,getCompanies,getCompany};