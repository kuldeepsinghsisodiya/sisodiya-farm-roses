import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Trash2, 
  Plus, 
  Minus, 
  ArrowRight, 
  ShoppingBag, 
  Sparkles, 
  Calendar, 
  MessageCircle, 
  Truck, 
  ShieldCheck, 
  CheckCircle2,
  Tag,
  QrCode,
  CreditCard,
  Smartphone,
  Copy,
  Check,
  ExternalLink,
  AlertCircle,
  IndianRupee,
  Lock,
  UserCheck,
  LogIn
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Badge } from '../components/common/Badge';
import { 
  submitOrder, 
  getPaymentConfig, 
  createRazorpayOrder, 
  verifyRazorpayPayment 
} from '../services/api';
import { farmConfig, getWhatsAppUrl } from '../config/farmConfig';

export const CartPage = () => {
  const navigate = useNavigate();
  const {
    cartItems,
    updateQuantity,
    removeFromCart,
    clearCart,
    subtotal,
    freeShippingThreshold,
    shippingFee,
    total,
    couponCode,
    discountAmount,
    applyCoupon,
    removeCoupon,
    couponError,
    deliveryDate,
    setDeliveryDate,
    showToast
  } = useCart();
  const { user, isAuthenticated } = useAuth();

  const [inputCoupon, setInputCoupon] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryCity, setDeliveryCity] = useState(farmConfig.city || 'Dungarpur');
  const [deliveryPincode, setDeliveryPincode] = useState(farmConfig.pincode || '314001');
  const [giftNote, setGiftNote] = useState('');

  // Auto pre-fill if logged in customer
  useEffect(() => {
    if (user) {
      if (user.name) setRecipientName(user.name);
      if (user.phone) setRecipientPhone(user.phone);
      if (user.email) setRecipientEmail(user.email);
      if (user.savedAddress?.street) setDeliveryAddress(user.savedAddress.street);
      if (user.savedAddress?.city) setDeliveryCity(user.savedAddress.city);
      if (user.savedAddress?.pincode) setDeliveryPincode(user.savedAddress.pincode);
    }
  }, [user]);

  // Payment States
  const [paymentMethod, setPaymentMethod] = useState('UPI'); // 'UPI' | 'Razorpay' | 'COD'
  const [utrNumber, setUtrNumber] = useState('');
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [razorpayConfig, setRazorpayConfig] = useState({ razorpayEnabled: false, keyId: null });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Active UPI coordinates
  const activeUpiId = farmConfig.upiId || (farmConfig.phone ? `${farmConfig.phone}@upi` : 'sisodiyafarm@upi');
  const activeUpiName = farmConfig.upiName || farmConfig.upiPayeeName || 'Sisodiya Farm Roses';

  // Dynamic UPI Payment Deep-Link
  const upiPaymentUri = `upi://pay?pa=${activeUpiId}&pn=${encodeURIComponent(activeUpiName)}&am=${total}&cu=INR&tn=${encodeURIComponent('Sisodiya Farm Roses Order')}`;
  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=8&data=${encodeURIComponent(upiPaymentUri)}`;

  const amountNeeded = freeShippingThreshold - subtotal;
  const progressToFreeShipping = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));

  // Check Razorpay config on mount
  useEffect(() => {
    getPaymentConfig()
      .then((cfg) => {
        if (cfg) setRazorpayConfig(cfg);
      })
      .catch(() => {});
  }, []);

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    if (inputCoupon) {
      applyCoupon(inputCoupon);
      setInputCoupon('');
    }
  };

  const handleCopyUpiId = () => {
    navigator.clipboard.writeText(activeUpiId);
    setCopiedUpi(true);
    showToast(`Copied UPI ID: ${activeUpiId}`);
    setTimeout(() => setCopiedUpi(false), 3000);
  };

  // Helper to load Razorpay standard checkout script dynamically
  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  // -----------------------------------------------------------------
  // 1. RAZORPAY CHECKOUT HANDLER
  // -----------------------------------------------------------------
  const handleRazorpayCheckout = async () => {
    if (cartItems.length === 0) return;
    if (!recipientName || !recipientPhone || !deliveryAddress) {
      showToast('Please fill in recipient delivery details first.', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      const isScriptLoaded = await loadRazorpayScript();
      if (!isScriptLoaded) {
        throw new Error('Could not load Razorpay SDK. Please use UPI Instant Pay (Zero Fee).');
      }

      const receipt = `sfr_rcpt_${Date.now()}`;
      const orderRes = await createRazorpayOrder({
        amount: total,
        receipt,
        notes: { recipient: recipientName, phone: recipientPhone },
      });

      if (!orderRes || !orderRes.order) {
        throw new Error(orderRes?.message || 'Failed to initialize payment gateway.');
      }

      const { order, keyId } = orderRes;

      const options = {
        key: keyId,
        amount: order.amount,
        currency: order.currency || 'INR',
        name: 'Sisodiya Farm Roses',
        description: 'Dawn-Cut Fresh Red Roses Order',
        order_id: order.id,
        prefill: {
          name: recipientName,
          contact: recipientPhone,
        },
        theme: {
          color: '#8B1E3F',
        },
        handler: async function (response) {
          try {
            // Verify signature on backend
            await verifyRazorpayPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });

            // Format items for database
            const formattedItems = cartItems.map((item) => ({
              product: item.product.id || item.product._id,
              name: item.product.name,
              quantity: item.quantity,
              price: item.product.price,
              unit: item.product.unit || 'stems',
              stemLength: item.stemLength || 'Standard',
            }));

            const backendPayload = {
              userId: user?.id || user?._id || null,
              customerName: recipientName,
              phone: recipientPhone,
              email: recipientEmail || user?.email || '',
              address: deliveryAddress,
              city: deliveryCity,
              pincode: deliveryPincode,
              orderType: 'retail',
              items: formattedItems,
              totalAmount: total,
              paymentMethod: 'Razorpay',
              paymentStatus: 'Paid',
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              deliveryDate,
              notes: giftNote ? `Gift note: ${giftNote}` : '',
            };

            const apiResponse = await submitOrder(backendPayload);
            const generatedOrderId = apiResponse?.data?.orderId || `SFR-${Math.floor(100000 + Math.random() * 900000)}`;

            sessionStorage.setItem('sisodiya_latest_order', JSON.stringify({
              orderId: generatedOrderId,
              items: [...cartItems],
              subtotal,
              discountAmount,
              shippingFee,
              total,
              deliveryDate,
              paymentMethod: 'Razorpay',
              paymentStatus: 'Paid',
              razorpayPaymentId: response.razorpay_payment_id,
              recipient: {
                name: recipientName,
                phone: recipientPhone,
                address: deliveryAddress,
                city: deliveryCity,
                pincode: deliveryPincode,
                giftNote,
              },
              createdAt: new Date().toISOString(),
            }));

            clearCart();
            showToast('Payment successful! Order confirmed.');
            navigate('/order-confirmation');
          } catch (err) {
            showToast(`Verification error: ${err.message}`, 'error');
          } finally {
            setIsSubmitting(false);
          }
        },
        modal: {
          ondismiss: function () {
            setIsSubmitting(false);
            showToast('Razorpay checkout window closed.', 'error');
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      setIsSubmitting(false);
      showToast(error.message || 'Payment initiation failed', 'error');
    }
  };

  // -----------------------------------------------------------------
  // 2. UPI INSTANT PAY OR CASH ON DELIVERY CHECKOUT
  // -----------------------------------------------------------------
  const handleStandardCheckout = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (cartItems.length === 0) return;
    if (!recipientName || !recipientPhone || !deliveryAddress) {
      showToast('Please fill in recipient delivery details.', 'error');
      return;
    }

    // If UPI chosen, ensure UTR Number is strictly 12 numeric digits
    const cleanUtr = utrNumber.trim();
    if (paymentMethod === 'UPI') {
      if (!cleanUtr) {
        showToast('Please enter your 12-digit UPI Transaction ID / UTR Number after completing payment.', 'error');
        return;
      }
      if (!/^\d{12}$/.test(cleanUtr)) {
        showToast('Invalid UTR number. Must be exactly 12 numeric digits from your UPI payment app.', 'error');
        return;
      }
    }

    setIsSubmitting(true);

    const formattedItems = cartItems.map((item) => ({
      product: item.product.id || item.product._id,
      name: item.product.name,
      quantity: item.quantity,
      price: item.product.price,
      unit: item.product.unit || 'stems',
      stemLength: item.stemLength || 'Standard',
    }));

    const backendPayload = {
      userId: user?.id || user?._id || null,
      customerName: recipientName,
      phone: recipientPhone,
      email: recipientEmail || user?.email || '',
      address: deliveryAddress,
      city: deliveryCity,
      pincode: deliveryPincode,
      orderType: 'retail',
      items: formattedItems,
      totalAmount: total,
      paymentMethod: paymentMethod === 'UPI' ? 'UPI' : 'COD',
      paymentStatus: paymentMethod === 'UPI' ? 'Pending Verification' : 'COD',
      utrNumber: paymentMethod === 'UPI' ? cleanUtr : '',
      deliveryDate,
      notes: giftNote ? `Gift note: ${giftNote}` : '',
    };

    let generatedOrderId = `SFR-${Math.floor(100000 + Math.random() * 900000)}`;

    try {
      const apiResponse = await submitOrder(backendPayload);
      if (apiResponse && apiResponse.data && apiResponse.data.orderId) {
        generatedOrderId = apiResponse.data.orderId;
      }
      showToast(paymentMethod === 'UPI' ? 'UPI order placed! Verification pending.' : 'Order saved to farm database!');
    } catch (apiErr) {
      setIsSubmitting(false);
      showToast(apiErr.message || 'Failed to place order. Please check details.', 'error');
      return;
    }

    const orderData = {
      orderId: generatedOrderId,
      items: [...cartItems],
      subtotal,
      discountAmount,
      shippingFee,
      total,
      deliveryDate,
      paymentMethod: paymentMethod === 'UPI' ? 'UPI' : 'COD',
      paymentStatus: paymentMethod === 'UPI' ? 'Pending Verification' : 'COD',
      utrNumber: paymentMethod === 'UPI' ? cleanUtr : '',
      recipient: {
        name: recipientName,
        phone: recipientPhone,
        address: deliveryAddress,
        city: deliveryCity,
        pincode: deliveryPincode,
        giftNote
      },
      createdAt: new Date().toISOString()
    };

    sessionStorage.setItem('sisodiya_latest_order', JSON.stringify(orderData));
    clearCart();
    setIsSubmitting(false);
    navigate('/order-confirmation');
  };

  // Unified submit router
  const handlePrimaryCheckout = (e) => {
    e.preventDefault();
    if (paymentMethod === 'Razorpay') {
      handleRazorpayCheckout();
    } else {
      handleStandardCheckout(e);
    }
  };

  const handleWhatsAppOrder = () => {
    if (cartItems.length === 0) return;

    let msg = `*Order Confirmation Request - Sisodiya Farm Roses*\n`;
    msg += `*Harvest & Dispatch Date:* ${deliveryDate}\n`;
    msg += `*Recipient:* ${recipientName || '[Provided on WhatsApp]'}\n`;
    msg += `*City:* ${deliveryCity}\n`;
    msg += `*Payment Mode:* ${paymentMethod} ${paymentMethod === 'UPI' && utrNumber ? `(UTR: ${utrNumber})` : ''}\n\n`;
    msg += `*Items:*\n`;
    cartItems.forEach((item, idx) => {
      msg += `${idx + 1}. ${item.product.name} (${item.stemLength}) × ${item.quantity} = ₹${(item.product.price * item.quantity).toLocaleString('en-IN')}\n`;
    });
    msg += `\n*Total Amount:* ₹${total.toLocaleString('en-IN')}\n`;
    if (giftNote) msg += `*Gift Note:* "${giftNote}"\n`;
    msg += `\nPlease confirm harvest block reservation.`;

    window.open(getWhatsAppUrl(msg), '_blank');
  };

  if (cartItems.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-6">
        <div className="w-20 h-20 rounded-full bg-[#f4eee1] text-[#8B1E3F] flex items-center justify-center mx-auto">
          <ShoppingBag className="w-10 h-10" />
        </div>
        <div className="space-y-2">
          <h1 className="font-serif text-3xl font-bold text-[#14281D]">
            Your Fresh Rose Basket is Empty
          </h1>
          <p className="text-sm text-[#7f634b] max-w-md mx-auto">
            Today's morning cut of fresh Rajasthan red roses is available in limited quantities. Select an arrangement to reserve your stems.
          </p>
        </div>
        <div>
          <Link
            to="/shop"
            className="inline-block bg-[#8B1E3F] hover:bg-[#9F1239] text-white px-8 py-3.5 rounded-full text-xs font-semibold uppercase tracking-wider transition shadow-lg hover:scale-105"
          >
            Explore Today's Harvest
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#c59231]/30 pb-4">
        <div>
          <Badge variant="rose">Direct From Farm</Badge>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#14281D] mt-1">
            Review Your Basket & Delivery
          </h1>
        </div>
        <Link
          to="/shop"
          className="text-xs text-[#8B1E3F] hover:underline font-semibold"
        >
          ← Continue browsing roses
        </Link>
      </div>

      {/* Free shipping progress bar */}
      <div className="bg-[#FAF7F2] p-4 rounded-2xl border border-[#c59231]/30 text-xs">
        {amountNeeded > 0 ? (
          <p className="text-[#68513e]">
            Add <span className="font-bold text-[#8B1E3F]">₹{amountNeeded.toLocaleString('en-IN')}</span> more to qualify for <strong className="text-[#14281D]">FREE Express Dispatch</strong>.
          </p>
        ) : (
          <p className="text-emerald-800 font-semibold flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#c59231]" />
            Your order qualifies for FREE Farm-Direct Express Delivery across Rajasthan & North India!
          </p>
        )}
        <div className="w-full bg-[#decab1]/60 h-2 rounded-full mt-2 overflow-hidden">
          <div
            className="bg-[#8B1E3F] h-full transition-all duration-300"
            style={{ width: `${progressToFreeShipping}%` }}
          />
        </div>
      </div>

      {/* Main Grid: Left Items & Shipping, Right Order Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Items List & Delivery Form */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Items Card */}
          <div className="bg-white p-6 rounded-3xl border border-[#c59231]/30 shadow-sm divide-y divide-[#f4eee1]">
            <h2 className="font-serif text-lg font-bold text-[#14281D] pb-4">
              Harvested Stems in Your Basket
            </h2>

            {cartItems.map((item, idx) => (
              <div key={`${item.product.id}-${item.stemLength}-${idx}`} className="py-4 flex gap-4 items-center">
                <img
                  src={item.product.images[0]}
                  alt={item.product.name}
                  className="w-20 h-20 sm:w-24 sm:h-24 object-cover rounded-xl border border-[#c59231]/30 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-serif font-bold text-sm sm:text-base text-[#14281D]">
                        {item.product.name}
                      </h3>
                      <p className="text-xs text-[#7f634b]">
                        Stem Length: <span className="font-medium text-[#14281D]">{item.stemLength}</span>
                      </p>
                      <p className="text-xs text-[#9b7b5b]">
                        Stems: {item.product.stems} stems
                      </p>
                    </div>

                    <p className="font-serif font-bold text-sm sm:text-base text-[#8B1E3F]">
                      ₹{(item.product.price * item.quantity).toLocaleString('en-IN')}
                    </p>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center border border-[#decab1] rounded-lg bg-[#FAF7F2]">
                      <button
                        onClick={() => updateQuantity(item.product.id, item.stemLength, item.quantity - 1)}
                        className="p-1.5 text-[#68513e] hover:text-[#8B1E3F] transition"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3 text-xs font-bold text-[#14281D]">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.product.id, item.stemLength, item.quantity + 1)}
                        className="p-1.5 text-[#68513e] hover:text-[#8B1E3F] transition"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      onClick={() => removeFromCart(item.product.id, item.stemLength)}
                      className="text-xs text-stone-400 hover:text-red-600 transition flex items-center gap-1"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Delivery Details Form */}
          <div className="bg-white p-6 rounded-3xl border border-[#c59231]/30 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-2 border-b border-[#decab1]/40 gap-2">
              <h2 className="font-serif text-lg font-bold text-[#14281D] flex items-center gap-2">
                <Truck className="w-5 h-5 text-[#8B1E3F]" />
                <span>Delivery & Recipient Information</span>
              </h2>

              {isAuthenticated && user ? (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                  <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Logged in as <strong>{user.name}</strong></span>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-xs text-stone-600">
                  <span>Guest Checkout</span>
                  <span>•</span>
                  <Link
                    to="/login?redirect=/cart"
                    className="text-[#8B1E3F] hover:text-[#5c0e25] font-semibold underline underline-offset-2 flex items-center gap-1"
                  >
                    <LogIn className="w-3 h-3" />
                    <span>Sign in to auto-fill</span>
                  </Link>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-[#14281D] mb-1">
                  Recipient Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Vikramaditya Rathore"
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  className="w-full bg-[#FAF7F2] border border-[#c59231]/30 rounded-xl p-2.5 focus:outline-none focus:border-[#8B1E3F]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#14281D] mb-1">
                  Delivery Contact Phone *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="e.g. 98765 43210"
                  value={recipientPhone}
                  onChange={(e) => setRecipientPhone(e.target.value)}
                  className="w-full bg-[#FAF7F2] border border-[#c59231]/30 rounded-xl p-2.5 focus:outline-none focus:border-[#8B1E3F]"
                />
              </div>
            </div>

            <div className="text-xs">
              <label className="block font-semibold text-[#14281D] mb-1">
                Full Delivery Street Address *
              </label>
              <textarea
                rows="2"
                required
                placeholder="House / Villa No., Street, Landmark, Area..."
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                className="w-full bg-[#FAF7F2] border border-[#c59231]/30 rounded-xl p-2.5 focus:outline-none focus:border-[#8B1E3F]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-[#14281D] mb-1">
                  City (Rajasthan / North India)
                </label>
                <input
                  type="text"
                  value={deliveryCity}
                  onChange={(e) => setDeliveryCity(e.target.value)}
                  placeholder="Dungarpur, Udaipur, Jaipur..."
                  className="w-full bg-[#FAF7F2] border border-[#c59231]/30 rounded-xl p-2.5 focus:outline-none focus:border-[#8B1E3F]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#14281D] mb-1">
                  6-Digit Postal PIN Code
                </label>
                <input
                  type="text"
                  maxLength="6"
                  value={deliveryPincode}
                  onChange={(e) => setDeliveryPincode(e.target.value.replace(/\D/g, ''))}
                  placeholder="e.g. 314001"
                  className="w-full bg-[#FAF7F2] border border-[#c59231]/30 rounded-xl p-2.5 focus:outline-none focus:border-[#8B1E3F]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#14281D] mb-1">
                  Preferred Harvest & Delivery Date
                </label>
                <input
                  type="date"
                  value={deliveryDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                  className="w-full bg-[#FAF7F2] border border-[#c59231]/30 rounded-xl p-2.5 focus:outline-none focus:border-[#8B1E3F]"
                />
              </div>
            </div>

            <div className="text-xs pt-2">
              <label className="block font-semibold text-[#14281D] mb-1">
                Complimentary Gift Card Message (Optional)
              </label>
              <textarea
                rows="2"
                value={giftNote}
                onChange={(e) => setGiftNote(e.target.value)}
                placeholder="Write a personalized message to be printed on our gold-embossed farm card..."
                className="w-full bg-[#FAF7F2] border border-[#c59231]/30 rounded-xl p-2.5 focus:outline-none focus:border-[#8B1E3F]"
              />
            </div>

            {/* ------------------------------------------------------------- */}
            {/* PAYMENT METHOD SELECTOR (GENUINE PAYMENT SYSTEM) */}
            {/* ------------------------------------------------------------- */}
            <div className="pt-6 border-t border-[#f4eee1] space-y-4">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-[#14281D] uppercase tracking-wider">
                  Select Genuine Payment Mode:
                </label>
                <span className="text-[11px] text-emerald-800 font-semibold flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> Direct to Farm Account
                </span>
              </div>

              <div className="space-y-3">
                
                {/* OPTION A: UPI INSTANT PAY */}
                <div
                  onClick={() => setPaymentMethod('UPI')}
                  className={`p-4 sm:p-5 rounded-2xl border-2 cursor-pointer transition-all ${
                    paymentMethod === 'UPI'
                      ? 'bg-emerald-50/70 border-emerald-600 shadow-md ring-1 ring-emerald-500'
                      : 'bg-[#FAF7F2] border-[#c59231]/30 hover:border-emerald-500'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="UPI"
                        checked={paymentMethod === 'UPI'}
                        onChange={() => setPaymentMethod('UPI')}
                        className="w-4 h-4 accent-emerald-700 cursor-pointer"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <Smartphone className="w-4 h-4 text-emerald-800" />
                          <span className="font-serif font-bold text-sm text-[#14281D]">
                            UPI Instant Pay (Zero Convenience Fee)
                          </span>
                        </div>
                        <p className="text-[11px] text-[#68513e] mt-0.5">
                          Google Pay • PhonePe • Paytm • BHIM • Any Bank UPI App
                        </p>
                      </div>
                    </div>

                    <Badge variant="emerald" className="text-[10px]">Zero Fee</Badge>
                  </div>

                  {/* Expanded UPI Details and Dynamic QR Code */}
                  {paymentMethod === 'UPI' && (
                    <div className="mt-4 pt-4 border-t border-emerald-200/80 space-y-4 animate-fade-in">
                      
                      {/* Dynamic Scannable QR Code and Transfer Coordinates */}
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center bg-white p-4 rounded-xl border border-emerald-300 shadow-sm">
                        
                        {/* QR Code Container */}
                        <div className="sm:col-span-5 flex flex-col items-center justify-center text-center">
                          <div className="p-2 bg-white rounded-xl border-2 border-emerald-700 shadow-md">
                            <img
                              src={qrImageUrl}
                              alt="Scan to pay via UPI"
                              className="w-40 h-40 sm:w-44 sm:h-44 object-contain rounded"
                            />
                          </div>
                          <span className="text-[10px] text-emerald-900 font-bold mt-1.5 uppercase tracking-wider">
                            Scan with Any UPI App
                          </span>
                        </div>

                        {/* Payee Info & Deep Link */}
                        <div className="sm:col-span-7 space-y-2.5 text-xs text-left">
                          <div>
                            <span className="text-[10px] text-[#7f634b] uppercase font-semibold block">
                              Farm Payee Name:
                            </span>
                            <span className="font-serif font-bold text-sm text-[#14281D]">
                              {activeUpiName}
                            </span>
                          </div>

                          <div>
                            <span className="text-[10px] text-[#7f634b] uppercase font-semibold block">
                              Farm UPI ID:
                            </span>
                            <div className="flex items-center gap-2 mt-0.5">
                              <code className="font-mono bg-emerald-50 px-2 py-1 rounded text-emerald-950 font-bold border border-emerald-300 text-xs">
                                {activeUpiId}
                              </code>
                              <button
                                type="button"
                                onClick={handleCopyUpiId}
                                className="p-1 rounded bg-[#FAF7F2] hover:bg-emerald-100 text-emerald-800 border border-emerald-300 transition"
                                title="Copy UPI ID"
                              >
                                {copiedUpi ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                              </button>
                            </div>
                          </div>

                          <div>
                            <span className="text-[10px] text-[#7f634b] uppercase font-semibold block">
                              Amount to Pay:
                            </span>
                            <span className="font-serif text-lg font-bold text-[#8B1E3F]">
                              ₹{total.toLocaleString('en-IN')}
                            </span>
                          </div>

                          {/* Mobile Direct Deep-Link Button */}
                          <div className="pt-1">
                            <a
                              href={upiPaymentUri}
                              className="inline-flex items-center gap-1.5 bg-emerald-800 hover:bg-emerald-900 text-white px-3.5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition shadow-sm"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span>Open in UPI App (GPay / PhonePe)</span>
                            </a>
                          </div>
                        </div>

                      </div>

                      {/* 12-Digit UTR Number Input */}
                      <div className="bg-white p-3.5 sm:p-4 rounded-xl border-2 border-emerald-600/70 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <label className="block text-xs font-bold text-emerald-950">
                            Enter 12-Digit UPI Transaction ID / UTR Number *
                          </label>
                          <span className="text-[10px] text-emerald-800 font-semibold">Mandatory for verification</span>
                        </div>
                        <input
                          type="text"
                          maxLength="16"
                          value={utrNumber}
                          onChange={(e) => setUtrNumber(e.target.value.replace(/[^0-9a-zA-Z]/g, ''))}
                          placeholder="e.g. 432109876543 (from UPI confirmation screen)"
                          className="w-full bg-[#FAF7F2] border-2 border-emerald-600 rounded-lg p-2.5 text-xs font-mono font-bold text-emerald-950 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                        <p className="text-[11px] text-[#68513e] leading-relaxed">
                          ℹ️ After you complete the transfer in GPay, PhonePe, or Paytm, copy the 12-digit <strong>UPI Ref / UTR Number</strong> from your payment receipt and paste it here. Our farm manager verifies it before cutting your roses.
                        </p>
                      </div>

                    </div>
                  )}
                </div>

                {/* OPTION B: RAZORPAY ONLINE GATEWAY */}
                <div
                  onClick={() => {
                    if (razorpayConfig.razorpayEnabled) {
                      setPaymentMethod('Razorpay');
                    }
                  }}
                  className={`p-4 sm:p-5 rounded-2xl border-2 transition-all ${
                    !razorpayConfig.razorpayEnabled
                      ? 'bg-stone-50 border-stone-200 opacity-75 cursor-not-allowed'
                      : paymentMethod === 'Razorpay'
                      ? 'bg-rose-50/70 border-[#8B1E3F] shadow-md ring-1 ring-rose-500 cursor-pointer'
                      : 'bg-[#FAF7F2] border-[#c59231]/30 hover:border-[#8B1E3F] cursor-pointer'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="Razorpay"
                        disabled={!razorpayConfig.razorpayEnabled}
                        checked={paymentMethod === 'Razorpay'}
                        onChange={() => setPaymentMethod('Razorpay')}
                        className="w-4 h-4 accent-[#8B1E3F] cursor-pointer"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <CreditCard className="w-4 h-4 text-[#8B1E3F]" />
                          <span className="font-serif font-bold text-sm text-[#14281D]">
                            Razorpay Online Checkout (Cards / NetBanking / Wallets)
                          </span>
                        </div>
                        <p className="text-[11px] text-[#68513e] mt-0.5">
                          Visa, Mastercard, RuPay, NetBanking across all major Indian banks
                        </p>
                      </div>
                    </div>

                    {razorpayConfig.razorpayEnabled ? (
                      <Badge variant="rose" className="text-[10px]">Instant Pay</Badge>
                    ) : (
                      <span className="text-[10px] font-semibold text-stone-500 bg-stone-200 px-2 py-0.5 rounded-full">
                        Coming Soon (Config in .env)
                      </span>
                    )}
                  </div>

                  {paymentMethod === 'Razorpay' && razorpayConfig.razorpayEnabled && (
                    <div className="mt-3 pt-3 border-t border-rose-200 text-xs text-[#8B1E3F] space-y-1 pl-7 animate-fade-in">
                      <p className="font-semibold">
                        🔒 Secured by Razorpay 256-Bit SSL Encryption.
                      </p>
                      <p className="text-[11px] text-[#68513e]">
                        Clicking the button on the right will open the Razorpay modal to complete payment.
                      </p>
                    </div>
                  )}
                </div>

                {/* OPTION C: CASH ON DELIVERY / FARM PICKUP */}
                <div
                  onClick={() => setPaymentMethod('COD')}
                  className={`p-4 sm:p-5 rounded-2xl border-2 cursor-pointer transition-all ${
                    paymentMethod === 'COD'
                      ? 'bg-amber-50/70 border-amber-600 shadow-md ring-1 ring-amber-500'
                      : 'bg-[#FAF7F2] border-[#c59231]/30 hover:border-amber-500'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="COD"
                        checked={paymentMethod === 'COD'}
                        onChange={() => setPaymentMethod('COD')}
                        className="w-4 h-4 accent-amber-700 cursor-pointer"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <Truck className="w-4 h-4 text-amber-800" />
                          <span className="font-serif font-bold text-sm text-[#14281D]">
                            Cash on Farm Delivery / Farm Pickup
                          </span>
                        </div>
                        <p className="text-[11px] text-[#68513e] mt-0.5">
                          Available for Dungarpur, Rajasthan & regional express routes
                        </p>
                      </div>
                    </div>

                    <Badge variant="gold" className="text-[10px]">Pay on Receipt</Badge>
                  </div>

                  {paymentMethod === 'COD' && (
                    <div className="mt-3 pt-3 border-t border-amber-200 text-xs text-[#68513e] pl-7 animate-fade-in">
                      <p>
                        Inspect your fresh dawn-cut roses at your doorstep or estate pickup before settling cash with our delivery partner.
                      </p>
                    </div>
                  )}
                </div>

              </div>
            </div>

          </div>

        </div>

        {/* Right Column: Order Summary & Checkout Trigger */}
        <div className="lg:col-span-5 space-y-6">
          
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#c59231]/30 shadow-xl space-y-6">
            <h2 className="font-serif text-xl font-bold text-[#14281D] border-b border-[#c59231]/30 pb-3">
              Order Summary
            </h2>

            {/* Promo Code Input */}
            <div>
              {couponCode ? (
                <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 px-3.5 py-2 rounded-xl text-xs">
                  <span className="text-emerald-800 font-medium">
                    Applied Coupon: <strong className="font-bold text-emerald-950">{couponCode}</strong> (-10%)
                  </span>
                  <button
                    onClick={removeCoupon}
                    className="text-xs text-red-600 hover:underline font-semibold"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    value={inputCoupon}
                    onChange={(e) => setInputCoupon(e.target.value)}
                    placeholder="Enter code (e.g. FIRSTROSE)"
                    className="flex-1 bg-[#FAF7F2] border border-[#c59231]/30 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#8B1E3F]"
                  />
                  <button
                    type="submit"
                    className="bg-[#14281D] hover:bg-[#1B382D] text-white px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition"
                  >
                    Apply
                  </button>
                </form>
              )}
              {couponError && <p className="text-[11px] text-red-600 mt-1">{couponError}</p>}
            </div>

            {/* Calculations Breakdown */}
            <div className="space-y-3 text-xs border-t border-[#f4eee1] pt-4">
              <div className="flex justify-between text-[#68513e]">
                <span>Fresh Rose Subtotal</span>
                <span className="font-medium text-[#14281D]">₹{subtotal.toLocaleString('en-IN')}</span>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Farm Direct Promo Discount</span>
                  <span>-₹{discountAmount.toLocaleString('en-IN')}</span>
                </div>
              )}

              <div className="flex justify-between text-[#68513e]">
                <span>Cold-Chain Packaging & Dispatch</span>
                <span className="font-medium text-[#14281D]">
                  {shippingFee === 0 ? (
                    <span className="text-emerald-700 font-semibold uppercase">Free</span>
                  ) : (
                    `₹${shippingFee}`
                  )}
                </span>
              </div>

              <div className="flex justify-between text-lg font-serif font-bold text-[#14281D] pt-4 border-t border-[#c59231]/30">
                <span>Total Amount</span>
                <span className="text-[#8B1E3F]">₹{total.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Checkout Action Buttons */}
            <div className="space-y-3 pt-2">
              <button
                onClick={handlePrimaryCheckout}
                disabled={isSubmitting}
                className={`w-full py-4 rounded-xl font-bold text-xs uppercase tracking-wider transition shadow-xl flex items-center justify-center gap-2 ${
                  paymentMethod === 'UPI'
                    ? 'bg-emerald-800 hover:bg-emerald-900 text-white shadow-emerald-950/20'
                    : paymentMethod === 'Razorpay'
                    ? 'bg-[#8B1E3F] hover:bg-[#9F1239] text-white shadow-rose-950/20'
                    : 'bg-[#14281D] hover:bg-[#1B382D] text-[#eed37c] shadow-stone-900/20'
                }`}
              >
                {isSubmitting ? (
                  <span>Processing Harvest Allocation...</span>
                ) : paymentMethod === 'UPI' ? (
                  <>
                    <span>Confirm Order with UPI (Submit UTR)</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                ) : paymentMethod === 'Razorpay' ? (
                  <>
                    <span>Pay ₹{total.toLocaleString('en-IN')} via Razorpay</span>
                    <Lock className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    <span>Confirm Cash on Delivery Order</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleWhatsAppOrder}
                className="w-full bg-[#25D366] hover:bg-[#20ba59] text-white py-3 rounded-xl font-bold text-xs uppercase tracking-wider transition flex items-center justify-center gap-2 shadow-md hover:scale-[1.01]"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Confirm Order via WhatsApp</span>
              </button>
            </div>

            <div className="bg-[#FAF7F2] p-4 rounded-2xl border border-[#c59231]/30 text-[11px] text-[#68513e] space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-[#14281D]">
                <ShieldCheck className="w-4 h-4 text-emerald-700" />
                <span>Guaranteed Fresh Harvest Cut</span>
              </div>
              <p>Stems are plucked at 5:00 AM on your scheduled date in Rajasthan and packed in hydrating transit gel.</p>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
};

export default CartPage;
