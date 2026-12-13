import React, { useState, useEffect } from 'react';
import { 
  Lock, 
  KeyRound, 
  LogOut, 
  Flower2, 
  Package, 
  TrendingUp, 
  Clock, 
  CheckCircle2, 
  Truck, 
  AlertCircle, 
  Edit3, 
  Save, 
  Plus, 
  RefreshCw, 
  Search, 
  Phone, 
  MapPin, 
  Calendar,
  MessageCircle,
  ShieldCheck,
  IndianRupee,
  ChevronRight,
  Database,
  Trash2,
  Copy,
  Smartphone,
  CreditCard,
  XCircle,
  AlertOctagon,
  Camera,
  UploadCloud,
  Image as ImageIcon,
  Users,
  UserCheck,
  Briefcase,
  Sparkles,
  FileText
} from 'lucide-react';
import { 
  adminLogin, 
  fetchAdminStats, 
  fetchAdminOrders, 
  updateOrderStatus, 
  updateOrderPaymentStatus,
  rejectFakePayment,
  fetchProducts, 
  updateProduct,
  updateStockQuick,
  addProduct,
  deleteProduct,
  fetchCrmCustomers,
  fetchCrmLeads,
  createCrmLead,
  updateCrmLead,
  deleteCrmLead
} from '../services/api';
import { Badge } from '../components/common/Badge';

const LEAD_EVENT_TYPES = ['Wedding / Event', 'Temple / Daily', 'Florist Bulk', 'Other'];

const LEAD_STATUS_OPTIONS = [
  'New Inquiry',
  'Rate Quoted',
  'Advance Paid',
  'Delivered',
  'Lost',
];

const LEAD_STATUS_STYLES = {
  'New Inquiry': 'bg-amber-50 text-amber-900 border-amber-300',
  'Rate Quoted': 'bg-blue-50 text-blue-900 border-blue-300',
  'Advance Paid': 'bg-emerald-50 text-emerald-900 border-emerald-300',
  'Delivered': 'bg-[#132820] text-[#eed37c] border-[#254b3c]',
  'Lost': 'bg-rose-50 text-rose-800 border-rose-300',
};

/**
 * Format Indian phone number into clean wa.me/91<10digits> URL with pre-filled message
 */
