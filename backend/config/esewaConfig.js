// eSewa Configuration
export const ESEWA_CONFIG = {
    // Test credentials (use production credentials for live)
    merchantId: 'EPAYTEST',
    secretKey: '8gBm/:&EnhH.1/q', // Standard eSewa UAT test secret key
    successUrl: (process.env.FRONTEND_URL || 'http://localhost:5173') + '/payment/success',
    failureUrl: (process.env.FRONTEND_URL || 'http://localhost:5173') + '/payment/failure',

    // eSewa V2 URLs
    paymentUrl: 'https://rc-epay.esewa.com.np/api/epay/main/v2/form', // Test URL
    verifyUrl: 'https://rc-epay.esewa.com.np/api/epay/transaction/status', // Test URL

    // For production, use:
    // paymentUrl: 'https://esewa.com.np/epay/main',
    // verifyUrl: 'https://esewa.com.np/epay/transrec',
};
