const  cloudinary  = require("../config/cloudinary");
const streamifier = require("streamifier");

class cloudServices {

  /**
   * Upload a file buffer to Cloudinary
   * @param {Buffer} fileBuffer - File buffer from multer.memoryStorage
   * @param {string} folder - Cloudinary folder name
   * @param {string} mimetype - File mimetype
   */
  static async upload(fileBuffer,  mimetype = "") {
    try {
      return new Promise((resolve, reject) => {
        let resourceType = "raw";
        if (mimetype.startsWith("image/")) resourceType = "image";
        else if (mimetype.startsWith("video/")) resourceType = "video";

        const uploadStream = cloudinary.uploader.upload_stream(
          {
            folder :process.env.CLOUDINARY_FOLDER || "my-erp-finance",
            resource_type: resourceType,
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
          },
          (error, result) => {
            if (error) return reject(error);
            resolve(result);
          }
        );

        streamifier.createReadStream(fileBuffer).pipe(uploadStream);
      });
    } catch (error) {
      if (process.env.NODE_ENV === "development") console.error("Cloudinary upload failed:", error);
      throw error;
    }
  }

  /**
   * Delete file from Cloudinary using its URL
   */
  static async delete(fileUrl) {
    try {
      const cleanUrl = fileUrl.split("?")[0];
      let afterUpload = cleanUrl.split("/upload/")[1];
      afterUpload = afterUpload.replace(/^v[0-9]+\//, "");
      const parts = afterUpload.split("/");
      const filenameWithExt = parts.pop();

      const resourceType = cleanUrl.includes("/raw/") ? "raw"
        : cleanUrl.includes("/video/") ? "video"
        : "image";

      const publicId = [
        ...parts,
        resourceType === "raw" ? filenameWithExt : filenameWithExt.replace(/\.[^.]+$/, "")
      ].join("/");

      const result = await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });

      return { success: result.result === "ok", result };
    } catch (error) {
      if (process.env.NODE_ENV === "development") console.error(error);
      return { success: false, result: error };
    }
  }
}

module.exports = cloudServices;
