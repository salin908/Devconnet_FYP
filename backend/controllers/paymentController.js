import { Payment } from '../models/PaymentModel.js';
import { Job } from '../models/JobModel.js';
import { User } from '../models/UserModel.js';
import { ESEWA_CONFIG } from '../config/esewaConfig.js';
import { sequelize } from '../lib/db.js';
import { Op } from 'sequelize';
import crypto from 'crypto';

// Initiate payment for a job
export const initiatePayment = async (req, res) => {
    try {
        const { job_id } = req.body;

        if (!job_id) {
            return res.status(400).json({ message: 'Job ID is required' });
        }

        // Get job details
        const job = await Job.findByPk(job_id, {
            include: [
                { model: User, as: 'client' },
                { model: User, as: 'developer' }
            ]
        });

        if (!job) {
            return res.status(404).json({ message: 'Job not found' });
        }

        // Verify user is the client
        if (String(job.client_id) !== String(req.user.id)) {
            return res.status(403).json({ message: 'Only the client can pay for this job' });
        }

        // Verify job is accepted
        if (job.status !== 'accepted' && job.status !== 'in_progress') {
            return res.status(400).json({ message: 'Job must be accepted before payment' });
        }

        // Check if payment already exists
        let payment = await Payment.findOne({ where: { job_id } });

        if (payment && payment.status === 'held') {
            return res.status(400).json({ message: 'Payment already made for this job' });
        }

        // Create or update payment record
        if (!payment) {
            payment = await Payment.create({
                job_id,
                payer_id: job.client_id,
                payee_id: job.developer_id,
                amount: job.budget,
                status: 'pending'
            });
        }

        // Generate unique transaction ID
        const transactionId = `JOB${job_id}_${Date.now()}`;
        const parsedBudget = parseFloat(job.budget).toString();

        const message = `total_amount=${parsedBudget},transaction_uuid=${transactionId},product_code=${ESEWA_CONFIG.merchantId}`;
        const signature = crypto.createHmac('sha256', ESEWA_CONFIG.secretKey).update(message).digest('base64');

        const esewaData = {
            amount: parsedBudget,
            tax_amount: "0",
            total_amount: parsedBudget,
            transaction_uuid: transactionId,
            product_code: ESEWA_CONFIG.merchantId,
            product_service_charge: "0",
            product_delivery_charge: "0",
            success_url: ESEWA_CONFIG.successUrl,
            failure_url: ESEWA_CONFIG.failureUrl,
            signed_field_names: "total_amount,transaction_uuid,product_code",
            signature: signature
        };

        res.json({
            message: 'Payment initiated',
            payment,
            esewaData,
            esewaUrl: ESEWA_CONFIG.paymentUrl
        });
    } catch (error) {
        console.error('Initiate payment error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Verify payment from eSewa callback
export const verifyPayment = async (req, res) => {
    try {
        const { data, oid, amt, refId } = req.query; // eSewa sends these parameters

        let esewaTransactionId, jobId;

        if (data) {
            // V2 ePay Logic
            const decodedData = JSON.parse(Buffer.from(data, 'base64').toString('utf-8'));
            if (decodedData.status !== 'COMPLETE') {
                return res.status(400).json({ message: 'Payment not completed or failed' });
            }
            esewaTransactionId = decodedData.transaction_code;
            jobId = decodedData.transaction_uuid.split('_')[0].replace('JOB', '');
        } else if (oid && amt && refId) {
            // V1 ePay Logic (Fallback)
            esewaTransactionId = refId;
            jobId = oid.split('_')[0].replace('JOB', '');
        } else {
            return res.status(400).json({ message: 'Invalid payment verification data' });
        }

        const payment = await Payment.findOne({
            where: { job_id: jobId },
            include: [{ model: Job, as: 'job' }]
        });

        if (!payment) {
            return res.status(404).json({ message: 'Payment not found' });
        }

        // Update payment status to held (escrow)
        await payment.update({
            status: 'held',
            esewa_transaction_id: esewaTransactionId,
            esewa_ref_id: esewaTransactionId
        });

        // Update job payment status
        await payment.job.update({
            payment_status: 'paid_escrow',
            status: 'in_progress'
        });

        res.json({
            message: 'Payment verified and held in escrow',
            payment
        });
    } catch (error) {
        console.error('Verify payment error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Handle payment failure callback from eSewa
export const paymentFailure = async (req, res) => {
    try {
        const { pid } = req.query; // eSewa typically sends Product ID on failure

        if (!pid) {
            return res.status(400).json({ message: 'Invalid payment failure data' });
        }

        const jobId = pid.split('_')[0].replace('JOB', '');

        const payment = await Payment.findOne({ where: { job_id: jobId } });

        if (payment) {
            await payment.update({ status: 'failed' });
        }

        res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}/payment-failed?jobId=${jobId}`);
    } catch (error) {
        console.error('Payment failure error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get payment history for user
export const getPaymentHistory = async (req, res) => {
    try {
        const userId = req.user.id;

        const payments = await Payment.findAll({
            where: {
                [Op.or]: [
                    { payer_id: userId },
                    { payee_id: userId }
                ]
            },
            include: [
                {
                    model: Job,
                    as: 'job',
                    include: [
                        { model: User, as: 'client', attributes: ['id', 'username'] },
                        { model: User, as: 'developer', attributes: ['id', 'username'] }
                    ]
                },
                { model: User, as: 'payer', attributes: ['id', 'username'] },
                { model: User, as: 'payee', attributes: ['id', 'username'] }
            ],
            order: [['created_at', 'DESC']]
        });

        res.json({ payments });
    } catch (error) {
        console.error('Get payment history error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
