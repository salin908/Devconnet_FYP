import { KYC } from '../models/KYCModel.js';
import { User } from '../models/UserModel.js';

// Submit KYC documents
export const submitKYC = async (req, res) => {
    try {
        const userId = req.user.id;
        
        // Strict Image Mapping
        if (!req.files || !req.files['front_photo'] || !req.files['back_photo'] || !req.files['passport_photo']) {
            return res.status(400).json({ message: 'Missing documents. Front, Back, and Passport photos are strictly required.' });
        }

        // Generate dynamically served frontend paths
        const frontPath = `/uploads/kyc/${req.files['front_photo'][0].filename}`;
        const backPath = `/uploads/kyc/${req.files['back_photo'][0].filename}`;
        const passportPath = `/uploads/kyc/${req.files['passport_photo'][0].filename}`;

        // Check if KYC already exists
        let kyc = await KYC.findOne({ where: { user_id: userId } });

        if (kyc) {
            // Update existing KYC
            if (kyc.status === 'approved') {
                return res.status(400).json({ message: 'KYC already approved' });
            }

            await kyc.update({
                citizenship_front_path: frontPath,
                citizenship_back_path: backPath,
                passport_photo_path: passportPath,
                status: 'pending',
                admin_notes: null,
                reviewed_at: null,
                reviewed_by: null
            });
        } else {
            // Create new KYC
            kyc = await KYC.create({
                user_id: userId,
                citizenship_front_path: frontPath,
                citizenship_back_path: backPath,
                passport_photo_path: passportPath,
                status: 'pending'
            });
        }

        // Sync to User table so the UI reflects the pending state
        await User.update({ kyc_status: 'pending' }, { where: { id: userId } });

        res.json({ message: 'KYC submitted successfully', kyc });
    } catch (error) {
        console.error('Submit KYC error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get KYC status
export const getKYCStatus = async (req, res) => {
    try {
        const userId = req.user.id;

        const kyc = await KYC.findOne({ where: { user_id: userId } });

        if (!kyc) {
            return res.json({ kyc: null, kyc_status: 'Not Submitted' });
        }

        // Standardize response status capitalization
        const statusStr = kyc.status === 'pending' ? 'Pending' : 
                          kyc.status === 'approved' ? 'Approved' : 
                          kyc.status === 'rejected' ? 'Rejected' : kyc.status;

        res.json({ kyc, kyc_status: statusStr });
    } catch (error) {
        console.error('Get KYC status error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
