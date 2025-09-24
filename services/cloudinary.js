const { cloudinary } = require("../config/cloudinary");

class cloudinaryServices {
  
static async deleteFromCloudinary(fileUrl) {
  try {
    // Remove query params if any
    const cleanUrl = fileUrl.split("?")[0];

    // Extract the part after '/upload/'
    let afterUpload = cleanUrl.split("/upload/")[1];

    // Remove version prefix if present (e.g., v123456/)
    afterUpload = afterUpload.replace(/^v[0-9]+\//, "");

    // Split by "/" → keep folder + filename.ext
    const parts = afterUpload.split("/");

    // Get last part = filename.ext
    const filenameWithExt = parts.pop();

    // Detect resource type
    const resourceType = cleanUrl.includes("/raw/") ? "raw" :
                         cleanUrl.includes("/video/") ? "video" : "image";

    // Construct publicId according to resource type
    // For raw files, include extension; for images/videos, remove extension
    const publicId = [...parts, resourceType === "raw" ? filenameWithExt : filenameWithExt.replace(/\.[^.]+$/, "")].join("/");

    const result = await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });

    return { success: result.result === "ok", result };
  } catch (error) {
    if (process.env.NODE_ENV === "development") console.error(error);
    return { success: false, result: error };
  }
}



 
}

module.exports = cloudinaryServices