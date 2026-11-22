import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  CheckCircle2, 
  Sparkles, 
  Calendar, 
  MapPin, 
  Truck, 
  ArrowRight, 
  Printer, 
  MessageCircle,
  Flower2,
  Clock
} from 'lucide-react';
import { farmConfig, getWhatsAppUrl } from '../config/farmConfig';

export const OrderConfirmation = () => {
  const [order, setOrder] = useState(null);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem('sisodiya_latest_order');
      if (saved) {
        setOrder(JSON.parse(saved));
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  const orderId = order ? order.orderId : 'SFR-849201';
  const deliveryDate = order ? order.deliveryDate : 'Tomorrow Morning';
  const total = order ? order.total : 1199;
  const items = order ? order.items : [];
  const recipient = order ? order.recipient : {
    name: 'Valued Customer',
    address: 'Delivery address on file',
    city: `${farmConfig.city}, ${farmConfig.state}`
  };

  const handleWhatsAppReceipt = () => {
    const text = `Hello ${farmConfig.farmName}, I have placed order #${orderId} on your website for delivery on ${deliveryDate}. Please confirm my morning harvest schedule.`;
    window.open(getWhatsAppUrl(text), '_blank');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-10">
      
      {/* Success Badge & Headline */}
      <div className="text-center space-y-4">
        <div className="w-20 h-20 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center mx-auto shadow-inner">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        
        <div className="space-y-1">
          <span className="text-xs font-semibold text-[#8a5922] uppercase tracking-widest">
            Harvest Allocation Reserved
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#132820]">
            Thank You For Supporting Our Family Farm!
          </h1>
          <p className="text-sm text-[#7f634b] max-w-lg mx-auto">
            Your roses have been scheduled for our 5:00 AM dawn harvest ritual in Rajasthan. We will cut, hydrate, and prepare your stems with royal care.
          </p>
        </div>

        <div className="inline-block bg-[#132820] text-white px-5 py-2 rounded-full text-xs font-mono font-bold tracking-wider border border-[#c59231]">
          Order Reference: {orderId}
        </div>
      </div>

      {/* Farm-to-Door Scheduled Timeline */}
      <div className="bg-[#faf7f0] p-6 sm:p-8 rounded-3xl border border-[#decab1] space-y-6">
        <h2 className="font-serif text-lg font-bold text-[#132820] text-center sm:text-left">
          Harvest & Dispatch Progression
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
          <div className="p-4 bg-white rounded-xl border border-emerald-300 space-y-1">
            <span className="text-[10px] uppercase font-bold text-emerald-800 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Step 1: Confirmed
            </span>
            <p className="font-bold text-[#132820]">Stems Allocated</p>
            <p className="text-[#7f634b]">Order logged at farm desk.</p>
          </div>

          <div className="p-4 bg-white rounded-xl border border-[#decab1] space-y-1">
            <span className="text-[10px] uppercase font-bold text-[#8a5922] flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> Step 2: 5:00 AM
            </span>
            <p className="font-bold text-[#132820]">Dawn Plucking</p>
            <p className="text-[#7f634b]">Handpicked on {deliveryDate}.</p>
          </div>

          <div className="p-4 bg-white rounded-xl border border-[#decab1] space-y-1">
            <span className="text-[10px] uppercase font-bold text-[#8a5922] flex items-center gap-1">
              <Flower2 className="w-3.5 h-3.5" /> Step 3: Conditioning
            </span>
            <p className="font-bold text-[#132820]">Mineral Bath</p>
            <p className="text-[#7f634b]">Cold water soak & packaging.</p>
          </div>

          <div className="p-4 bg-white rounded-xl border border-[#decab1] space-y-1">
            <span className="text-[10px] uppercase font-bold text-[#83142e] flex items-center gap-1">
              <Truck className="w-3.5 h-3.5" /> Step 4: Dispatch
            </span>
            <p className="font-bold text-[#132820]">Express Transit</p>
            <p className="text-[#7f634b]">Direct to your doorstep.</p>
          </div>
        </div>
      </div>

      {/* Order Details Breakdown */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#decab1] shadow-sm space-y-6">
        <div className="flex justify-between items-center border-b border-[#decab1] pb-4">
          <h2 className="font-serif text-lg font-bold text-[#132820]">
            Consignment Summary
          </h2>
          <span className="text-xs text-[#7f634b]">
            Harvest Date: <strong className="text-[#132820]">{deliveryDate}</strong>
          </span>
        </div>

        {/* Recipient Details & Payment Info */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs bg-[#faf7f0] p-4 rounded-2xl border border-[#decab1]/70">
          <div>
            <span className="font-bold text-[#132820] block mb-0.5">Recipient:</span>
            <p className="text-[#68513e]">{recipient.name}</p>
            <p className="text-[#7f634b]">{recipient.phone}</p>
          </div>
          <div>
            <span className="font-bold text-[#132820] block mb-0.5">Delivery Address:</span>
            <p className="text-[#68513e]">{recipient.address}</p>
            <p className="text-[#7f634b]">{recipient.city} {recipient.pincode && `• ${recipient.pincode}`}</p>
          </div>
          <div>
            <span className="font-bold text-[#132820] block mb-0.5">Payment Record:</span>
            <p className="text-[#83142e] font-semibold">{order?.paymentMethod || 'COD'}</p>
            {order?.utrNumber ? (
              <p className="text-[11px] text-emerald-800 font-mono mt-0.5">
                UTR: <strong>{order.utrNumber}</strong>
              </p>
            ) : (
              <p className="text-[11px] text-[#7f634b] mt-0.5">
                Status: {order?.paymentStatus || 'COD'}
              </p>
            )}
          </div>
        </div>

        {/* Items List */}
        {items.length > 0 && (
          <div className="divide-y divide-[#f4eee1] text-xs">
            {items.map((item, idx) => (
              <div key={idx} className="py-3 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <img
                    src={item.product.images[0]}
                    alt={item.product.name}
                    className="w-12 h-12 rounded-lg object-cover border border-[#decab1]"
                  />
                  <div>
                    <p className="font-bold text-[#132820]">{item.product.name}</p>
                    <p className="text-[11px] text-[#7f634b]">{item.stemLength} • Qty: {item.quantity}</p>
                  </div>
                </div>
                <span className="font-serif font-bold text-sm text-[#83142e]">
                  ₹{(item.product.price * item.quantity).toLocaleString('en-IN')}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Total */}
        <div className="border-t border-[#decab1] pt-4 flex justify-between items-center text-sm">
          <span className="font-bold text-[#132820]">Total Paid / Pay on Delivery:</span>
          <span className="font-serif text-2xl font-bold text-[#83142e]">
            ₹{total.toLocaleString('en-IN')}
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
        <Link
          to="/"
          className="w-full sm:w-auto bg-[#132820] hover:bg-[#254b3c] text-white px-8 py-3.5 rounded-full text-xs font-semibold uppercase tracking-wider transition text-center shadow-md"
        >
          Return to Farm Home
        </Link>

        <button
          onClick={handleWhatsAppReceipt}
          className="w-full sm:w-auto bg-[#25D366] hover:bg-[#20ba59] text-white px-8 py-3.5 rounded-full text-xs font-bold uppercase tracking-wider transition flex items-center justify-center gap-2 shadow-md"
        >
          <MessageCircle className="w-4 h-4" />
          <span>Save Receipt on WhatsApp</span>
        </button>
      </div>

    </div>
  );
};
