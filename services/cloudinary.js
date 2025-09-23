const { cloudinary } = require("../config/cloudinary");

class cloudinaryServices {
  
  static async deleteFromCloudinary(imageUrl) {
    try {
      const publicId = imageUrl.split("/upload/")[1].split(".")[0].split("/").slice(1).join("/");
      const result = await cloudinary.uploader.destroy(publicId);
      return { success: result.result === 'ok', result };
    } catch (error) {
      console.error(error);
      return { success: false, result: error };
    }
  }
 
}

module.exports = cloudinaryServices