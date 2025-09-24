const { v2: cloudinary } = require("cloudinary");
const { CloudinaryStorage } = require("multer-storage-cloudinary");


cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.CLOUD_API_KEY,
  api_secret: process.env.CLOUD_API_SECRET,
});

const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => {
    const mimetype = file?.mimetype || "";
    let resourceType = "raw"; // default for documents

    if (mimetype.startsWith("image/")) {
      resourceType = "image";
    } else if (mimetype.startsWith("video/")) {
      resourceType = "video";
    } else {
      resourceType = "raw"; // pdf, docx, xlsx, etc.
    }

    const extension = mimetype.split("/")[1] || "bin";

    return {
      folder: "erp-finance",
      resource_type: resourceType,
      format: extension,
      use_filename: true,
      unique_filename: true,
      transformation:
        resourceType === "image"
          ? [
              { width: 1000, crop: "limit" },
              { quality: "auto" },
              { fetch_format: "auto" },
            ]
          : undefined,
    };
  },
});


module.exports = { cloudinary, storage };