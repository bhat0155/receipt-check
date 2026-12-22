import multer from "multer";

// store the file inside RAM (buffer)
const storage = multer.memoryStorage();

export const UNSUPPORTED_FILE_TYPE = "UNSUPPORTED_FILE_TYPE";

// only accept common image types for receipt/product photos
const ALLOWED_MIME_TYPES = new Set([
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/heic",
    "image/heif",
]);

// create the upload instance
export const upload = multer({
    storage,
    limits: { fileSize: 10 * 1024 * 1024, files: 1 }, // 10 MB
    fileFilter: (_req, file, cb) => {
        if (ALLOWED_MIME_TYPES.has(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error(UNSUPPORTED_FILE_TYPE));
        }
    }
});
