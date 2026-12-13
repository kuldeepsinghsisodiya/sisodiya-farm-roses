import express from 'express';
import Order from '../models/Order.js';
import Lead from '../models/Lead.js';
import { isDBReady } from '../config/db.js';
import { verifyAdmin } from './adminRoutes.js';

const router = express.Router();

// Protect all CRM routes with the existing admin authentication middleware
router.use(verifyAdmin);

// In-memory fallback for leads when MongoDB is unavailable
let memoryLeads = [];

const VALID_LEAD_STATUSES = [
  'New Inquiry',
  'Rate Quoted',
  'Advance Paid',
  'Delivered',
  'Lost',
];

const VALID_EVENT_TYPES = [
  'Wedding / Event',
  'Temple / Daily',
  'Florist Bulk',
  'Other',
];

/**
 * @route   GET /api/crm/customers
 * @desc    Aggregate unique customers from Order collection grouped by phone number
 * @access  Admin
 */
router.get('/customers', async (req, res) => {
  try {
    if (!isDBReady()) {
      return res.json({
        success: true,
        count: 0,
        data: [],
        source: 'offline_fallback',
      });
    }

    const customers = await Order.aggregate([
      {
        $match: {
          status: { $ne: 'Cancelled' },
          paymentStatus: { $ne: 'Rejected (Fake UTR)' },
          phone: { $exists: true, $nin: [null, ''] },
        },
      },
      {
        $addFields: {
          normalizedPhone: { $trim: { input: { $toString: '$phone' } } },
          sortDate: { $ifNull: ['$createdAt', '$updatedAt'] },
        },
      },
      {
        $match: {
          normalizedPhone: { $ne: '' },
        },
      },
      {
        $sort: { sortDate: -1, _id: -1 },
      },
      {
        $group: {
          _id: '$normalizedPhone',
          name: { $first: { $ifNull: ['$customerName', 'Valued Buyer'] } },
          address: { $first: { $ifNull: ['$address', ''] } },
          city: { $first: { $ifNull: ['$city', ''] } },
          totalOrders: { $sum: 1 },
          totalSpent: { $sum: { $ifNull: ['$totalAmount', 0] } },
          lastOrderDate: { $max: '$sortDate' },
        },
      },
      {
        $project: {
          _id: 0,
          phone: '$_id',
          name: 1,
          address: {
            $cond: [
              {
                $and: [
                  { $ne: ['$address', ''] },
                  { $ne: ['$city', ''] },
                ],
              },
              { $concat: ['$address', ', ', '$city'] },
              {
                $cond: [
                  { $ne: ['$address', ''] },
                  '$address',
                  '$city',
                ],
              },
            ],
          },
          totalOrders: 1,
          totalSpent: 1,
          lastOrderDate: 1,
        },
      },
      {
        $sort: { totalSpent: -1, lastOrderDate: -1 },
      },
    ]);

    return res.json({
      success: true,
      count: customers.length,
      data: customers,
      source: 'mongodb',
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   GET /api/crm/leads
 * @desc    Get all bulk/event leads sorted newest first
 * @access  Admin
 */
router.get('/leads', async (req, res) => {
  try {
    const { status, search } = req.query;

    if (isDBReady()) {
      const query = {};
      if (status && status !== 'All') {
        query.status = status;
      }
      if (search) {
        query.$or = [
          { customerName: { $regex: search, $options: 'i' } },
          { phone: { $regex: search, $options: 'i' } },
          { location: { $regex: search, $options: 'i' } },
          { notes: { $regex: search, $options: 'i' } },
        ];
      }

      const leads = await Lead.find(query).sort({ createdAt: -1 });
      return res.json({
        success: true,
        count: leads.length,
        data: leads,
        source: 'mongodb',
      });
    }

    let filtered = [...memoryLeads];
    if (status && status !== 'All') {
      filtered = filtered.filter((l) => l.status === status);
    }
    if (search) {
      const s = search.toLowerCase();
      filtered = filtered.filter(
        (l) =>
          l.customerName?.toLowerCase().includes(s) ||
          l.phone?.toLowerCase().includes(s) ||
          l.location?.toLowerCase().includes(s)
      );
    }
    return res.json({
      success: true,
      count: filtered.length,
      data: filtered,
      source: 'memory_cache',
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   POST /api/crm/leads
 * @desc    Create a new bulk/event inquiry lead
 * @access  Admin
 */
router.post('/leads', async (req, res) => {
  try {
    const {
      customerName,
      phone,
      location,
      eventType,
      estimatedQty,
      eventDate,
      quotedAmount,
      status,
      notes,
    } = req.body;

    if (!customerName || !String(customerName).trim() || !phone || !String(phone).trim()) {
      return res.status(400).json({
        success: false,
        message: 'Customer name and phone number are required.',
      });
    }

    const normalizedStatus = VALID_LEAD_STATUSES.includes(status) ? status : 'New Inquiry';
    const normalizedEventType = VALID_EVENT_TYPES.includes(eventType)
      ? eventType
      : 'Wedding / Event';

    const leadPayload = {
      customerName: String(customerName).trim(),
      phone: String(phone).trim(),
      location: location && String(location).trim() ? String(location).trim() : 'Dungarpur',
      eventType: normalizedEventType,
      estimatedQty: estimatedQty !== undefined && estimatedQty !== null ? String(estimatedQty).trim() : '',
      eventDate: eventDate ? String(eventDate).trim() : '',
      quotedAmount: Number(quotedAmount) > 0 ? Number(quotedAmount) : 0,
      status: normalizedStatus,
      notes: notes ? String(notes).trim() : '',
    };

    if (isDBReady()) {
      const lead = await Lead.create(leadPayload);
      return res.status(201).json({
        success: true,
        message: 'Bulk inquiry lead saved!',
        data: lead,
      });
    }

    const created = {
      ...leadPayload,
      _id: `mem_lead_${Date.now()}`,
      id: `mem_lead_${Date.now()}`,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    memoryLeads.unshift(created);
    return res.status(201).json({
      success: true,
      message: 'Bulk inquiry lead saved in memory cache!',
      data: created,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   PATCH /api/crm/leads/:id
 * @desc    Update lead status, quote, or details
 * @access  Admin
 */
router.patch('/leads/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = { ...req.body };

    if (updates.status !== undefined && !VALID_LEAD_STATUSES.includes(updates.status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${VALID_LEAD_STATUSES.join(', ')}`,
      });
    }

    if (updates.eventType !== undefined && !VALID_EVENT_TYPES.includes(updates.eventType)) {
      return res.status(400).json({
        success: false,
        message: `Invalid event type. Must be one of: ${VALID_EVENT_TYPES.join(', ')}`,
      });
    }

    if (updates.quotedAmount !== undefined) {
      updates.quotedAmount = Math.max(0, Number(updates.quotedAmount) || 0);
    }

    if (isDBReady()) {
      const lead = await Lead.findByIdAndUpdate(id, updates, {
        new: true,
        runValidators: true,
      });

      if (!lead) {
        return res.status(404).json({ success: false, message: 'Lead not found.' });
      }

      return res.json({
        success: true,
        message: 'Lead updated successfully!',
        data: lead,
      });
    }

    const idx = memoryLeads.findIndex((l) => l._id === id || l.id === id);
    if (idx === -1) {
      return res.status(404).json({ success: false, message: 'Lead not found.' });
    }

    memoryLeads[idx] = { ...memoryLeads[idx], ...updates, updatedAt: new Date() };
    return res.json({
      success: true,
      message: 'Lead updated in memory cache!',
      data: memoryLeads[idx],
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   DELETE /api/crm/leads/:id
 * @desc    Delete a bulk/event lead
 * @access  Admin
 */
router.delete('/leads/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (isDBReady()) {
      const deleted = await Lead.findByIdAndDelete(id);
      if (!deleted) {
        return res.status(404).json({ success: false, message: 'Lead not found.' });
      }
      return res.json({
        success: true,
        message: 'Lead deleted successfully.',
      });
    }

    const initialLength = memoryLeads.length;
    memoryLeads = memoryLeads.filter((l) => l._id !== id && l.id !== id);
    if (memoryLeads.length === initialLength) {
      return res.status(404).json({ success: false, message: 'Lead not found.' });
    }
    return res.json({
      success: true,
      message: 'Lead deleted from memory cache.',
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
