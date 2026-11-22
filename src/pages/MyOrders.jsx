import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Package,
  Clock,
  CheckCircle2,
  Truck,
  AlertCircle,
  ArrowRight,
  RotateCw,
  ShieldCheck,
  CreditCard,
  MapPin,
  Calendar,
  LogOut,
  ShoppingBag
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { fetchCustomerOrders } from '../services/api';

const MyOrders = () => {
  const { user, token, isAuthenticated, logout } = useAuth();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reorderSuccessMsg, setReorderSuccessMsg] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login?redirect=/my-orders');
      return;
    }

    const loadOrders = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchCustomerOrders(token);
        setOrders(data);
      } catch (err) {
        setError(err.message || 'Unable to retrieve your orders. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, [isAuthenticated, token, navigate]);

  const handleReorder = (order) => {
    if (!order.items || order.items.length === 0) return;

    let count = 0;
    order.items.forEach(item => {
      // Reconstruct standard product format for CartContext
      const cartProduct = {
        _id: item.productId || item.name,
        name: item.name,
        price: item.price,
        unit: 'bunch',
        image: item.image || '/images/hero-roses.jpg',
        stock: 100
      };
      addToCart(cartProduct, item.quantity || 1);
      count += (item.quantity || 1);
    });

    setReorderSuccessMsg(`Added ${count} items from order #${order.orderId || order._id.slice(-6)} to your cart!`);
    setTimeout(() => {
      setReorderSuccessMsg(null);
    }, 4500);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Delivered':
        return {
          bg: 'bg-emerald-900/40 text-emerald-300 border-emerald-500/30',
          icon: <CheckCircle2 className="w-4 h-4 text-emerald-400" />,
          label: 'Delivered Fresh'
        };
      case 'Dispatched':
        return {
          bg: 'bg-amber-900/40 text-amber-300 border-amber-500/30',
          icon: <Truck className="w-4 h-4 text-amber-400" />,
          label: 'Dispatched / In Transit'
        };
      case 'Accepted':
        return {
          bg: 'bg-blue-900/40 text-blue-300 border-blue-500/30',
          icon: <Clock className="w-4 h-4 text-blue-400" />,
          label: 'Harvest Scheduled & Accepted'
        };
      case 'Cancelled':
        return {
          bg: 'bg-rose-950/80 text-rose-300 border-rose-500/60',
          icon: <AlertCircle className="w-4 h-4 text-rose-400" />,
          label: 'Order Cancelled'
        };
      default:
        return {
          bg: 'bg-rose-900/40 text-rose-300 border-rose-500/30',
          icon: <Clock className="w-4 h-4 text-rose-400" />,
          label: 'Pending Farm Confirmation'
        };
    }
  };

  const getPaymentStatusBadge = (order) => {
    if (order.paymentStatus === 'Paid') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-950/60 text-emerald-300 border border-emerald-500/30">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          Payment Verified
        </span>
      );
    }
    if (order.paymentStatus === 'Rejected (Fake UTR)') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-950/90 text-rose-300 border border-rose-500/50">
          <AlertCircle className="w-3.5 h-3.5 text-rose-400" />
          Payment Rejected (Fake UTR)
        </span>
      );
    }
    if (order.paymentMethod === 'UPI') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-950/60 text-amber-300 border border-amber-500/30">
          <Clock className="w-3.5 h-3.5 text-amber-400" />
          UPI UTR Verification Pending
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-stone-800 text-stone-300 border border-stone-700">
        <CreditCard className="w-3.5 h-3.5 text-stone-400" />
        Cash on Delivery
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-[#0d1612] text-[#f7f4ed] pt-28 pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        {/* Customer Header Bar */}
        <div className="bg-[#14231b] border border-[#273d30] rounded-2xl p-6 sm:p-8 mb-8 shadow-xl flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1b2f24] border border-[#2e4c3a] text-xs font-medium text-amber-300 tracking-wider uppercase mb-3">
              <span>Rajasthan Organic Floriculture</span>
              <span>•</span>
              <span>{user?.accountType === 'wholesale' ? 'Florist / Wholesale Account' : 'Retail Member'}</span>
            </div>
            <h1 className="text-3xl font-serif text-[#faf7f2] tracking-wide">
              Welcome, {user?.name || 'Valued Patron'}
            </h1>
            <p className="text-sm text-stone-400 mt-1">
              Registered Phone: <span className="text-[#faf7f2] font-mono">{user?.phone}</span>
              {user?.businessName && (
                <span className="ml-3 text-amber-300">({user.businessName})</span>
              )}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/cart"
              className="px-4 py-2.5 rounded-xl bg-[#1b2f24] hover:bg-[#233c2e] border border-[#2e4c3a] text-sm font-medium text-[#faf7f2] transition-colors flex items-center gap-2"
            >
              <ShoppingBag className="w-4 h-4 text-amber-400" />
              <span>Cart</span>
            </Link>
            <button
              onClick={logout}
              className="px-4 py-2.5 rounded-xl bg-stone-900/60 hover:bg-stone-800 border border-stone-700/80 text-sm font-medium text-stone-300 hover:text-rose-400 transition-colors flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Global Alert Notification */}
        {reorderSuccessMsg && (
          <div className="mb-6 p-4 rounded-xl bg-emerald-950/80 border border-emerald-500/40 text-emerald-200 flex items-center justify-between shadow-lg">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
              <p className="text-sm font-medium">{reorderSuccessMsg}</p>
            </div>
            <Link
              to="/cart"
              className="text-xs font-semibold underline underline-offset-4 text-amber-300 hover:text-amber-200 ml-4 flex-shrink-0"
            >
              Proceed to Checkout &rarr;
            </Link>
          </div>
        )}

        {/* Orders Listing Section */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-serif text-[#faf7f2] flex items-center gap-2.5">
            <Package className="w-5 h-5 text-rose-400" />
            Your Fresh Rose Orders ({orders.length})
          </h2>
          <Link
            to="/track-order"
            className="text-xs text-amber-300 hover:text-amber-200 underline underline-offset-4 flex items-center gap-1"
          >
            <span>Live Tracking Desk</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="py-20 text-center">
            <div className="inline-block w-8 h-8 border-3 border-amber-400/20 border-t-amber-400 rounded-full animate-spin mb-3"></div>
            <p className="text-stone-400 text-sm">Retrieving your farm harvests...</p>
          </div>
        ) : error ? (
          <div className="p-6 rounded-2xl bg-rose-950/40 border border-rose-500/30 text-center">
            <AlertCircle className="w-8 h-8 text-rose-400 mx-auto mb-2" />
            <p className="text-rose-200 text-sm">{error}</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="p-12 rounded-2xl bg-[#14231b]/60 border border-[#273d30] text-center">
            <Package className="w-12 h-12 text-stone-500 mx-auto mb-4" />
            <h3 className="text-lg font-serif text-[#faf7f2] mb-1">No Orders Placed Yet</h3>
            <p className="text-stone-400 text-sm max-w-md mx-auto mb-6">
              You haven't placed an order with Sisodiya Farm Roses yet. Experience fresh 5:00 AM dawn-cut roses direct from our Dungarpur greenhouses.
            </p>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#8b1e3f] to-[#aa254e] text-white text-sm font-semibold shadow-lg hover:shadow-rose-900/40 transition-all"
            >
              <span>Explore Fresh Rose Harvest</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => {
              const status = getStatusBadge(order.status);
              const orderIdDisplay = order.orderId || `SFR-${order._id.slice(-6).toUpperCase()}`;
              const orderDate = new Date(order.createdAt).toLocaleDateString('en-IN', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              });

              return (
                <div
                  key={order._id}
                  className="bg-[#14231b] border border-[#273d30] hover:border-[#385945] rounded-2xl p-6 sm:p-7 transition-all shadow-lg"
                >
                  {/* Order Top Bar */}
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-5 border-b border-[#21382a] gap-4">
                    <div>
                      <div className="flex items-center gap-3">
                        <span className="text-lg font-serif font-bold text-[#faf7f2] tracking-wider">
                          #{orderIdDisplay}
                        </span>
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${status.bg}`}>
                          {status.icon}
                          <span>{status.label}</span>
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-stone-400 mt-1.5">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-stone-500" />
                          {orderDate}
                        </span>
                        <span>•</span>
                        <span className="capitalize">{order.orderType || 'Retail'} Order</span>
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center">
                      <span className="text-xs text-stone-400">Total Investment</span>
                      <span className={`text-2xl font-serif font-bold ${order.status === 'Cancelled' ? 'text-stone-400 line-through' : 'text-amber-300'}`}>
                        ₹{order.totalAmount}
                      </span>
                    </div>
                  </div>

                  {/* Red Alert Banner for Fake / Rejected UTR */}
                  {(order.paymentStatus === 'Rejected (Fake UTR)' || order.status === 'Cancelled') && (
                    <div className="my-4 p-3.5 rounded-xl bg-rose-950/80 border border-rose-500/60 text-rose-200 flex items-start gap-2.5 text-xs shadow-md">
                      <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold text-rose-100">
                          Order Cancelled: Payment UTR could not be verified in our bank records.
                        </p>
                        <p className="text-rose-300 mt-0.5">
                          Contact Farm Desk on WhatsApp if this is an error or to arrange genuine payment.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Items List */}
                  <div className="py-5 border-b border-[#21382a] space-y-3">
                    <p className="text-xs uppercase tracking-wider text-stone-400 font-medium">Harvest Items</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {order.items && order.items.map((item, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between p-3 rounded-xl bg-[#0e1813] border border-[#1e3427]"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-2.5 h-2.5 rounded-full bg-rose-500 flex-shrink-0" />
                            <div>
                              <p className="text-sm font-medium text-[#faf7f2]">{item.name}</p>
                              <p className="text-xs text-stone-400">Qty: {item.quantity} stem(s)/bunch</p>
                            </div>
                          </div>
                          <span className="text-sm font-medium text-stone-200">
                            ₹{item.price * item.quantity}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Payment & Delivery Information */}
                  <div className="pt-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div className="space-y-1.5 text-xs text-stone-300">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                        <span>
                          {order.address}, {order.city} - {order.pincode}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 pt-1">
                        {getPaymentStatusBadge(order)}
                        {order.utrNumber && (
                          <span className="text-stone-400 font-mono text-[11px]">
                            UTR: {order.utrNumber}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Action Controls */}
                    <div className="flex items-center gap-3">
                      <Link
                        to={`/track-order?orderId=${orderIdDisplay}&phone=${order.phone}`}
                        className="px-4 py-2 rounded-xl bg-[#1b2f24] hover:bg-[#264132] border border-[#2e4c3a] text-xs font-medium text-[#faf7f2] transition-colors"
                      >
                        Live Status
                      </Link>
                      <button
                        onClick={() => handleReorder(order)}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#8b1e3f] to-[#aa254e] hover:from-[#9c2246] hover:to-[#bd2a57] text-white text-xs font-semibold flex items-center gap-1.5 shadow transition-all"
                      >
                        <RotateCw className="w-3.5 h-3.5" />
                        <span>Reorder</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyOrders;
