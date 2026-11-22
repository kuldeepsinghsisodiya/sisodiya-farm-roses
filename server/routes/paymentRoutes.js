import express from 'express';
import crypto from 'crypto';
import Razorpay from 'razorpay';
import Order from '../models/Order.js';
import { isDBReady } from '../config/db.js';

const router = express.Router();

// Helper to get initialized Razorpay instance if keys exist
const getRazorpayInstance = () => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret || keyId === 'rzp_test_placeholder') {
    return null;
  }

  return new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
  });
};

/**
 * @route   GET /api/payment/config
 * @desc    Get public Razorpay config (keyId & availability status)
 */
router.get('/config', (req, res) => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  const isConfigured = Boolean(keyId && keySecret && keyId !== 'rzp_test_placeholder');

  res.json({
    success: true,
    razorpayEnabled: isConfigured,
    keyId: isConfigured ? keyId : null,
    message: isConfigured
      ? 'Razorpay gateway active'
      : 'Razorpay keys not configured in server/.env (UPI Instant & COD active)',
  });
});

/**
 * @route   POST /api/payment/create-order
 * @desc    Create Razorpay Order
 */
router.post('/create-order', async (req, res) => {
  try {
    const { amount, currency = 'INR', receipt } = req.body;

    if (!amount || Number(amount) <= 0) {
      return res.status(400).json({
        success: false,
        message: 'A valid order amount is required.',
      });
    }

    const razorpay = getRazorpayInstance();
    if (!razorpay) {
      return res.status(503).json({
        success: false,
        razorpayEnabled: false,
        message: 'Razorpay is currently not configured on this server. Please use UPI Instant Pay or COD.',
      });
    }

    const options = {
      amount: Math.round(Number(amount) * 100), // amount in paise
      currency,
      receipt: receipt || `rcpt_${Date.now()}`,
      notes: {
        farm: 'Sisodiya Farm Roses',
        city: 'Dungarpur, Rajasthan',
      },
    };

    const order = await razorpay.orders.create(options);

    return res.json({
      success: true,
      order,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    console.error('Razorpay create-order error:', error);
    res.status(500).json({
      success: false,
      message: error.error?.description || error.message || 'Failed to initiate Razorpay order.',
    });
  }
});

/**
 * @route   POST /api/payment/verify
 * @desc    Verify Razorpay payment signature & update order paymentStatus
 */
router.post('/verify', async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      orderId, // Internal Sisodiya Farm order ID (e.g. SFR-123456 or Mongo ID)
    } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: 'Missing payment signature verification parameters.',
      });
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      return res.status(500).json({
        success: false,
        message: 'Razorpay secret key not found on server.',
      });
    }

    // Verify HMAC SHA-256 signature
    const body = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(body.toString())
      .digest('hex');

    const isSignatureValid = expectedSignature === razorpay_signature;

    if (!isSignatureValid) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payment signature. Verification failed.',
      });
    }

    // Update order in MongoDB if orderId provided
    if (orderId && isDBReady()) {
      let order = await Order.findById(orderId).catch(() => null);
      if (!order) {
        order = await Order.findOne({ orderId });
      }

      if (order) {
        order.paymentStatus = 'Paid';
        order.paymentMethod = 'Razorpay';
        order.razorpayOrderId = razorpay_order_id;
        order.razorpayPaymentId = razorpay_payment_id;
        order.paymentVerifiedAt = new Date();
        order.paymentVerifiedBy = 'Razorpay Webhook/Verification';
        await order.save();
      }
    }

    return res.json({
      success: true,
      message: 'Razorpay payment verified successfully!',
      paymentId: razorpay_payment_id,
      orderId: razorpay_order_id,
    });
  } catch (error) {
    console.error('Razorpay verification error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Internal error verifying payment.',
    });
  }
});

export default router;
