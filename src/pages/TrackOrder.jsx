import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { 
  Search, 
  Package, 
  Clock, 
  CheckCircle2, 
  Truck, 
  MapPin, 
  Phone, 
  ShieldCheck, 
  AlertCircle, 
  MessageCircle, 
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { trackOrderPublic } from '../services/api';
import { farmConfig } from '../config/farmConfig';

const ORDER_STEPS = [
  { key: 'Pending', label: 'Order Placed', sublabel: 'Awaiting Farm Review' },
  { key: 'Accepted', label: 'Accepted by Grower', sublabel: 'Scheduled for 5:00 AM Cut' },
  { key: 'Dispatched', label: 'Dispatched in Transit', sublabel: 'Cold-chain Protected Stems' },
  { key: 'Delivered', label: 'Delivered Fresh', sublabel: 'Received by Customer' }
];

const TrackOrder = () => {
  const [searchParams] = useSearchParams();
  const [orderIdInput, setOrderIdInput] = useState(searchParams.get('orderId') || '');
  const [phoneInput, setPhoneInput] = useState(searchParams.get('phone') || '');
  
  const [orderData, setOrderData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchStatus = async (id, ph) => {
    if (!id || !ph) return;
    setLoading(true);
    setError(null);
    try {
      const data = await trackOrderPublic({ orderId: id.trim(), phone: ph.trim() });
      setOrderData(data);
    } catch (err) {
      setError(err.message || 'Unable to locate order. Please check your Order ID and 10-digit phone number.');
      setOrderData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const qOrderId = searchParams.get('orderId');
    const qPhone = searchParams.get('phone');
    if (qOrderId && qPhone) {
      fetchStatus(qOrderId, qPhone);
    }
  }, [searchParams]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!orderIdInput.trim()) {
      setError('Please provide your Order ID (e.g. SFR-123456).');
      return;
    }
    if (!phoneInput.trim() || phoneInput.trim().replace(/\D/g, '').length < 10) {
      setError('Please enter the 10-digit phone number used during checkout.');
      return;
    }
    fetchStatus(orderIdInput, phoneInput);
  };

  const getStepStatus = (stepKey, currentStatus) => {
    const statusOrder = ['Pending', 'Accepted', 'Dispatched', 'Delivered'];
    const currentIndex = statusOrder.indexOf(currentStatus);
    const stepIndex = statusOrder.indexOf(stepKey);

    if (stepIndex < currentIndex) return 'completed';
    if (stepIndex === currentIndex) return 'current';
    return 'upcoming';
  };

  return (
    <div className="min-h-screen bg-[#0d1612] text-[#f7f4ed] pt-28 pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#14231b] border border-[#273d30] text-amber-300 text-xs font-semibold uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Farm-to-Door Transparency</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-serif text-[#faf7f2] tracking-wide mb-3">
            Live Order Tracking
          </h1>
          <p className="text-stone-400 text-sm max-w-lg mx-auto">
            Track your fresh morning rose harvest from our Dungarpur greenhouses right up to your doorstep.
          </p>
        </div>

        {/* Search Form Card */}
        <div className="bg-[#14231b] border border-[#273d30] rounded-2xl p-6 sm:p-8 mb-8 shadow-xl">
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
            <div className="sm:col-span-5">
              <label className="block text-xs uppercase tracking-wider text-stone-300 font-semibold mb-2">
                Order ID
              </label>
              <div className="relative">
                <Package className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                <input
                  type="text"
                  placeholder="e.g. SFR-ABC123"
                  value={orderIdInput}
                  onChange={(e) => setOrderIdInput(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#0e1813] border border-[#22382b] focus:border-amber-400/70 focus:outline-none text-sm text-[#faf7f2] uppercase placeholder-stone-500 font-mono"
                  required
                />
              </div>
            </div>

            <div className="sm:col-span-4">
              <label className="block text-xs uppercase tracking-wider text-stone-300 font-semibold mb-2">
                Contact Phone
              </label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                <input
                  type="tel"
                  placeholder="10-digit mobile"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#0e1813] border border-[#22382b] focus:border-amber-400/70 focus:outline-none text-sm text-[#faf7f2] placeholder-stone-500 font-mono"
                  required
                />
              </div>
            </div>

            <div className="sm:col-span-3">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#8b1e3f] to-[#aa254e] hover:from-[#9c2246] hover:to-[#bd2a57] text-white font-semibold text-sm shadow-lg hover:shadow-rose-900/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                    <span>Searching...</span>
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4" />
                    <span>Track Order</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {error && (
            <div className="mt-4 p-3.5 rounded-xl bg-rose-950/60 border border-rose-500/30 flex items-center gap-2.5 text-xs text-rose-200">
              <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Order Details Display */}
        {orderData && (
          <div className="bg-[#14231b] border border-[#273d30] rounded-2xl p-6 sm:p-8 shadow-2xl space-y-8 animate-fadeIn">
            {/* Header Status Card */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-6 border-b border-[#21382a] gap-4">
              <div>
                <span className="text-xs font-mono uppercase tracking-wider text-amber-300">
                  {orderData.orderType || 'Retail'} Harvest Order
                </span>
                <h2 className="text-2xl font-serif font-bold text-[#faf7f2] mt-0.5">
                  #{orderData.orderId || orderData._id.slice(-6).toUpperCase()}
                </h2>
                <p className="text-xs text-stone-400 mt-1">
                  Recipient: <span className="text-[#faf7f2] font-medium">{orderData.customerName}</span>
                </p>
              </div>

              <div className="sm:text-right">
                <span className="text-xs text-stone-400">Order Placed On</span>
                <p className="text-sm text-[#faf7f2] font-medium">
                  {new Date(orderData.createdAt).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric'
                  })}
                </p>
                <div className="mt-2">
                  {orderData.paymentStatus === 'Paid' ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-950/70 text-emerald-300 border border-emerald-500/30">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                      Payment Verified
                    </span>
                  ) : orderData.paymentStatus === 'Rejected (Fake UTR)' ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-950/90 text-rose-300 border border-rose-500/60">
                      <AlertCircle className="w-3.5 h-3.5 text-rose-400" />
                      Payment Rejected (Fake UTR)
                    </span>
                  ) : orderData.paymentMethod === 'UPI' ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-amber-950/60 text-amber-300 border border-amber-500/30">
                      <Clock className="w-3.5 h-3.5 text-amber-400" />
                      UPI UTR Verification Pending
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-stone-800 text-stone-300 border border-stone-700">
                      Cash on Delivery
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Red Alert Banner for Fake / Rejected UTR */}
            {(orderData.paymentStatus === 'Rejected (Fake UTR)' || orderData.status === 'Cancelled') && (
              <div className="p-4 sm:p-5 rounded-2xl bg-rose-950/80 border-2 border-rose-500/70 text-rose-100 flex items-start gap-3.5 shadow-xl">
                <AlertCircle className="w-6 h-6 text-rose-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h3 className="font-serif font-bold text-base text-rose-100">
                    Order Cancelled: Payment UTR could not be verified in our bank records.
                  </h3>
                  <p className="text-xs sm:text-sm text-rose-200">
                    The transaction ID / UTR submitted with this order could not be authenticated against our farm bank account. Contact Farm Desk on WhatsApp if this is an error or to arrange genuine payment.
                  </p>
                </div>
              </div>
            )}

            {/* Stepper Progress */}
            <div>
              <p className="text-xs uppercase tracking-wider text-stone-400 font-semibold mb-6">
                Harvest & Dispatch Pipeline
              </p>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 relative">
                {ORDER_STEPS.map((step, idx) => {
                  const state = getStepStatus(step.key, orderData.status);
                  const isCompleted = state === 'completed';
                  const isCurrent = state === 'current';

                  return (
                    <div
                      key={step.key}
                      className={`p-4 rounded-xl border transition-all ${
                        isCurrent
                          ? 'bg-[#1c3024] border-amber-400/60 shadow-lg ring-1 ring-amber-400/30'
                          : isCompleted
                          ? 'bg-[#0f1d15] border-emerald-500/40 text-stone-300'
                          : 'bg-[#0d1612]/50 border-stone-800 text-stone-500'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        {isCompleted ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                        ) : isCurrent ? (
                          <div className="w-4 h-4 rounded-full border-2 border-amber-400 border-t-transparent animate-spin flex-shrink-0" />
                        ) : (
                          <div className="w-4 h-4 rounded-full border border-stone-600 flex-shrink-0" />
                        )}
                        <span className="text-xs font-mono font-bold">0{idx + 1}</span>
                      </div>
                      <h4 className={`text-sm font-semibold mb-0.5 ${isCurrent ? 'text-amber-300' : isCompleted ? 'text-[#faf7f2]' : 'text-stone-400'}`}>
                        {step.label}
                      </h4>
                      <p className="text-[11px] text-stone-400 leading-tight">
                        {step.sublabel}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Order Items & Destination Summary */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-4 border-t border-[#21382a]">
              <div className="md:col-span-7 space-y-3">
                <p className="text-xs uppercase tracking-wider text-stone-400 font-semibold">
                  Items in this Harvest
                </p>
                <div className="space-y-2">
                  {orderData.items && orderData.items.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-3 rounded-xl bg-[#0e1813] border border-[#1e3427]"
                    >
                      <div>
                        <p className="text-sm font-medium text-[#faf7f2]">{item.name}</p>
                        <p className="text-xs text-stone-400">Qty: {item.quantity} stem(s)/bunch</p>
                      </div>
                      <span className="text-sm font-semibold text-amber-300">
                        ₹{item.price * item.quantity}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between pt-2 px-1 text-sm font-medium">
                  <span className="text-stone-300">Total Order Amount</span>
                  <span className="text-lg font-serif font-bold text-amber-300">
                    ₹{orderData.totalAmount}
                  </span>
                </div>
              </div>

              <div className="md:col-span-5 space-y-4">
                <div className="p-4 rounded-xl bg-[#0e1813] border border-[#1e3427] space-y-2">
                  <p className="text-xs uppercase tracking-wider text-stone-400 font-semibold">
                    Delivery Destination
                  </p>
                  <div className="flex items-start gap-2.5 text-xs text-stone-300">
                    <MapPin className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-[#faf7f2]">{orderData.customerName}</p>
                      <p>{orderData.address}</p>
                      <p>{orderData.city} - {orderData.pincode}</p>
                    </div>
                  </div>
                </div>

                {/* Direct Farm WhatsApp Assistance */}
                <div className="p-4 rounded-xl bg-[#1a2c20] border border-[#2e4c3a] text-xs">
                  <p className="font-semibold text-amber-300 mb-1 flex items-center gap-1.5">
                    <MessageCircle className="w-4 h-4 text-emerald-400" />
                    Need an update or have special handling instructions?
                  </p>
                  <p className="text-stone-300 text-[11px] mb-3">
                    Connect directly with the farm manager via WhatsApp with your Order ID #{orderData.orderId || orderData._id.slice(-6).toUpperCase()}.
                  </p>
                  {farmConfig.whatsappNumber ? (
                    <a
                      href={`https://wa.me/${farmConfig.whatsappNumber}?text=${encodeURIComponent(
                        `Namaste Sisodiya Farm Roses, inquiring about my order #${orderData.orderId || orderData._id.slice(-6).toUpperCase()}`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Chat on WhatsApp</span>
                    </a>
                  ) : (
                    <span className="text-stone-400 italic">WhatsApp support line updating soon.</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TrackOrder;
