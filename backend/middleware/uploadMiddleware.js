import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Construct dynamic secure storage limits
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        // Build secure public path map for KYC documents
        const uploadPath = path.join(process.cwd(), 'public', 'uploads', 'kyc');
        
        // Autogenerate directory if offline/missing
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
        }
        cb(null, uploadPath);
    },
    filename: function (req, file, cb) {
        // Enforce unique naming logic tying directly to user ID timestamp to prevent overwrite collisions
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        cb(null, `${file.fieldname}-${req.user.id}-${uniqueSuffix}${ext}`);
    }
});

// Configure filter checking strict Image buffer standards
const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
        cb(null, true);
    } else {
        cb(new Error('Strict parameter exception: Only image files are allowed for KYC verification.'), false);
    }
};

// Export active multer processor instance
export const uploadKYC = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024 // Hard limit 5MB per image for database/disk sanity verification
    }
});
