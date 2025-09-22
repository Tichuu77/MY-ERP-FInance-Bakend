const { cloudinary } = require("../config/cloudinary");

class cloudinaryServices {
  
  static async deleteFromCloudinary(publicId) {
    try {
      const result = await cloudinary.uploader.destroy(publicId);
      return { success: result.result === 'ok', result };
    } catch (error) {
      throw new Error(`Cloudinary delete failed: ${error.message}`);
    }
  }
 
}

module.exports = cloudinaryServices