const buildIndiaWhatsAppUrl = (phone, message) => {
  const digits = String(phone || '').replace(/\D/g, '');
  let waNumber = '';
  if (digits.length === 10) {
    waNumber = `91${digits}`;
  } else if (digits.length === 11 && digits.startsWith('0')) {
    waNumber = `91${digits.slice(1)}`;
  } else if (digits.length >= 12 && digits.startsWith('91')) {
    waNumber = digits.slice(0, 12);
  } else if (digits.length > 10) {
    waNumber = `91${digits.slice(-10)}`;
  } else {
    waNumber = digits;
  }
  return `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;
};

/**
 * Calculate human-readable days since last order
 */
const getDaysSinceOrderInfo = (dateInput) => {
  if (!dateInput) return { days: null, label: 'N/A', formattedDate: 'N/A' };
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return { days: null, label: 'N/A', formattedDate: 'N/A' };

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfOrder = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.max(0, Math.round((startOfToday - startOfOrder) / (1000 * 60 * 60 * 24)));

  let label = `${diffDays} days ago`;
  if (diffDays === 0) label = 'Today';
  else if (diffDays === 1) label = '1 day ago';

  const formattedDate = date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return { days: diffDays, label, formattedDate };
};

/**
 * Client-side image compressor using HTML5 Canvas
 * Resizes to max 900px width and compresses to ~100-150KB JPEG base64
 */
const compressImageFile = (file) => {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      return reject(new Error('Please select a valid image file.'));
    }

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        const maxWidth = 900;
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        // JPEG compression 0.78
        const compressedBase64 = canvas.toDataURL('image/jpeg', 0.78);
        const approxBytes = Math.round((compressedBase64.length * 3) / 4);
        const approxKB = Math.round(approxBytes / 1024);

        resolve({
          dataUrl: compressedBase64,
          sizeKB: approxKB,
          width,
          height,
        });
      };
      img.onerror = () => reject(new Error('Failed to load image for processing.'));
    };
    reader.onerror = () => reject(new Error('Failed to read file from storage.'));
  });
};

export const AdminDashboard = () => {
  const [token, setToken] = useState(() => localStorage.getItem('sfr_admin_token') || '');
  const [pinInput, setPinInput] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Dashboard Data
  const [activeTab, setActiveTab] = useState('orders'); // 'orders' | 'inventory' | 'new-product' | 'crm-customers' | 'crm-leads'
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [crmCustomers, setCrmCustomers] = useState([]);
  const [crmCustomerSearch, setCrmCustomerSearch] = useState('');
  const [crmError, setCrmError] = useState('');
  const [crmLeads, setCrmLeads] = useState([]);
  const [leadStatusFilter, setLeadStatusFilter] = useState('All');
  const [leadSearchQuery, setLeadSearchQuery] = useState('');
  const [showNewLeadForm, setShowNewLeadForm] = useState(true);
  const [isSubmittingLead, setIsSubmittingLead] = useState(false);
  const [newLead, setNewLead] = useState({
    customerName: '',
    phone: '',
    location: 'Dungarpur',
    eventType: 'Wedding / Event',
    estimatedQty: '',
    eventDate: '',
    quotedAmount: '',
    status: 'New Inquiry',
    notes: '',
  });
  const [orderStatusFilter, setOrderStatusFilter] = useState('All');
  const [orderTypeFilter, setOrderTypeFilter] = useState('all');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('All'); // 'All' | 'Pending Verification' | 'Paid' | 'COD'
  const [searchOrderQuery, setSearchOrderQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [notification, setNotification] = useState(null);

  // Inline editing state for product
  const [editingProductId, setEditingProductId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editWholesalePrice, setEditWholesalePrice] = useState('');
  const [editStock, setEditStock] = useState('');
  const [editUnit, setEditUnit] = useState('stems');
  const [editImage, setEditImage] = useState('');
  const [editImageSizeKB, setEditImageSizeKB] = useState(null);
  const [isCompressingEditImage, setIsCompressingEditImage] = useState(false);

  // New product form state
  const [imageUploadMode, setImageUploadMode] = useState('file'); // 'file' | 'url'
  const [isCompressingImage, setIsCompressingImage] = useState(false);
  const [newProductImageSize, setNewProductImageSize] = useState(null);
  const [newProduct, setNewProduct] = useState({
    name: '',
    category: 'bouquets',
    price: '',
    wholesalePrice: '',
    minWholesaleQty: 100,
    stock: 200,
    unit: 'per bunch',
    stemsCount: 20,
    image: '',
    description: '',
    tagline: '',
  });

  const showNotify = (msg, type = 'success') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3500);
  };

  // Check login on mount
  useEffect(() => {
    if (token) {
      loadDashboardData();
    }
  }, [token]);

  const loadDashboardData = async () => {
    setRefreshing(true);
    setCrmError('');
    try {
      const results = await Promise.allSettled([
        fetchAdminStats(token),
        fetchAdminOrders(token),
        fetchProducts(),
        fetchCrmCustomers(token),
        fetchCrmLeads(token),
      ]);

      const [statsRes, ordersRes, productsRes, customersRes, leadsRes] = results;

      // If any protected endpoint rejects with 401 (expired/invalid JWT), force clean PIN re-login
      const authFailure = [statsRes, customersRes, leadsRes].find(
        (r) => r.status === 'rejected' && r.reason?.status === 401
      );
      if (authFailure) {
        localStorage.removeItem('sfr_admin_token');
        setToken('');
        setLoginError('Admin session expired. Please enter your PIN to continue.');
        return;
      }

      if (statsRes.status === 'fulfilled' && statsRes.value) setStats(statsRes.value);
      if (ordersRes.status === 'fulfilled' && ordersRes.value) setOrders(ordersRes.value);
      if (productsRes.status === 'fulfilled' && productsRes.value) setProducts(productsRes.value);

      if (customersRes.status === 'fulfilled') {
        setCrmCustomers(customersRes.value || []);
      } else {
        setCrmError(customersRes.reason?.message || 'Unable to load CRM customers.');
      }

      if (leadsRes.status === 'fulfilled') {
        setCrmLeads(leadsRes.value || []);
      }
    } catch (e) {
      console.error('Error loading admin data:', e);
    } finally {
      setRefreshing(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setIsLoading(true);

    try {
      const res = await adminLogin(pinInput);
      if (res.token) {
        setToken(res.token);
        localStorage.setItem('sfr_admin_token', res.token);
        setPinInput('');
        showNotify('Authenticated! Welcome Sisodiya Farm Owner.');
      }
    } catch (err) {
      setLoginError(err.message || 'Incorrect PIN code. Please enter the valid farm manager PIN.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    setToken('');
    localStorage.removeItem('sfr_admin_token');
    showNotify('Logged out from Farm Admin.');
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await updateOrderStatus(orderId, newStatus, token);
      showNotify(`Order marked as ${newStatus}!`);
      // Update local state
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId || o.id === orderId ? { ...o, status: newStatus } : o))
      );
      loadDashboardData();
    } catch (err) {
      showNotify(err.message || 'Failed to update order', 'error');
    }
  };

  const handleVerifyPayment = async (orderId) => {
    try {
      await updateOrderPaymentStatus(orderId, 'Paid', token);
      showNotify('Payment verified! Order marked as Paid.');
      setOrders((prev) =>
        prev.map((o) =>
          o._id === orderId || o.id === orderId
            ? { ...o, paymentStatus: 'Paid', paymentVerifiedAt: new Date() }
            : o
        )
      );
      loadDashboardData();
    } catch (err) {
      showNotify(err.message || 'Failed to verify payment', 'error');
    }
  };

  const handleRejectPayment = async (orderId, orderDisplayId) => {
    const confirmed = window.confirm(
      `Reject fake/unverified UPI payment for Order #${orderDisplayId || orderId}?\n\n` +
      `• Order status will be marked as CANCELLED\n` +
      `• Payment will be marked as REJECTED (FAKE UTR)\n` +
      `• Reserved rose stems will be restored to catalog stock\n` +
      `• Amount will be excluded from Recorded Revenue.`
    );
    if (!confirmed) return;

    try {
      await rejectFakePayment(orderId, token);
      showNotify(`Order #${orderDisplayId} rejected as Fake UTR. Stock restored.`);
      setOrders((prev) =>
        prev.map((o) =>
          o._id === orderId || o.id === orderId
            ? { ...o, paymentStatus: 'Rejected (Fake UTR)', status: 'Cancelled' }
            : o
        )
      );
      loadDashboardData();
    } catch (err) {
      showNotify(err.message || 'Failed to reject fake payment', 'error');
    }
  };

  const handlePhotoSelect = async (e, target = 'new') => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    if (target === 'new') {
      setIsCompressingImage(true);
      try {
        const result = await compressImageFile(file);
        setNewProduct((prev) => ({ ...prev, image: result.dataUrl }));
        setNewProductImageSize(result.sizeKB);
        showNotify(`Photo ready for catalog (~${result.sizeKB} KB)`);
      } catch (err) {
        showNotify(err.message || 'Image processing failed', 'error');
      } finally {
        setIsCompressingImage(false);
      }
    } else {
      setIsCompressingEditImage(true);
      try {
        const result = await compressImageFile(file);
        setEditImage(result.dataUrl);
        setEditImageSizeKB(result.sizeKB);
        showNotify(`Photo updated (~${result.sizeKB} KB)`);
      } catch (err) {
        showNotify(err.message || 'Image processing failed', 'error');
      } finally {
        setIsCompressingEditImage(false);
      }
    }
  };

  const handleSaveProductEdit = async (productId) => {
    try {
      await updateProduct(
        productId,
        {
          name: editName,
          price: Number(editPrice),
          wholesalePrice: Number(editWholesalePrice),
          stock: Number(editStock),
          unit: editUnit,
          image: editImage,
        },
        token
      );
      showNotify('Rose details & photo updated successfully!');
      setEditingProductId(null);
      loadDashboardData();
    } catch (err) {
      showNotify(err.message || 'Update failed', 'error');
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm('Are you sure you want to delete this rose product from the live catalog?')) return;
    try {
      await deleteProduct(productId, token);
      showNotify('Product removed from catalog.');
      loadDashboardData();
    } catch (err) {
      showNotify(err.message || 'Delete failed', 'error');
    }
  };

  const handleQuickStock = async (productId, delta) => {
    try {
      const current = products.find((p) => p._id === productId || p.id === productId);
      if (!current) return;
      const newStock = Math.max(0, current.stock + delta);
      await updateStockQuick(productId, newStock, token);
      setProducts((prev) =>
        prev.map((p) => (p._id === productId || p.id === productId ? { ...p, stock: newStock } : p))
      );
      showNotify(`Updated stock to ${newStock} stems`);
    } catch (err) {
      showNotify('Stock update failed', 'error');
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    if (!newProduct.name || !newProduct.price || !newProduct.description) {
      showNotify('Please fill in name, price, and description', 'error');
      return;
    }
    if (!newProduct.image) {
      showNotify('Please upload a product photo from your phone or enter an image URL', 'error');
      return;
    }
    try {
      await addProduct(newProduct, token);
      showNotify('New harvest variety added to catalog!');
      setActiveTab('inventory');
      loadDashboardData();
      setNewProduct({
        name: '',
        category: 'bouquets',
        price: '',
        wholesalePrice: '',
        minWholesaleQty: 100,
        stock: 200,
        unit: 'per bunch',
        stemsCount: 20,
        image: '',
        description: '',
        tagline: '',
      });
      setNewProductImageSize(null);
    } catch (err) {
      showNotify(err.message || 'Failed to add product', 'error');
    }
  };

  // CRM Lead Handlers
  const handleCreateLead = async (e) => {
    e.preventDefault();
    if (!newLead.customerName.trim() || !newLead.phone.trim()) {
      showNotify('Please enter customer name and phone number', 'error');
      return;
    }

    setIsSubmittingLead(true);
    try {
      const created = await createCrmLead(newLead, token);
      setCrmLeads((prev) => [created, ...prev]);
      setNewLead({
        customerName: '',
        phone: '',
        location: 'Dungarpur',
        eventType: 'Wedding / Event',
        estimatedQty: '',
        eventDate: '',
        quotedAmount: '',
        status: 'New Inquiry',
        notes: '',
      });
      showNotify(`Inquiry for ${created.customerName} added to Bulk Leads!`);
    } catch (err) {
      showNotify(err.message || 'Failed to save inquiry lead', 'error');
    } finally {
      setIsSubmittingLead(false);
    }
  };

  const handleLeadStatusChange = async (leadId, newStatus) => {
    try {
      const updated = await updateCrmLead(leadId, { status: newStatus }, token);
      setCrmLeads((prev) =>
        prev.map((l) => (l._id === leadId || l.id === leadId ? updated : l))
      );
      showNotify(`Lead status updated to "${newStatus}"`);
    } catch (err) {
      showNotify(err.message || 'Failed to update lead status', 'error');
    }
  };

  const handleDeleteLead = async (leadId, customerName) => {
    if (!window.confirm(`Remove bulk inquiry for ${customerName || 'this lead'}?`)) return;
    try {
      await deleteCrmLead(leadId, token);
      setCrmLeads((prev) => prev.filter((l) => l._id !== leadId && l.id !== leadId));
      showNotify('Lead removed from Bulk Leads.');
    } catch (err) {
      showNotify(err.message || 'Failed to delete lead', 'error');
    }
  };

  // Filtered CRM Customers
  const filteredCrmCustomers = crmCustomers.filter((c) => {
    if (!crmCustomerSearch.trim()) return true;
    const q = crmCustomerSearch.toLowerCase().trim();
    return (
      c.name?.toLowerCase().includes(q) ||
      c.phone?.toLowerCase().includes(q) ||
      c.address?.toLowerCase().includes(q)
    );
  });

  const repeatBuyersCount = crmCustomers.filter((c) => (c.totalOrders || 0) >= 2).length;

  // Filtered CRM Bulk Leads
  const filteredCrmLeads = crmLeads.filter((l) => {
    const matchesStatus = leadStatusFilter === 'All' || l.status === leadStatusFilter;
    const q = leadSearchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      l.customerName?.toLowerCase().includes(q) ||
      l.phone?.toLowerCase().includes(q) ||
      l.location?.toLowerCase().includes(q) ||
      l.eventType?.toLowerCase().includes(q) ||
      l.notes?.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  // Filtered orders list
  const filteredOrders = orders.filter((o) => {
    const matchesStatus = orderStatusFilter === 'All' || o.status === orderStatusFilter;
    const matchesType = orderTypeFilter === 'all' || o.orderType === orderTypeFilter;
    const matchesPayment =
      paymentStatusFilter === 'All' || o.paymentStatus === paymentStatusFilter;
    const matchesSearch =
      !searchOrderQuery ||
      o.customerName?.toLowerCase().includes(searchOrderQuery.toLowerCase()) ||
      o.phone?.includes(searchOrderQuery) ||
      o.city?.toLowerCase().includes(searchOrderQuery.toLowerCase()) ||
      o.orderId?.toLowerCase().includes(searchOrderQuery.toLowerCase()) ||
      (o.utrNumber && o.utrNumber.toLowerCase().includes(searchOrderQuery.toLowerCase()));
    return matchesStatus && matchesType && matchesPayment && matchesSearch;
  });

  // -------------------------------------------------------------
  // 1. PIN LOGIN SCREEN (If not logged in)
  // -------------------------------------------------------------
  if (!token) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white rounded-3xl p-8 border border-[#decab1] shadow-2xl space-y-6 text-center">
          
          <div className="w-16 h-16 rounded-full bg-[#132820] text-[#c59231] flex items-center justify-center mx-auto border border-[#c59231]/40 shadow-inner">
            <Lock className="w-8 h-8" />
          </div>

          <div>
            <Badge variant="rose">Owner & Manager Desk</Badge>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#132820] mt-1">
              Sisodiya Farm Portal
            </h1>
            <p className="text-xs text-[#7f634b] mt-1">
              Enter Farm PIN to manage daily rose stock, harvest pricing, and event orders.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <input
                type="password"
                maxLength="6"
                autoFocus
                placeholder="Enter 4-Digit Admin PIN"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                className="w-full text-center tracking-[0.5em] text-2xl font-mono py-3 bg-[#faf7f0] border-2 border-[#decab1] rounded-2xl focus:outline-none focus:border-[#83142e] text-[#132820]"
              />
              <span className="text-[11px] text-[#7f634b] mt-1.5 block">
                Enter your authorized farm administrator PIN to continue
              </span>
            </div>

            {loginError && (
              <div className="p-2.5 rounded-xl bg-red-50 text-red-700 text-xs font-medium border border-red-200 flex items-center justify-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading || !pinInput}
              className="w-full bg-[#83142e] hover:bg-[#9f1239] disabled:opacity-50 text-white py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider transition shadow-lg shadow-rose-950/20"
            >
              {isLoading ? 'Verifying PIN...' : 'Access Farm Dashboard'}
            </button>
          </form>

          <div className="pt-4 border-t border-[#f4eee1] text-[11px] text-[#9b7b5b] flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
            <span>Encrypted Node.js + MongoDB Farm System</span>
          </div>

        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // 2. LOGGED-IN ADMIN DASHBOARD
  // -------------------------------------------------------------
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Toast Notification */}
      {notification && (
        <div className="fixed top-6 right-6 z-50 animate-fade-in">
          <div
            className={`px-4 py-3 rounded-xl shadow-xl border text-xs font-semibold flex items-center gap-2 ${
              notification.type === 'error'
                ? 'bg-red-800 text-white border-red-600'
                : 'bg-[#132820] text-[#eed37c] border-[#c59231]'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{notification.msg}</span>
          </div>
        </div>
      )}

      {/* Top Header Banner */}
      <div className="bg-[#132820] text-white p-4 sm:p-6 md:p-8 rounded-2xl sm:rounded-3xl border border-[#c59231]/30 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="gold">Farm Manager Portal</Badge>
            <span className="text-[11px] text-[#c5dcd0] flex items-center gap-1">
              <Database className="w-3 h-3 text-emerald-400" />
              {stats?.dbStatus || 'Connected'}
            </span>
          </div>
          <h1 className="font-serif text-xl sm:text-2xl md:text-3xl font-bold text-[#faf7f0]">
            Sisodiya Farm Roses — Operations Desk
          </h1>
          <p className="text-xs text-[#c5dcd0]">
            Rajasthan, India • Capacity: <strong>500 – 1,000 Roses/Day</strong> • Dawn Plucking 5:00 AM
          </p>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
          <button
            onClick={loadDashboardData}
            disabled={refreshing}
            className="flex-1 sm:flex-initial min-h-[44px] px-3.5 py-2.5 bg-[#1b382d] hover:bg-[#254b3c] rounded-xl text-xs font-semibold text-[#eed37c] transition flex items-center justify-center gap-1.5 border border-[#2c5445]"
            title="Refresh Farm Data"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          <button
            onClick={handleLogout}
            className="flex-1 sm:flex-initial min-h-[44px] px-4 py-2.5 bg-[#83142e] hover:bg-[#9f1239] rounded-xl text-xs font-semibold uppercase tracking-wider text-white transition flex items-center justify-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Exit Desk</span>
          </button>
        </div>
      </div>

      {/* Live KPI Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        
        {/* Metric 1: Daily Rose Inventory */}
        <div className="bg-white p-3.5 sm:p-5 rounded-xl sm:rounded-2xl border border-[#decab1] shadow-sm space-y-1">
          <div className="flex justify-between items-center text-[#83142e]">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#7f634b]">
              Today's Rose Stock
            </span>
            <Flower2 className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <p className="font-serif text-xl sm:text-2xl md:text-3xl font-bold text-[#132820]">
            {stats?.totalRoseStock || products.reduce((acc, p) => acc + (p.stock || 0), 0)} Stems
          </p>
          <span className="text-[10px] text-emerald-800 font-semibold block leading-tight">
            Target: 500–1000 Stems
          </span>
        </div>

        {/* Metric 2: Pending Orders */}
        <div className="bg-white p-3.5 sm:p-5 rounded-xl sm:rounded-2xl border border-[#decab1] shadow-sm space-y-1">
          <div className="flex justify-between items-center text-amber-600">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#7f634b]">
              Pending Dawn Cuts
            </span>
            <Clock className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <p className="font-serif text-xl sm:text-2xl md:text-3xl font-bold text-[#132820]">
            {stats?.pendingOrders || orders.filter((o) => o.status === 'Pending').length}
          </p>
          <span className="text-[10px] text-amber-800 font-semibold block leading-tight">
            Requires farm confirmation
          </span>
        </div>

        {/* Metric 3: Active Orders Total */}
        <div className="bg-white p-3.5 sm:p-5 rounded-xl sm:rounded-2xl border border-[#decab1] shadow-sm space-y-1">
          <div className="flex justify-between items-center text-[#254b3c]">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#7f634b]">
              Total Bookings
            </span>
            <Package className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <p className="font-serif text-xl sm:text-2xl md:text-3xl font-bold text-[#132820]">
            {orders.length}
          </p>
          <span className="text-[10px] text-[#7f634b] block leading-tight">
            {orders.filter((o) => o.orderType === 'wholesale').length} Wholesale • {orders.filter((o) => o.orderType === 'retail').length} Retail
          </span>
        </div>

        {/* Metric 4: Total Revenue */}
        <div className="bg-white p-3.5 sm:p-5 rounded-xl sm:rounded-2xl border border-[#decab1] shadow-sm space-y-1">
          <div className="flex justify-between items-center text-[#c59231]">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#7f634b]">
              Recorded Revenue
            </span>
            <IndianRupee className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <p className="font-serif text-xl sm:text-2xl md:text-3xl font-bold text-[#83142e] truncate">
            ₹{(stats?.totalRevenue ?? orders.filter((o) => o.status !== 'Cancelled' && o.paymentStatus !== 'Rejected (Fake UTR)').reduce((acc, o) => acc + (o.totalAmount || 0), 0)).toLocaleString('en-IN')}
          </p>
          <span className="text-[10px] text-emerald-800 font-semibold block leading-tight">
            Direct Grower Billings
          </span>
        </div>

      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-[#decab1] gap-1.5 sm:gap-2 overflow-x-auto pb-1 scroll-smooth">
        <button
          onClick={() => setActiveTab('orders')}
          className={`px-3.5 sm:px-5 py-2.5 sm:py-3 rounded-t-xl text-xs sm:text-sm font-bold min-h-[44px] tracking-wide transition-all shrink-0 flex items-center gap-1.5 sm:gap-2 ${
            activeTab === 'orders'
              ? 'bg-white text-[#83142e] border-t-2 border-x border-[#decab1] shadow-sm'
              : 'text-[#68513e] hover:text-[#132820]'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>Orders ({orders.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('inventory')}
          className={`px-3.5 sm:px-5 py-2.5 sm:py-3 rounded-t-xl text-xs sm:text-sm font-bold min-h-[44px] tracking-wide transition-all shrink-0 flex items-center gap-1.5 sm:gap-2 ${
            activeTab === 'inventory'
              ? 'bg-white text-[#83142e] border-t-2 border-x border-[#decab1] shadow-sm'
              : 'text-[#68513e] hover:text-[#132820]'
          }`}
        >
          <Flower2 className="w-4 h-4" />
          <span>Rose Stock & Prices ({products.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('new-product')}
          className={`px-3.5 sm:px-5 py-2.5 sm:py-3 rounded-t-xl text-xs sm:text-sm font-bold min-h-[44px] tracking-wide transition-all shrink-0 flex items-center gap-1.5 sm:gap-2 ${
            activeTab === 'new-product'
              ? 'bg-white text-[#83142e] border-t-2 border-x border-[#decab1] shadow-sm'
              : 'text-[#68513e] hover:text-[#132820]'
          }`}
        >
          <Plus className="w-4 h-4" />
          <span>+ Add Harvest Variety</span>
        </button>

        <button
          onClick={() => setActiveTab('crm-customers')}
          className={`px-3.5 sm:px-5 py-2.5 sm:py-3 rounded-t-xl text-xs sm:text-sm font-bold min-h-[44px] tracking-wide transition-all shrink-0 flex items-center gap-1.5 sm:gap-2 ${
            activeTab === 'crm-customers'
              ? 'bg-white text-[#83142e] border-t-2 border-x border-[#decab1] shadow-sm'
              : 'text-[#68513e] hover:text-[#132820]'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Customers (CRM) ({crmCustomers.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('crm-leads')}
          className={`px-3.5 sm:px-5 py-2.5 sm:py-3 rounded-t-xl text-xs sm:text-sm font-bold min-h-[44px] tracking-wide transition-all shrink-0 flex items-center gap-1.5 sm:gap-2 ${
            activeTab === 'crm-leads'
              ? 'bg-white text-[#83142e] border-t-2 border-x border-[#decab1] shadow-sm'
              : 'text-[#68513e] hover:text-[#132820]'
          }`}
        >
          <Briefcase className="w-4 h-4" />
          <span>Bulk Leads ({crmLeads.length})</span>
        </button>
      </div>

      {/* -------------------------------------------------------- */}
      {/* TAB 1: ORDERS MANAGEMENT */}
      {/* -------------------------------------------------------- */}
      {activeTab === 'orders' && (
        <div className="space-y-6">
          
          {/* Order Filters */}
          <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-[#decab1] shadow-sm space-y-3">
            <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between border-b border-[#f4eee1] pb-3">
              <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
                <span className="text-[11px] font-bold uppercase text-[#7f634b] mr-1">Status:</span>
                {['All', 'Pending', 'Accepted', 'Dispatched', 'Delivered', 'Cancelled'].map((st) => (
                  <button
                    key={st}
                    onClick={() => setOrderStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold min-h-[36px] transition flex items-center justify-center ${
                      orderStatusFilter === st
                        ? 'bg-[#132820] text-[#eed37c]'
                        : 'bg-[#faf7f0] text-[#68513e] hover:bg-[#f4eee1]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <select
                  value={orderTypeFilter}
                  onChange={(e) => setOrderTypeFilter(e.target.value)}
                  className="bg-[#faf7f0] border border-[#decab1] rounded-lg px-2.5 py-1.5 text-xs text-[#132820] min-h-[36px]"
                >
                  <option value="all">All Types</option>
                  <option value="retail">Retail Bouquets</option>
                  <option value="wholesale">Wholesale Lots (200+)</option>
                </select>

                <div className="relative flex-1 sm:w-48">
                  <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-stone-400" />
                  <input
                    type="text"
                    placeholder="Search client, UTR..."
                    value={searchOrderQuery}
                    onChange={(e) => setSearchOrderQuery(e.target.value)}
                    className="w-full pl-7 pr-2 py-1.5 text-xs bg-[#faf7f0] border border-[#decab1] rounded-lg focus:outline-none min-h-[36px]"
                  />
                </div>
              </div>
            </div>

            {/* Payment Status Filter Sub-Bar */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-[11px] font-bold uppercase text-[#7f634b] mr-1 flex items-center gap-1">
                <IndianRupee className="w-3 h-3 text-[#83142e]" /> Payment Desk:
              </span>
              {[
                { id: 'All', label: 'All Payments' },
                { 
                  id: 'Pending Verification', 
                  label: 'Pending Verification', 
                  badge: orders.filter(o => o.paymentStatus === 'Pending Verification').length 
                },
                { id: 'Paid', label: 'Paid & Verified' },
                { id: 'COD', label: 'COD (Pay on Delivery)' },
                { id: 'Rejected (Fake UTR)', label: 'Rejected (Fake UTR)' },
              ].map((pFilter) => (
                <button
                  key={pFilter.id}
                  onClick={() => setPaymentStatusFilter(pFilter.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold min-h-[36px] transition flex items-center gap-1.5 ${
                    paymentStatusFilter === pFilter.id
                      ? 'bg-[#83142e] text-white shadow-sm'
                      : 'bg-[#faf7f0] text-[#68513e] hover:bg-[#f4eee1] border border-[#decab1]/50'
                  }`}
                >
                  <span>{pFilter.label}</span>
                  {pFilter.badge !== undefined && pFilter.badge > 0 && (
                    <span className="bg-amber-400 text-amber-950 px-1.5 py-0.2 rounded-full text-[10px] font-bold animate-pulse">
                      {pFilter.badge}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Orders Cards List */}
          {filteredOrders.length === 0 ? (
            <div className="bg-white p-12 rounded-3xl border border-[#decab1] text-center space-y-2">
              <Package className="w-10 h-10 text-stone-300 mx-auto" />
              <p className="font-serif font-bold text-base text-[#132820]">No matching orders found</p>
              <p className="text-xs text-[#7f634b]">When clients book bouquets or event crates, they appear here.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredOrders.map((ord) => {
                const isPending = ord.status === 'Pending';
                const isAccepted = ord.status === 'Accepted';
                const isDispatched = ord.status === 'Dispatched';
                const isDelivered = ord.status === 'Delivered';
                const isCancelled = ord.status === 'Cancelled' || ord.paymentStatus === 'Rejected (Fake UTR)';

                return (
                  <div
                    key={ord._id || ord.id || ord.orderId}
                    className={`bg-white rounded-2xl p-5 border shadow-sm hover:shadow-md transition flex flex-col justify-between space-y-4 ${
                      isCancelled ? 'border-rose-300 bg-rose-50/20' : 'border-[#decab1]'
                    }`}
                  >
                    <div>
                      {/* Order Header */}
                      <div className="flex items-start justify-between gap-2 border-b border-[#f4eee1] pb-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-[#83142e]">
                              {ord.orderId}
                            </span>
                            <Badge
                              variant={ord.orderType === 'wholesale' ? 'forest' : 'rose'}
                              className="text-[10px]"
                            >
                              {ord.orderType}
                            </Badge>
                          </div>
                          <h3 className="font-serif font-bold text-base text-[#132820] mt-1">
                            {ord.customerName}
                          </h3>
                        </div>

                        {/* Status Badge */}
                        <span
                          className={`text-xs font-bold px-2.5 py-1 rounded-full border ${
                            isCancelled
                              ? 'bg-rose-100 text-rose-900 border-rose-400 font-extrabold'
                              : isPending
                              ? 'bg-amber-50 text-amber-800 border-amber-300'
                              : isAccepted
                              ? 'bg-blue-50 text-blue-800 border-blue-300'
                              : isDispatched
                              ? 'bg-purple-50 text-purple-800 border-purple-300'
                              : 'bg-emerald-50 text-emerald-800 border-emerald-300'
                          }`}
                        >
                          {isCancelled ? 'Rejected / Cancelled' : ord.status}
                        </span>
                      </div>

                      {/* Items details */}
                      <div className="py-2.5 text-xs space-y-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#9b7b5b]">
                          Stems Ordered:
                        </span>
                        {ord.items && ord.items.map((it, idx) => (
                          <div key={idx} className="flex justify-between text-[#132820]">
                            <span>
                              {it.quantity} × {it.name} {it.stemLength && `(${it.stemLength})`}
                            </span>
                            <span className="font-semibold">
                              ₹{(it.price * it.quantity).toLocaleString('en-IN')}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Location & Contact */}
                      <div className="bg-[#faf7f0] p-3 rounded-xl border border-[#decab1]/60 text-xs space-y-1.5 mt-2">
                        <div className="flex items-center gap-1.5 text-[#68513e]">
                          <MapPin className="w-3.5 h-3.5 text-[#83142e] shrink-0" />
                          <span className="truncate">{ord.address}, {ord.city}</span>
                        </div>
                        <div className="flex items-center justify-between text-[#68513e]">
                          <span className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-[#c59231] shrink-0" />
                            <span>Harvest Date: <strong>{ord.deliveryDate}</strong></span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Phone className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                            <span>{ord.phone}</span>
                          </span>
                        </div>
                        {ord.notes && (
                          <p className="text-[11px] italic text-[#8a5922] pt-1 border-t border-[#decab1]/40">
                            Note: "{ord.notes}"
                          </p>
                        )}
                      </div>

                      {/* Payment & Settlement Status Desk */}
                      <div className="mt-3 p-3 rounded-xl border bg-white space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#7f634b]">
                              Payment Mode:
                            </span>
                            <span className={`text-[11px] font-bold px-2 py-0.5 rounded-md border flex items-center gap-1 ${
                              ord.paymentMethod === 'UPI'
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                                : ord.paymentMethod === 'Razorpay'
                                ? 'bg-rose-50 text-rose-800 border-rose-300'
                                : 'bg-amber-50 text-amber-900 border-amber-300'
                            }`}>
                              {ord.paymentMethod === 'UPI' ? (
                                <Smartphone className="w-3 h-3 text-emerald-700" />
                              ) : ord.paymentMethod === 'Razorpay' ? (
                                <CreditCard className="w-3 h-3 text-rose-700" />
                              ) : (
                                <Truck className="w-3 h-3 text-amber-700" />
                              )}
                              <span>{ord.paymentMethod || 'COD'}</span>
                            </span>
                          </div>

                          {/* Payment Verification Status */}
                          <div className="flex items-center gap-1">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border flex items-center gap-1 ${
                              ord.paymentStatus === 'Paid'
                                ? 'bg-emerald-100 text-emerald-900 border-emerald-400'
                                : ord.paymentStatus === 'Rejected (Fake UTR)'
                                ? 'bg-rose-100 text-rose-950 border-rose-400 font-extrabold'
                                : ord.paymentStatus === 'Pending Verification'
                                ? 'bg-amber-100 text-amber-950 border-amber-400 font-extrabold'
                                : 'bg-stone-100 text-stone-700 border-stone-300'
                            }`}>
                              {ord.paymentStatus === 'Paid' ? (
                                <CheckCircle2 className="w-3 h-3 text-emerald-700" />
                              ) : ord.paymentStatus === 'Rejected (Fake UTR)' ? (
                                <XCircle className="w-3 h-3 text-rose-700" />
                              ) : ord.paymentStatus === 'Pending Verification' ? (
                                <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
                              ) : null}
                              <span>{ord.paymentStatus || 'COD'}</span>
                            </span>
                          </div>
                        </div>

                        {/* UTR Number for UPI */}
                        {ord.utrNumber && (
                          <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-1.5 bg-emerald-50/70 p-2.5 rounded-xl border border-emerald-200 text-xs">
                            <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                              <span className="text-[10px] uppercase font-bold text-emerald-900 shrink-0">
                                UTR / Transaction ID:
                              </span>
                              <code className="font-mono font-bold text-emerald-950 text-xs bg-white px-2 py-0.5 rounded border border-emerald-300 select-all break-all">
                                {ord.utrNumber}
                              </code>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText(ord.utrNumber);
                                showNotify(`Copied UTR: ${ord.utrNumber}`);
                              }}
                              className="min-h-[38px] min-w-[38px] flex items-center justify-center text-emerald-800 hover:text-emerald-950 p-1.5 rounded-lg bg-emerald-100/70 hover:bg-emerald-200/80 transition shrink-0 active:scale-95"
                              title="Copy UTR Number"
                            >
                              <Copy className="w-4 h-4" />
                            </button>
                          </div>
                        )}

                        {/* Razorpay Payment ID */}
                        {ord.razorpayPaymentId && (
                          <div className="flex flex-wrap items-center gap-1.5 text-xs text-rose-900 bg-rose-50 p-2.5 rounded-xl border border-rose-200">
                            <span className="text-[10px] uppercase font-bold shrink-0">Razorpay ID:</span>
                            <code className="font-mono font-bold text-xs bg-white px-2 py-0.5 rounded border border-rose-300 select-all break-all">
                              {ord.razorpayPaymentId}
                            </code>
                          </div>
                        )}

                        {/* Side-by-side Verification Controls for UPI */}
                        {ord.paymentStatus === 'Pending Verification' && !isCancelled && (
                          <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => handleVerifyPayment(ord._id || ord.id)}
                              className="min-h-[44px] bg-emerald-700 hover:bg-emerald-800 text-white py-2 px-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-sm transition active:scale-[0.98]"
                              title="Verify payment against bank records"
                            >
                              <CheckCircle2 className="w-4 h-4 shrink-0" />
                              <span>Mark Verified</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRejectPayment(ord._id || ord.id, ord.orderId)}
                              className="min-h-[44px] bg-rose-700 hover:bg-rose-800 text-white py-2 px-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-sm transition active:scale-[0.98]"
                              title="Reject fake/invalid UTR, cancel order, and restore rose stock"
                            >
                              <XCircle className="w-4 h-4 shrink-0" />
                              <span>Reject Fake UTR</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Bottom Action Footer */}
                    <div className="pt-2 border-t border-[#f4eee1] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                      <div>
                        <span className="text-[10px] text-[#9b7b5b] uppercase block">Total Due / Paid</span>
                        <span className={`font-serif text-lg font-bold ${isCancelled ? 'text-stone-400 line-through' : 'text-[#83142e]'}`}>
                          ₹{(ord.totalAmount || 0).toLocaleString('en-IN')}
                        </span>
                      </div>

                      {/* Status Stepper Action Buttons */}
                      <div className="flex items-center gap-2 w-full sm:w-auto">
                        <a
                          href={`https://wa.me/?text=${encodeURIComponent(`Hello ${ord.customerName}, regarding your Sisodiya Farm Roses order #${ord.orderId}...`)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[44px] min-w-[44px] flex items-center justify-center p-2.5 bg-[#25D366] hover:bg-[#20ba59] text-white rounded-xl transition shadow-sm active:scale-95 shrink-0"
                          title="WhatsApp Client"
                        >
                          <MessageCircle className="w-4 h-4" />
                        </a>

                        {isCancelled ? (
                          <span className="text-xs text-rose-700 font-bold flex items-center gap-1 bg-rose-50 px-3 py-2 rounded-xl border border-rose-200">
                            <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                            <span>Cancelled (Fake UTR)</span>
                          </span>
                        ) : (
                          <>
                            {isPending && (
                              <button
                                onClick={() => handleStatusChange(ord._id || ord.id, 'Accepted')}
                                className="min-h-[44px] flex-1 sm:flex-initial px-4 py-2 bg-[#132820] hover:bg-[#254b3c] text-white rounded-xl text-xs font-semibold uppercase tracking-wider transition active:scale-[0.98]"
                              >
                                Accept Order
                              </button>
                            )}

                            {isAccepted && (
                              <button
                                onClick={() => handleStatusChange(ord._id || ord.id, 'Dispatched')}
                                className="min-h-[44px] flex-1 sm:flex-initial px-4 py-2 bg-[#83142e] hover:bg-[#9f1239] text-white rounded-xl text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-1.5 transition active:scale-[0.98]"
                              >
                                <Truck className="w-4 h-4" />
                                <span>Dispatch</span>
                              </button>
                            )}

                            {isDispatched && (
                              <button
                                onClick={() => handleStatusChange(ord._id || ord.id, 'Delivered')}
                                className="min-h-[44px] flex-1 sm:flex-initial px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-1.5 transition active:scale-[0.98]"
                              >
                                <CheckCircle2 className="w-4 h-4" />
                                <span>Mark Delivered</span>
                              </button>
                            )}

                            {isDelivered && (
                              <span className="min-h-[44px] px-3 flex items-center text-xs text-emerald-700 font-bold gap-1 bg-emerald-50 rounded-xl border border-emerald-200">
                                <CheckCircle2 className="w-4 h-4" />
                                <span>Fulfilled</span>
                              </span>
                            )}
                          </>
                        )}
                      </div>
                    </div>

                  </div>
                );
              })}
            </div>
          )}

        </div>
      )}

      {/* -------------------------------------------------------- */}
      {/* TAB 2: DAILY ROSE STOCK & PRICES MANAGER */}
      {/* -------------------------------------------------------- */}
      {activeTab === 'inventory' && (
        <div className="space-y-6">
          <div className="bg-[#fbf8ee] border border-[#eed37c] p-4 rounded-2xl flex items-center justify-between text-xs text-[#8a5922]">
            <div>
              <p className="font-bold text-[#132820]">Dawn Harvest Stock Management</p>
              <p>Quickly adjust that morning's stem count after 5:00 AM plucking in Rajasthan. Changes reflect live in the shop.</p>
            </div>
            <button
              onClick={() => setActiveTab('new-product')}
              className="bg-[#132820] text-[#eed37c] px-3.5 py-1.5 rounded-lg font-bold text-xs hover:bg-[#254b3c] transition shrink-0"
            >
              + Add Product
            </button>
          </div>

          {products.length === 0 ? (
            <div className="bg-white p-12 sm:p-16 rounded-3xl border border-[#decab1] text-center space-y-4 max-w-xl mx-auto shadow-sm">
              <div className="w-16 h-16 rounded-full bg-[#f4eee1] text-[#83142e] flex items-center justify-center mx-auto">
                <Flower2 className="w-8 h-8" />
              </div>
              <h3 className="font-serif text-2xl font-bold text-[#132820]">
                No Products in Farm Catalog Yet
              </h3>
              <p className="text-xs text-[#7f634b] leading-relaxed">
                All dummy and mock data have been cleared. Click below to add your genuine rose products with your own custom retail price, wholesale price, unit, and daily stock.
              </p>
              <button
                onClick={() => setActiveTab('new-product')}
                className="bg-[#83142e] hover:bg-[#9f1239] text-white px-6 py-3 rounded-full text-xs font-bold uppercase tracking-wider transition shadow-md"
              >
                + Add Your First Rose Product
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((prod) => {
                const isEditing = editingProductId === (prod._id || prod.id);

                return (
                  <div
                    key={prod._id || prod.id}
                    className="bg-white rounded-2xl p-5 border border-[#decab1] shadow-sm flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-3">
                      <div className="flex gap-3">
                        <img
                          src={prod.image || (prod.images && prod.images[0])}
                          alt={prod.name}
                          className="w-16 h-16 rounded-xl object-cover border border-[#decab1] shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <Badge variant="rose" className="text-[10px]">
                            {prod.category}
                          </Badge>
                          <h4 className="font-serif font-bold text-sm text-[#132820] truncate mt-1">
                            {prod.name}
                          </h4>
                          <p className="text-[11px] text-[#7f634b]">
                            {prod.unit || 'stems'}
                          </p>
                        </div>
                      </div>

                      {/* Stock quick adjuster */}
                      <div className="bg-[#faf7f0] p-3 rounded-xl border border-[#decab1]/70">
                        <div className="flex justify-between items-center mb-1 text-xs">
                          <span className="font-semibold text-[#132820]">Available Farm Stock:</span>
                          <span className="font-serif font-bold text-sm text-[#83142e]">
                            {prod.stock !== undefined ? prod.stock : 200} {prod.unit || 'stems'}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 pt-1">
                          <button
                            onClick={() => handleQuickStock(prod._id || prod.id, -25)}
                            className="px-2 py-1 bg-white border border-[#decab1] rounded text-[11px] font-bold text-[#68513e] hover:bg-red-50"
                          >
                            -25
                          </button>
                          <button
                            onClick={() => handleQuickStock(prod._id || prod.id, -10)}
                            className="px-2 py-1 bg-white border border-[#decab1] rounded text-[11px] font-bold text-[#68513e] hover:bg-red-50"
                          >
                            -10
                          </button>
                          <button
                            onClick={() => handleQuickStock(prod._id || prod.id, 10)}
                            className="px-2 py-1 bg-white border border-[#decab1] rounded text-[11px] font-bold text-[#254b3c] hover:bg-emerald-50"
                          >
                            +10
                          </button>
                          <button
                            onClick={() => handleQuickStock(prod._id || prod.id, 50)}
                            className="px-2 py-1 bg-white border border-[#decab1] rounded text-[11px] font-bold text-[#254b3c] hover:bg-emerald-50"
                          >
                            +50
                          </button>
                        </div>
                      </div>

                      {/* Editable fields */}
                      {isEditing ? (
                        <div className="space-y-3 text-xs pt-1">
                          <div>
                            <label className="block text-[10px] font-bold text-[#7f634b] mb-1">Product Title:</label>
                            <input
                              type="text"
                              value={editName}
                              onChange={(e) => setEditName(e.target.value)}
                              className="w-full bg-[#faf7f0] border border-[#decab1] rounded-lg px-2.5 py-2 text-xs min-h-[40px]"
                            />
                          </div>

                          {/* Inline Photo Update with Camera / Gallery */}
                          <div className="bg-[#f4eee1]/60 p-2.5 rounded-xl border border-[#decab1]">
                            <label className="block text-[10px] font-bold text-[#7f634b] mb-1.5 flex items-center gap-1">
                              <Camera className="w-3.5 h-3.5 text-[#83142e]" />
                              <span>Update Product Photo (Camera / Gallery):</span>
                            </label>
                            <div className="flex items-center gap-2.5">
                              <img
                                src={editImage || prod.image}
                                alt="Current Rose"
                                className="w-12 h-12 rounded-lg object-cover border border-[#decab1] shrink-0"
                              />
                              <div className="flex-1 min-w-0">
                                <input
                                  type="file"
                                  id={`edit-photo-${prod._id || prod.id}`}
                                  accept="image/*"
                                  onChange={(e) => handlePhotoSelect(e, 'edit')}
                                  className="hidden"
                                />
                                <label
                                  htmlFor={`edit-photo-${prod._id || prod.id}`}
                                  className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-[#decab1] hover:border-[#83142e] rounded-lg text-xs font-semibold text-[#132820] cursor-pointer shadow-sm transition active:scale-[0.98]"
                                >
                                  {isCompressingEditImage ? (
                                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#83142e]" />
                                  ) : (
                                    <Camera className="w-3.5 h-3.5 text-[#83142e]" />
                                  )}
                                  <span>{isCompressingEditImage ? 'Compressing...' : 'Take/Choose Photo'}</span>
                                </label>
                                {editImageSizeKB && (
                                  <span className="block text-[10px] text-emerald-700 font-semibold mt-0.5">
                                    ~{editImageSizeKB} KB compressed
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="block text-[10px] font-bold text-[#7f634b] mb-1">Retail Price (₹):</label>
                              <input
                                type="number"
                                value={editPrice}
                                onChange={(e) => setEditPrice(e.target.value)}
                                className="w-full bg-[#faf7f0] border border-[#decab1] rounded-lg px-2.5 py-2 text-xs min-h-[40px]"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold text-[#7f634b] mb-1">Wholesale Price (₹):</label>
                              <input
                                type="number"
                                value={editWholesalePrice}
                                onChange={(e) => setEditWholesalePrice(e.target.value)}
                                className="w-full bg-[#faf7f0] border border-[#decab1] rounded-lg px-2.5 py-2 text-xs min-h-[40px]"
                              />
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="block text-[10px] font-bold text-[#7f634b] mb-1">Exact Stock Count:</label>
                              <input
                                type="number"
                                value={editStock}
                                onChange={(e) => setEditStock(e.target.value)}
                                className="w-full bg-[#faf7f0] border border-[#decab1] rounded-lg px-2.5 py-2 text-xs min-h-[40px]"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold text-[#7f634b] mb-1">Unit:</label>
                              <input
                                type="text"
                                placeholder="per bunch, per stem, per kg"
                                value={editUnit}
                                onChange={(e) => setEditUnit(e.target.value)}
                                className="w-full bg-[#faf7f0] border border-[#decab1] rounded-lg px-2.5 py-2 text-xs min-h-[40px]"
                              />
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                          <div className="p-2.5 bg-[#faf7f0] rounded-xl border border-[#decab1]/50">
                            <span className="text-[10px] text-[#9b7b5b] block">Retail Price</span>
                            <span className="font-bold text-[#83142e] text-sm">₹{prod.price}</span>
                          </div>
                          <div className="p-2.5 bg-[#faf7f0] rounded-xl border border-[#decab1]/50">
                            <span className="text-[10px] text-[#9b7b5b] block">Wholesale Rate</span>
                            <span className="font-bold text-[#254b3c] text-sm">₹{prod.wholesalePrice || Math.round(prod.price * 0.65)}</span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Edit toggle and Delete buttons */}
                    <div className="pt-3 border-t border-[#f4eee1] flex items-center justify-between gap-2">
                      <button
                        onClick={() => handleDeleteProduct(prod._id || prod.id)}
                        className="min-h-[40px] min-w-[40px] flex items-center justify-center text-stone-400 hover:text-red-600 transition"
                        title="Delete Product"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>

                      <div className="flex gap-2">
                        {isEditing ? (
                          <>
                            <button
                              onClick={() => setEditingProductId(null)}
                              className="min-h-[40px] px-3.5 py-2 text-xs text-[#7f634b] hover:underline"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={() => handleSaveProductEdit(prod._id || prod.id)}
                              className="min-h-[40px] px-4 py-2 bg-[#83142e] hover:bg-[#9f1239] text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-sm transition active:scale-[0.98]"
                            >
                              <Save className="w-3.5 h-3.5" />
                              <span>Save</span>
                            </button>
                          </>
                        ) : (
                          <button
                            onClick={() => {
                              setEditingProductId(prod._id || prod.id);
                              setEditName(prod.name);
                              setEditPrice(prod.price);
                              setEditWholesalePrice(prod.wholesalePrice || Math.round(prod.price * 0.65));
                              setEditStock(prod.stock !== undefined ? prod.stock : 200);
                              setEditUnit(prod.unit || 'stems');
                              setEditImage(prod.image || (prod.images && prod.images[0]) || '');
                              setEditImageSizeKB(null);
                            }}
                            className="min-h-[40px] px-3.5 py-2 bg-[#132820] hover:bg-[#254b3c] text-[#eed37c] rounded-xl text-xs font-semibold flex items-center gap-1.5 transition active:scale-[0.98]"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Edit Prices & Stock</span>
                          </button>
                        )}
                      </div>
                    </div>

                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* -------------------------------------------------------- */}
      {/* TAB 3: ADD NEW PRODUCT */}
      {/* -------------------------------------------------------- */}
      {activeTab === 'new-product' && (
        <div className="max-w-2xl mx-auto bg-white p-6 sm:p-8 rounded-3xl border border-[#decab1] shadow-sm space-y-4">
          <div className="border-b border-[#f4eee1] pb-3">
            <h2 className="font-serif text-xl font-bold text-[#132820]">
              Add New Rose Variety to Catalog
            </h2>
            <p className="text-xs text-[#7f634b]">
              Added products sync into MongoDB and appear directly across the shop and wholesale forms.
            </p>
          </div>

          <form onSubmit={handleAddProduct} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-[#132820] mb-1">Product Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Royal Rajputana Fifty"
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                  className="w-full bg-[#faf7f0] border border-[#decab1] rounded-lg p-2.5 focus:outline-none focus:border-[#83142e]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#132820] mb-1">Category *</label>
                <select
                  value={newProduct.category}
                  onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                  className="w-full bg-[#faf7f0] border border-[#decab1] rounded-lg p-2.5 focus:outline-none focus:border-[#83142e]"
                >
                  <option value="bouquets">Hand-Tied Bunches</option>
                  <option value="luxury">Luxury Arrangements</option>
                  <option value="petals">Puja & Event Petals</option>
                  <option value="wholesale">Wholesale Crates (200+)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block font-semibold text-[#132820] mb-1">Retail Price (₹) *</label>
                <input
                  type="number"
                  required
                  placeholder="e.g. 1199"
                  value={newProduct.price}
                  onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                  className="w-full bg-[#faf7f0] border border-[#decab1] rounded-lg p-2.5 focus:outline-none focus:border-[#83142e]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#132820] mb-1">Wholesale Price (₹) *</label>
                <input
                  type="number"
                  required
                  placeholder="e.g. 750"
                  value={newProduct.wholesalePrice}
                  onChange={(e) => setNewProduct({ ...newProduct, wholesalePrice: e.target.value })}
                  className="w-full bg-[#faf7f0] border border-[#decab1] rounded-lg p-2.5 focus:outline-none focus:border-[#83142e]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#132820] mb-1">Daily Harvest Stock</label>
                <input
                  type="number"
                  placeholder="e.g. 250"
                  value={newProduct.stock}
                  onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })}
                  className="w-full bg-[#faf7f0] border border-[#decab1] rounded-lg p-2.5 focus:outline-none focus:border-[#83142e]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-[#132820] mb-1">Pricing Unit *</label>
                <select
                  value={newProduct.unit}
                  onChange={(e) => setNewProduct({ ...newProduct, unit: e.target.value })}
                  className="w-full bg-[#faf7f0] border border-[#decab1] rounded-xl p-3 text-xs sm:text-sm focus:outline-none focus:border-[#83142e] min-h-[44px]"
                >
                  <option value="per bunch">per bunch (e.g. 12, 20 or 50 stems)</option>
                  <option value="per stem">per stem (single cut)</option>
                  <option value="per kg">per kg (sacred / event petals)</option>
                  <option value="per crate">per crate (wholesale florist pack)</option>
                  <option value="per lot">per lot (event consignment)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-[#132820] mb-1">Stem Count or Pack Size</label>
                <input
                  type="number"
                  placeholder="e.g. 20, 50, 100 stems"
                  value={newProduct.stemsCount}
                  onChange={(e) => setNewProduct({ ...newProduct, stemsCount: e.target.value })}
                  className="w-full bg-[#faf7f0] border border-[#decab1] rounded-xl p-3 text-xs sm:text-sm focus:outline-none focus:border-[#83142e] min-h-[44px]"
                />
              </div>
            </div>

            {/* Direct Mobile Image Upload + Image URL Option */}
            <div className="space-y-3 p-3.5 sm:p-4 bg-[#faf7f0] rounded-2xl border border-[#decab1]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <label className="block font-bold text-xs text-[#132820]">
                  Rose Product Photography *
                </label>
                <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-[#decab1] text-[11px] self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => setImageUploadMode('file')}
                    className={`px-3 py-1.5 rounded-lg font-bold transition flex items-center gap-1 ${
                      imageUploadMode === 'file'
                        ? 'bg-[#132820] text-[#eed37c] shadow-sm'
                        : 'text-[#68513e] hover:bg-[#faf7f0]'
                    }`}
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>Phone Camera / Gallery</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setImageUploadMode('url')}
                    className={`px-3 py-1.5 rounded-lg font-bold transition flex items-center gap-1 ${
                      imageUploadMode === 'url'
                        ? 'bg-[#132820] text-[#eed37c] shadow-sm'
                        : 'text-[#68513e] hover:bg-[#faf7f0]'
                    }`}
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>Image URL</span>
                  </button>
                </div>
              </div>

              {imageUploadMode === 'file' ? (
                <div>
                  <input
                    type="file"
                    id="new-variety-photo"
                    accept="image/*"
                    onChange={(e) => handlePhotoSelect(e, 'new')}
                    className="hidden"
                  />
                  <label
                    htmlFor="new-variety-photo"
                    className="w-full border-2 border-dashed border-[#decab1] hover:border-[#83142e] bg-white rounded-2xl p-5 flex flex-col items-center justify-center cursor-pointer transition text-center min-h-[120px] active:bg-[#fbf8f2]"
                  >
                    {isCompressingImage ? (
                      <div className="flex flex-col items-center gap-2">
                        <div className="w-7 h-7 border-3 border-[#83142e] border-t-transparent rounded-full animate-spin" />
                        <span className="text-xs font-bold text-[#83142e]">
                          Compressing & optimizing photo client-side...
                        </span>
                        <span className="text-[11px] text-[#7f634b]">
                          Resizing to 900px JPEG under ~150KB
                        </span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-1.5">
                        <div className="w-12 h-12 rounded-full bg-[#f4eee1] text-[#83142e] flex items-center justify-center shadow-inner">
                          <Camera className="w-6 h-6" />
                        </div>
                        <p className="text-xs sm:text-sm font-bold text-[#132820]">
                          Take Rose Photo or Choose from Phone
                        </p>
                        <p className="text-[11px] text-[#7f634b]">
                          Direct upload • Saves permanently in MongoDB Atlas without external hosting
                        </p>
                      </div>
                    )}
                  </label>
                </div>
              ) : (
                <div>
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/photo-..."
                    value={newProduct.image}
                    onChange={(e) => {
                      setNewProduct({ ...newProduct, image: e.target.value });
                      setNewProductImageSize(null);
                    }}
                    className="w-full bg-white border border-[#decab1] rounded-xl p-3 text-xs sm:text-sm focus:outline-none focus:border-[#83142e] min-h-[44px]"
                  />
                </div>
              )}

              {/* Instant Image Preview */}
              {newProduct.image && (
                <div className="flex items-center gap-3 p-3 bg-white rounded-xl border border-[#decab1] shadow-sm">
                  <img
                    src={newProduct.image}
                    alt="Harvest Preview"
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover border border-[#decab1] shrink-0"
                  />
                  <div className="flex-1 min-w-0 text-xs">
                    <p className="font-bold text-[#132820] flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Ready for Catalog</span>
                    </p>
                    <p className="text-[11px] text-[#7f634b] truncate mt-0.5">
                      {newProductImageSize
                        ? `Lightweight Base64: ~${newProductImageSize} KB (Fast mobile render)`
                        : newProduct.image.startsWith('data:')
                        ? 'Compressed photo'
                        : 'Web Image URL'}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setNewProduct((prev) => ({ ...prev, image: '' }));
                        setNewProductImageSize(null);
                      }}
                      className="text-xs text-rose-700 hover:text-rose-900 font-semibold underline underline-offset-2 mt-1 block"
                    >
                      Remove / Change Photo
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="block font-semibold text-[#132820] mb-1">Description *</label>
              <textarea
                rows="3"
                required
                placeholder="Describe stem length, dawn harvest timing, fragrance profile..."
                value={newProduct.description}
                onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                className="w-full bg-[#faf7f0] border border-[#decab1] rounded-xl p-3 text-xs sm:text-sm focus:outline-none focus:border-[#83142e]"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="w-full min-h-[48px] bg-[#83142e] hover:bg-[#9f1239] text-white py-3 px-6 rounded-xl font-bold text-xs sm:text-sm uppercase tracking-wider transition shadow-md active:scale-[0.98] flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>Publish Rose Product to Catalog</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* -------------------------------------------------------- */}
      {/* TAB 4: CUSTOMERS (CRM) */}
      {/* -------------------------------------------------------- */}
      {activeTab === 'crm-customers' && (
        <div className="space-y-6">
          {/* CRM Summary Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#decab1] shadow-sm space-y-1">
              <div className="flex items-center justify-between text-[#132820]">
                <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#7f634b]">
                  Total Customers
                </span>
                <Users className="w-4 h-4 sm:w-5 sm:h-5 text-[#83142e]" />
              </div>
              <p className="font-serif text-2xl sm:text-3xl font-bold text-[#132820]">
                {crmCustomers.length}
              </p>
              <span className="text-[10px] text-[#7f634b] block">
                Unique verified phone buyers
              </span>
            </div>

            <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#decab1] shadow-sm space-y-1">
              <div className="flex items-center justify-between text-[#132820]">
                <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#7f634b]">
                  Repeat Buyers
                </span>
                <UserCheck className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-700" />
              </div>
              <p className="font-serif text-2xl sm:text-3xl font-bold text-emerald-800">
                {repeatBuyersCount}
              </p>
              <span className="text-[10px] text-emerald-800 font-semibold block">
                2+ orders (Regular Buyers)
              </span>
            </div>

            <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#decab1] shadow-sm space-y-1 col-span-2 lg:col-span-2 flex flex-col justify-center">
              <label className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#7f634b] mb-1.5 block">
                Search Customer Directory
              </label>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                <input
                  type="text"
                  placeholder="Search by customer name, phone number, or city..."
                  value={crmCustomerSearch}
                  onChange={(e) => setCrmCustomerSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 min-h-[44px] text-xs sm:text-sm bg-[#faf7f0] border border-[#decab1] rounded-xl focus:outline-none focus:border-[#83142e]"
                />
              </div>
            </div>
          </div>

          {/* Customers Cards List */}
          {crmError && (
            <div className="bg-rose-50 border border-rose-300 text-rose-900 p-4 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-700 shrink-0" />
                <span>{crmError}</span>
              </div>
              <button
                type="button"
                onClick={loadDashboardData}
                className="min-h-[36px] px-3 py-1.5 bg-rose-700 hover:bg-rose-800 text-white rounded-lg font-bold uppercase tracking-wider shrink-0"
              >
                Retry Load
              </button>
            </div>
          )}

          {filteredCrmCustomers.length === 0 ? (
            <div className="bg-white p-10 sm:p-14 rounded-3xl border border-[#decab1] text-center space-y-2 shadow-sm">
              <Users className="w-10 h-10 text-stone-300 mx-auto" />
              <p className="font-serif font-bold text-base text-[#132820]">
                No matching customers found
              </p>
              <p className="text-xs text-[#7f634b]">
                Completed and active customer orders automatically populate your CRM directory here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredCrmCustomers.map((cust) => {
                const isRegular = (cust.totalOrders || 0) >= 2;
                const lastOrderInfo = getDaysSinceOrderInfo(cust.lastOrderDate);
                const followUpMsg = `Namaste ${cust.name || 'ji'}! 🌹 Sisodiya Farm Roses (Dungarpur) se bol rahe hain. Aaj subah 5 baje ka fresh royal red rose harvest ready hai! Agar aapko puja, event ya ghar ke liye taaza gulab chahiye ho to batayein, direct farm rate par dispatch kar denge. 🙏`;
                const waUrl = buildIndiaWhatsAppUrl(cust.phone, followUpMsg);

                return (
                  <div
                    key={cust.phone}
                    className="bg-white rounded-2xl p-4 sm:p-5 border border-[#decab1] shadow-sm hover:shadow-md transition flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2 border-b border-[#f4eee1] pb-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <h3 className="font-serif font-bold text-base text-[#132820] truncate capitalize">
                              {cust.name || 'Valued Buyer'}
                            </h3>
                            {isRegular && (
                              <Badge variant="gold" className="text-[10px]">
                                Regular Buyer
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 text-xs text-[#68513e] mt-1 font-mono break-all">
                            <Phone className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                            <span>{cust.phone}</span>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <span className="text-[10px] uppercase font-bold text-[#9b7b5b] block">
                            Lifetime Spend
                          </span>
                          <span className="font-serif text-lg font-bold text-[#83142e]">
                            ₹{(cust.totalSpent || 0).toLocaleString('en-IN')}
                          </span>
                        </div>
                      </div>

                      {/* Address & Metrics */}
                      <div className="bg-[#faf7f0] p-3 rounded-xl border border-[#decab1]/60 text-xs space-y-2">
                        <div className="flex items-start gap-1.5 text-[#68513e]">
                          <MapPin className="w-3.5 h-3.5 text-[#83142e] shrink-0 mt-0.5" />
                          <span className="leading-snug break-words">
                            {cust.address || 'Address not provided'}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 pt-1.5 border-t border-[#decab1]/40">
                          <div>
                            <span className="text-[10px] uppercase text-[#9b7b5b] block">
                              Total Orders
                            </span>
                            <span className="font-bold text-[#132820]">
                              {cust.totalOrders} {cust.totalOrders === 1 ? 'Order' : 'Orders'}
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] uppercase text-[#9b7b5b] block">
                              Last Ordered
                            </span>
                            <span className="font-bold text-[#132820]">
                              {lastOrderInfo.label}
                            </span>
                            <span className="text-[10px] text-[#7f634b] block">
                              {lastOrderInfo.formattedDate}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* 1-Click WhatsApp Follow-up */}
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full min-h-[44px] bg-[#25D366] hover:bg-[#20ba59] text-white px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm transition active:scale-[0.98]"
                    >
                      <MessageCircle className="w-4 h-4 shrink-0" />
                      <span>WhatsApp Follow-up</span>
                    </a>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* -------------------------------------------------------- */}
      {/* TAB 5: BULK LEADS */}
      {/* -------------------------------------------------------- */}
      {activeTab === 'crm-leads' && (
        <div className="space-y-6">
          {/* Quick New Inquiry Form Card */}
          <div className="bg-white rounded-2xl sm:rounded-3xl border border-[#decab1] shadow-sm overflow-hidden">
            <div className="bg-[#132820] text-white px-4 sm:px-6 py-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-lg sm:text-xl font-bold text-[#faf7f0] flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#c59231]" />
                  <span>Bulk & Event Leads Desk</span>
                </h2>
                <p className="text-[11px] sm:text-xs text-[#c5dcd0]">
                  Log wedding decorators, temple supplies & florist crates so no inquiry is missed.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowNewLeadForm((prev) => !prev)}
                className="min-h-[44px] px-3.5 py-2 bg-[#c59231] hover:bg-[#b58325] text-stone-950 rounded-xl text-xs font-bold uppercase tracking-wider transition shrink-0 flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>{showNewLeadForm ? 'Hide Form' : 'New Inquiry'}</span>
              </button>
            </div>

            {showNewLeadForm && (
              <form onSubmit={handleCreateLead} className="p-4 sm:p-6 space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                  <div>
                    <label className="block font-semibold text-[#132820] mb-1">
                      Customer / Client Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Ramesh Decorator / Mandir Trust"
                      value={newLead.customerName}
                      onChange={(e) => setNewLead({ ...newLead, customerName: e.target.value })}
                      className="w-full bg-[#faf7f0] border border-[#decab1] rounded-xl p-2.5 min-h-[44px] focus:outline-none focus:border-[#83142e]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-[#132820] mb-1">
                      Phone / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="10-digit mobile number"
                      value={newLead.phone}
                      onChange={(e) => setNewLead({ ...newLead, phone: e.target.value })}
                      className="w-full bg-[#faf7f0] border border-[#decab1] rounded-xl p-2.5 min-h-[44px] focus:outline-none focus:border-[#83142e]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-[#132820] mb-1">
                      Location / City
                    </label>
                    <input
                      type="text"
                      placeholder="Dungarpur"
                      value={newLead.location}
                      onChange={(e) => setNewLead({ ...newLead, location: e.target.value })}
                      className="w-full bg-[#faf7f0] border border-[#decab1] rounded-xl p-2.5 min-h-[44px] focus:outline-none focus:border-[#83142e]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-[#132820] mb-1">
                      Event / Order Type
                    </label>
                    <select
                      value={newLead.eventType}
                      onChange={(e) => setNewLead({ ...newLead, eventType: e.target.value })}
                      className="w-full bg-[#faf7f0] border border-[#decab1] rounded-xl p-2.5 min-h-[44px] focus:outline-none focus:border-[#83142e]"
                    >
                      {LEAD_EVENT_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-[#132820] mb-1">
                      Estimated Quantity
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 500 stems / 15 kg"
                      value={newLead.estimatedQty}
                      onChange={(e) => setNewLead({ ...newLead, estimatedQty: e.target.value })}
                      className="w-full bg-[#faf7f0] border border-[#decab1] rounded-xl p-2.5 min-h-[44px] focus:outline-none focus:border-[#83142e]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-[#132820] mb-1">
                      Event / Delivery Date
                    </label>
                    <input
                      type="date"
                      value={newLead.eventDate}
                      onChange={(e) => setNewLead({ ...newLead, eventDate: e.target.value })}
                      className="w-full bg-[#faf7f0] border border-[#decab1] rounded-xl p-2.5 min-h-[44px] focus:outline-none focus:border-[#83142e]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-[#132820] mb-1">
                      Quoted Amount (₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      placeholder="e.g. 4500"
                      value={newLead.quotedAmount}
                      onChange={(e) => setNewLead({ ...newLead, quotedAmount: e.target.value })}
                      className="w-full bg-[#faf7f0] border border-[#decab1] rounded-xl p-2.5 min-h-[44px] focus:outline-none focus:border-[#83142e]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-[#132820] mb-1">
                      Initial Status
                    </label>
                    <select
                      value={newLead.status}
                      onChange={(e) => setNewLead({ ...newLead, status: e.target.value })}
                      className="w-full bg-[#faf7f0] border border-[#decab1] rounded-xl p-2.5 min-h-[44px] focus:outline-none focus:border-[#83142e]"
                    >
                      {LEAD_STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-[#132820] mb-1">
                      Notes / Requirements
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Morning 5 AM pickup, red long stems"
                      value={newLead.notes}
                      onChange={(e) => setNewLead({ ...newLead, notes: e.target.value })}
                      className="w-full bg-[#faf7f0] border border-[#decab1] rounded-xl p-2.5 min-h-[44px] focus:outline-none focus:border-[#83142e]"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    disabled={isSubmittingLead}
                    className="w-full sm:w-auto min-h-[44px] bg-[#83142e] hover:bg-[#9f1239] disabled:opacity-50 text-white px-6 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition shadow-md active:scale-[0.98] flex items-center justify-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{isSubmittingLead ? 'Saving Inquiry...' : 'Save New Inquiry'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Lead Filters Bar */}
          <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-[#decab1] shadow-sm flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
              <span className="text-[11px] font-bold uppercase text-[#7f634b] mr-1">Stage:</span>
              {['All', ...LEAD_STATUS_OPTIONS].map((st) => (
                <button
                  key={st}
                  onClick={() => setLeadStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold min-h-[36px] transition ${
                    leadStatusFilter === st
                      ? 'bg-[#132820] text-[#eed37c]'
                      : 'bg-[#faf7f0] text-[#68513e] hover:bg-[#f4eee1]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-56">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                placeholder="Search lead name, phone..."
                value={leadSearchQuery}
                onChange={(e) => setLeadSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-2 text-xs bg-[#faf7f0] border border-[#decab1] rounded-xl focus:outline-none min-h-[40px]"
              />
            </div>
          </div>

          {/* Bulk Leads Cards Grid */}
          {filteredCrmLeads.length === 0 ? (
            <div className="bg-white p-10 sm:p-14 rounded-3xl border border-[#decab1] text-center space-y-2 shadow-sm">
              <Briefcase className="w-10 h-10 text-stone-300 mx-auto" />
              <p className="font-serif font-bold text-base text-[#132820]">
                No bulk inquiries found
              </p>
              <p className="text-xs text-[#7f634b]">
                Use the New Inquiry form above to record wedding, temple, or florist bulk inquiries.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredCrmLeads.map((lead) => {
                const leadId = lead._id || lead.id;
                const leadMsg = `Namaste ${lead.customerName || 'ji'}! 🌹 Sisodiya Farm Roses (Dungarpur) se bol rahe hain. Aapki ${lead.eventType || 'Bulk Rose'} requirement${lead.estimatedQty ? ` (${lead.estimatedQty})` : ''} ke liye fresh farm rate quote aur harvest details share kar rahe hain. Batayein kab deliver karna hai? 🙏`;
                const leadWaUrl = buildIndiaWhatsAppUrl(lead.phone, leadMsg);

                return (
                  <div
                    key={leadId}
                    className="bg-white rounded-2xl p-4 sm:p-5 border border-[#decab1] shadow-sm hover:shadow-md transition flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2 border-b border-[#f4eee1] pb-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Badge variant="forest" className="text-[10px]">
                              {lead.eventType || 'Wedding / Event'}
                            </Badge>
                            <span
                              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                                LEAD_STATUS_STYLES[lead.status] || LEAD_STATUS_STYLES['New Inquiry']
                              }`}
                            >
                              {lead.status}
                            </span>
                          </div>
                          <h3 className="font-serif font-bold text-base text-[#132820] mt-1.5 truncate">
                            {lead.customerName}
                          </h3>
                          <div className="flex flex-wrap items-center gap-3 text-xs text-[#68513e] mt-1">
                            <span className="flex items-center gap-1 font-mono break-all">
                              <Phone className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                              {lead.phone}
                            </span>
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-[#83142e] shrink-0" />
                              {lead.location || 'Dungarpur'}
                            </span>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <span className="text-[10px] uppercase font-bold text-[#9b7b5b] block">
                            Quoted Rate
                          </span>
                          <span className="font-serif text-lg font-bold text-[#83142e]">
                            {lead.quotedAmount > 0
                              ? `₹${Number(lead.quotedAmount).toLocaleString('en-IN')}`
                              : 'Pending'}
                          </span>
                        </div>
                      </div>

                      {/* Lead Details Box */}
                      <div className="bg-[#faf7f0] p-3 rounded-xl border border-[#decab1]/60 text-xs space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[#68513e]">
                          <span className="flex items-center gap-1.5">
                            <Flower2 className="w-3.5 h-3.5 text-[#83142e] shrink-0" />
                            <span>
                              Qty: <strong>{lead.estimatedQty || 'Not specified'}</strong>
                            </span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-[#c59231] shrink-0" />
                            <span>
                              Date: <strong>{lead.eventDate || 'Flexible'}</strong>
                            </span>
                          </span>
                        </div>
                        {lead.notes && (
                          <p className="text-[11px] italic text-[#8a5922] pt-1 border-t border-[#decab1]/40 flex items-start gap-1.5">
                            <FileText className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                            <span>"{lead.notes}"</span>
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Lead Actions Footer: Status Dropdown + 1-Click WhatsApp + Delete */}
                    <div className="pt-2 border-t border-[#f4eee1] flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                      <div className="flex-1">
                        <select
                          aria-label={`Update status for ${lead.customerName}`}
                          value={lead.status}
                          onChange={(e) => handleLeadStatusChange(leadId, e.target.value)}
                          className="w-full min-h-[44px] bg-[#faf7f0] border border-[#decab1] rounded-xl px-3 py-2 text-xs font-bold text-[#132820] focus:outline-none focus:border-[#83142e]"
                        >
                          {LEAD_STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st}>
                              Status: {st}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex items-center gap-2">
                        <a
                          href={leadWaUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 sm:flex-initial min-h-[44px] bg-[#25D366] hover:bg-[#20ba59] text-white px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-sm transition active:scale-[0.98]"
                        >
                          <MessageCircle className="w-4 h-4 shrink-0" />
                          <span>WhatsApp</span>
                        </a>

                        <button
                          type="button"
                          onClick={() => handleDeleteLead(leadId, lead.customerName)}
                          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#decab1] text-stone-400 hover:text-red-600 hover:border-red-300 transition"
                          title="Delete Lead"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

    </div>
  );
};
