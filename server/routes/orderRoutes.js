import express from 'express';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { isDBReady } from '../config/db.js';

const router = express.Router();

// In-memory fallback storage for orders when MongoDB is not connected (starts empty)
let memoryOrders = [];

/**
 * @route   POST /api/orders
 * @desc    Create a new retail or wholesale order
 */
router.post('/', async (req, res) => {
  try {
    const {
      userId,
      customerName,
      phone,
      email,
      address,
      city,
      pincode,
      orderType,
      items,
      totalAmount,
      paymentMethod,
      paymentStatus,
      utrNumber,
      razorpayOrderId,
      razorpayPaymentId,
      deliveryDate,
      notes,
    } = req.body;

    if (!customerName || !phone || !address || !items || !items.length) {
      return res.status(400).json({
        success: false,
        message: 'Customer name, phone, address, and order items are required.',
      });
    }

    // Determine normalized payment method
    let normalizedMethod = 'COD';
    if (paymentMethod === 'UPI' || (paymentMethod && paymentMethod.includes('UPI'))) {
      normalizedMethod = 'UPI';
    } else if (paymentMethod === 'Razorpay' || (paymentMethod && paymentMethod.includes('Razorpay'))) {
      normalizedMethod = 'Razorpay';
    } else {
      normalizedMethod = 'COD';
    }

    // Determine initial payment status & validate UPI anti-fraud controls
    let initialPaymentStatus = 'COD';
    const cleanUtr = (utrNumber || '').trim();

    if (normalizedMethod === 'Razorpay') {
      initialPaymentStatus = paymentStatus || 'Paid';
    } else if (normalizedMethod === 'UPI') {
      initialPaymentStatus = 'Pending Verification';

      // 1. Strict 12-digit numeric UTR check
      if (!/^\d{12}$/.test(cleanUtr)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid or duplicate 12-digit UTR number. Please enter a valid transaction ID.',
        });
      }

      // 2. Anti-fraud Duplicate UTR check against active / non-cancelled orders
      if (isDBReady()) {
        const duplicateOrder = await Order.findOne({
          utrNumber: cleanUtr,
          status: { $ne: 'Cancelled' },
        });

        if (duplicateOrder) {
          return res.status(400).json({
            success: false,
            message: 'Invalid or duplicate 12-digit UTR number. Please enter a valid transaction ID.',
          });
        }
      } else {
        const duplicateOrder = memoryOrders.find(
          (o) => o.utrNumber === cleanUtr && o.status !== 'Cancelled'
        );

        if (duplicateOrder) {
          return res.status(400).json({
            success: false,
            message: 'Invalid or duplicate 12-digit UTR number. Please enter a valid transaction ID.',
          });
        }
      }
    }

    const orderData = {
      orderId: `SFR-${Math.floor(100000 + Math.random() * 900000)}`,
      userId: userId || null,
      customerName,
      phone,
      email: email || '',
      address,
      city: city || 'Jaipur',
      pincode: pincode || '',
      orderType: orderType || 'retail',
      items,
      totalAmount: Number(totalAmount || 0),
      paymentMethod: normalizedMethod,
      paymentStatus: initialPaymentStatus,
      utrNumber: (utrNumber || '').trim(),
      razorpayOrderId: (razorpayOrderId || '').trim(),
      razorpayPaymentId: (razorpayPaymentId || '').trim(),
      paymentVerifiedAt: initialPaymentStatus === 'Paid' ? new Date() : null,
      paymentVerifiedBy: initialPaymentStatus === 'Paid' ? 'Razorpay' : '',
      status: 'Pending',
      deliveryDate: deliveryDate || new Date(Date.now() + 86400000).toISOString().split('T')[0],
      notes: notes || '',
    };

    if (isDBReady()) {
      const order = await Order.create(orderData);

      // Decrement stock for ordered items
      for (const item of items) {
        if (item.product) {
          await Product.findByIdAndUpdate(item.product, {
            $inc: { stock: -(item.quantity || 1) },
          }).catch(() => {});
        }
      }

      return res.status(201).json({
        success: true,
        message: 'Order placed successfully! Scheduled for dawn harvest in Rajasthan.',
        data: order,
      });
    } else {
      const created = {
        ...orderData,
        _id: `mem_ord_${Date.now()}`,
        id: `mem_ord_${Date.now()}`,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      memoryOrders.unshift(created);
      return res.status(201).json({
        success: true,
        message: 'Order placed and saved in memory store!',
        data: created,
      });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   GET /api/orders
 * @desc    Get all orders (with status, type, and payment filtering)
 */
router.get('/', async (req, res) => {
  try {
    const { status, orderType, paymentStatus, paymentMethod, search } = req.query;

    if (isDBReady()) {
      let query = {};
      if (status && status !== 'All') {
        query.status = status;
      }
      if (orderType && orderType !== 'all') {
        query.orderType = orderType;
      }
      if (paymentStatus && paymentStatus !== 'All') {
        query.paymentStatus = paymentStatus;
      }
      if (paymentMethod && paymentMethod !== 'All') {
        query.paymentMethod = paymentMethod;
      }
      if (search) {
        query.$or = [
          { orderId: { $regex: search, $options: 'i' } },
          { customerName: { $regex: search, $options: 'i' } },
          { phone: { $regex: search, $options: 'i' } },
          { city: { $regex: search, $options: 'i' } },
          { utrNumber: { $regex: search, $options: 'i' } },
        ];
      }

      const orders = await Order.find(query).sort({ createdAt: -1 });
      return res.json({ success: true, count: orders.length, data: orders, source: 'mongodb' });
    } else {
      let filtered = [...memoryOrders];

      if (status && status !== 'All') {
        filtered = filtered.filter((o) => o.status === status);
      }
      if (orderType && orderType !== 'all') {
        filtered = filtered.filter((o) => o.orderType === orderType);
      }
      if (paymentStatus && paymentStatus !== 'All') {
        filtered = filtered.filter((o) => o.paymentStatus === paymentStatus);
      }
      if (paymentMethod && paymentMethod !== 'All') {
        filtered = filtered.filter((o) => o.paymentMethod === paymentMethod);
      }
      if (search) {
        const s = search.toLowerCase();
        filtered = filtered.filter(
          (o) =>
            o.orderId.toLowerCase().includes(s) ||
            o.customerName.toLowerCase().includes(s) ||
            o.phone.toLowerCase().includes(s) ||
            o.city.toLowerCase().includes(s) ||
            (o.utrNumber && o.utrNumber.toLowerCase().includes(s))
        );
      }

      return res.json({ success: true, count: filtered.length, data: filtered, source: 'memory_cache' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   GET /api/orders/track
 * @desc    Public Live Order Tracking for Guests and Registered Customers
 * @access  Public (orderId + phone match required for privacy)
 */
router.get('/track', async (req, res) => {
  try {
    const { orderId, phone } = req.query;

    if (!orderId || !phone) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both your Order ID (e.g. SFR-XXXXXX) and registered Phone Number.',
      });
    }

    const cleanOrderId = orderId.trim();
    const cleanPhone = phone.replace(/[^0-9]/g, '');

    if (isDBReady()) {
      // Find order by orderId
      const order = await Order.findOne({
        orderId: { $regex: new RegExp(`^${cleanOrderId}$`, 'i') },
      });

      if (!order) {
        return res.status(404).json({
          success: false,
          message: `No order found with reference ID "${orderId}". Please verify your order number.`,
        });
      }

      // Check if phone matches (comparing digits or last 10 digits)
      const orderPhoneClean = (order.phone || '').replace(/[^0-9]/g, '');
      const matchesPhone =
        orderPhoneClean === cleanPhone ||
        orderPhoneClean.slice(-10) === cleanPhone.slice(-10);

      if (!matchesPhone) {
        return res.status(401).json({
          success: false,
          message: `Phone number does not match order ${orderId}. Please enter the contact number used during checkout.`,
        });
      }

      return res.json({
        success: true,
        data: {
          id: order._id,
          orderId: order.orderId,
          customerName: order.customerName,
          phone: order.phone,
          address: order.address,
          city: order.city,
          pincode: order.pincode,
          orderType: order.orderType,
          items: order.items,
          totalAmount: order.totalAmount,
          status: order.status,
          paymentMethod: order.paymentMethod,
          paymentStatus: order.paymentStatus,
          utrNumber: order.utrNumber,
          deliveryDate: order.deliveryDate,
          createdAt: order.createdAt,
          notes: order.notes,
        },
      });
    } else {
      const order = memoryOrders.find(
        (o) => o.orderId.toLowerCase() === cleanOrderId.toLowerCase()
      );

      if (!order) {
        return res.status(404).json({
          success: false,
          message: `No order found with reference ID "${orderId}".`,
        });
      }

      const orderPhoneClean = (order.phone || '').replace(/[^0-9]/g, '');
      if (orderPhoneClean !== cleanPhone && orderPhoneClean.slice(-10) !== cleanPhone.slice(-10)) {
        return res.status(401).json({
          success: false,
          message: 'Phone number does not match this order.',
        });
      }

      return res.json({
        success: true,
        data: order,
      });
    }
  } catch (error) {
    console.error('Order tracking error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   GET /api/orders/:id
 * @desc    Get order by ID or orderId
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (isDBReady()) {
      const order = (await Order.findById(id).catch(() => null)) || (await Order.findOne({ orderId: id }));
      if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
      return res.json({ success: true, data: order });
    } else {
      const order = memoryOrders.find((o) => o._id === id || o.id === id || o.orderId === id);
      if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
      return res.json({ success: true, data: order });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   PATCH /api/orders/:id/status
 * @desc    Update order status ['Pending' | 'Accepted' | 'Dispatched' | 'Delivered']
 */
router.patch('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['Pending', 'Accepted', 'Dispatched', 'Delivered', 'Cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`,
      });
    }

    if (isDBReady()) {
      let order = await Order.findById(id).catch(() => null);
      if (!order) {
        order = await Order.findOne({ orderId: id });
      }

      if (!order) {
        return res.status(404).json({ success: false, message: 'Order not found.' });
      }

      order.status = status;
      await order.save();

      return res.json({
        success: true,
        message: `Order #${order.orderId} marked as ${status}!`,
        data: order,
      });
    } else {
      const order = memoryOrders.find((o) => o._id === id || o.id === id || o.orderId === id);
      if (!order) {
        return res.status(404).json({ success: false, message: 'Order not found in cache.' });
      }

      order.status = status;
      order.updatedAt = new Date();

      return res.json({
        success: true,
        message: `Order #${order.orderId} status changed to ${status}!`,
        data: order,
      });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   PATCH /api/orders/:id/payment-status
 * @desc    Update payment status ['Pending Verification' | 'Paid' | 'COD']
 */
router.patch('/:id/payment-status', async (req, res) => {
  try {
    const { id } = req.params;
    const { paymentStatus, verifiedBy } = req.body;

    const validStatuses = ['Pending Verification', 'Paid', 'COD', 'Rejected (Fake UTR)'];
    if (!validStatuses.includes(paymentStatus)) {
      return res.status(400).json({
        success: false,
        message: `Invalid payment status. Must be one of: ${validStatuses.join(', ')}`,
      });
    }

    if (isDBReady()) {
      let order = await Order.findById(id).catch(() => null);
      if (!order) {
        order = await Order.findOne({ orderId: id });
      }

      if (!order) {
        return res.status(404).json({ success: false, message: 'Order not found.' });
      }

      order.paymentStatus = paymentStatus;
      if (paymentStatus === 'Paid') {
        order.paymentVerifiedAt = new Date();
        order.paymentVerifiedBy = verifiedBy || 'Sisodiya Farm Admin';
      }
      await order.save();

      return res.json({
        success: true,
        message: `Payment status for Order #${order.orderId} updated to "${paymentStatus}"!`,
        data: order,
      });
    } else {
      const order = memoryOrders.find((o) => o._id === id || o.id === id || o.orderId === id);
      if (!order) {
        return res.status(404).json({ success: false, message: 'Order not found in cache.' });
      }

      order.paymentStatus = paymentStatus;
      if (paymentStatus === 'Paid') {
        order.paymentVerifiedAt = new Date();
        order.paymentVerifiedBy = verifiedBy || 'Sisodiya Farm Admin';
      }
      order.updatedAt = new Date();

      return res.json({
        success: true,
        message: `Payment for Order #${order.orderId} updated to "${paymentStatus}"!`,
        data: order,
      });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   PATCH /api/orders/:id/reject-payment
 * @desc    Reject a fake/unverified UPI payment, mark order Cancelled, and restore rose stock
 */
router.patch('/:id/reject-payment', async (req, res) => {
  try {
    const { id } = req.params;
    const { reason, rejectedBy } = req.body;

    if (isDBReady()) {
      let order = await Order.findById(id).catch(() => null);
      if (!order) {
        order = await Order.findOne({ orderId: id });
      }

      if (!order) {
        return res.status(404).json({ success: false, message: 'Order not found.' });
      }

      const wasCancelled = order.status === 'Cancelled';

      order.paymentStatus = 'Rejected (Fake UTR)';
      order.status = 'Cancelled';
      order.notes = order.notes
        ? `${order.notes} | Rejected Fake UTR: ${reason || 'Unverified in bank records'}`
        : `Rejected Fake UTR: ${reason || 'Unverified in bank records'}`;

      await order.save();

      // Restore ordered item quantities back to the product's stock
      if (!wasCancelled && order.items && order.items.length) {
        for (const item of order.items) {
          if (item.product) {
            await Product.findByIdAndUpdate(item.product, {
              $inc: { stock: item.quantity || 1 },
            }).catch(() => {});
          }
        }
      }

      return res.json({
        success: true,
        message: `Order #${order.orderId} rejected as Fake UTR. Status set to Cancelled and items restored to catalog stock.`,
        data: order,
      });
    } else {
      const order = memoryOrders.find((o) => o._id === id || o.id === id || o.orderId === id);
      if (!order) {
        return res.status(404).json({ success: false, message: 'Order not found in cache.' });
      }

      order.paymentStatus = 'Rejected (Fake UTR)';
      order.status = 'Cancelled';
      order.updatedAt = new Date();

      return res.json({
        success: true,
        message: `Order #${order.orderId} rejected as Fake UTR and cancelled.`,
        data: order,
      });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   DELETE /api/orders/:id
 * @desc    Delete order
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (isDBReady()) {
      await Order.findByIdAndDelete(id);
      return res.json({ success: true, message: 'Order deleted successfully.' });
    } else {
      memoryOrders = memoryOrders.filter((o) => o._id !== id && o.id !== id && o.orderId !== id);
      return res.json({ success: true, message: 'Order removed from cache.' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
