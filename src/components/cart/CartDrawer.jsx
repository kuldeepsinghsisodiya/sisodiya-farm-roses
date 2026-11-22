import React, { useState } from 'react';
import { X, Trash2, Plus, Minus, ArrowRight, ShoppingBag, Sparkles, Calendar, MessageCircle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { farmConfig, getWhatsAppUrl } from '../../config/farmConfig';

export const CartDrawer = () => {
  const {
    isCartOpen,
    setIsCartOpen,
    cartItems,
    updateQuantity,
    removeFromCart,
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
    setDeliveryDate
  } = useCart();

  const [inputCoupon, setInputCoupon] = useState('');
  const navigate = useNavigate();

  if (!isCartOpen) return null;

  const progressToFreeShipping = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));
  const amountNeeded = freeShippingThreshold - subtotal;

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    if (inputCoupon) {
      applyCoupon(inputCoupon);
      setInputCoupon('');
    }
  };

  const handleWhatsAppCheckout = () => {
    if (cartItems.length === 0) return;
    
    let summaryText = `*New Order Inquiry - Sisodiya Farm Roses*\n`;
    summaryText += `*Harvest & Dispatch Date:* ${deliveryDate}\n\n`;
    summaryText += `*Selected Stems:*\n`;
    cartItems.forEach((item, index) => {
      summaryText += `${index + 1}. ${item.product.name} (${item.stemLength}) - Qty: ${item.quantity} (₹${item.product.price * item.quantity})\n`;
    });
    summaryText += `\n*Subtotal:* ₹${subtotal.toLocaleString('en-IN')}`;
    if (discountAmount > 0) {
      summaryText += `\n*Discount (${couponCode}):* -₹${discountAmount.toLocaleString('en-IN')}`;
    }
    summaryText += `\n*Shipping:* ${shippingFee === 0 ? 'FREE Farm Dispatch' : `₹${shippingFee}`}`;
    summaryText += `\n*Total Amount:* ₹${total.toLocaleString('en-IN')}\n\n`;
    summaryText += `Please confirm my order and share delivery details for ${farmConfig.city}, ${farmConfig.state} / North India.`;

    const url = getWhatsAppUrl(summaryText);
    window.open(url, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={() => setIsCartOpen(false)}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#faf7f0] shadow-2xl flex flex-col border-l border-[#decab1]">
          
          {/* Header */}
          <div className="px-6 py-5 bg-[#132820] text-[#faf7f0] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="w-5 h-5 text-[#c59231]" />
              <h2 className="font-serif text-lg font-semibold tracking-wide">
                Your Fresh Rose Basket
              </h2>
            </div>
            <button
              onClick={() => setIsCartOpen(false)}
              className="text-[#decab1] hover:text-white p-1 rounded-full transition"
              aria-label="Close cart"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Free shipping progress */}
          <div className="bg-[#f4eee1] px-6 py-3 border-b border-[#decab1]/40 text-xs">
            {amountNeeded > 0 ? (
              <p className="text-[#68513e]">
                Add <span className="font-bold text-[#83142e]">₹{amountNeeded.toLocaleString('en-IN')}</span> more of fresh roses for <strong className="text-[#132820]">FREE Express Dispatch</strong>.
              </p>
            ) : (
              <p className="text-emerald-800 font-semibold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#c59231]" />
                You unlocked FREE Farm-Direct Express Delivery!
              </p>
            )}
            <div className="w-full bg-[#decab1] h-1.5 rounded-full mt-2 overflow-hidden">
              <div
                className="bg-[#83142e] h-full transition-all duration-300"
                style={{ width: `${progressToFreeShipping}%` }}
              />
            </div>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-[#decab1]/50">
            {cartItems.length === 0 ? (
              <div className="text-center py-16 space-y-4">
                <div className="w-16 h-16 rounded-full bg-[#f4eee1] text-[#83142e] flex items-center justify-center mx-auto">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="font-serif text-lg font-medium text-[#132820]">
                    Your basket is empty
                  </h3>
                  <p className="text-xs text-[#7f634b] mt-1 max-w-xs mx-auto">
                    Today's morning harvest of fresh Rajasthan red roses is available in limited quantities.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setIsCartOpen(false);
                    navigate('/shop');
                  }}
                  className="inline-block bg-[#83142e] hover:bg-[#9f1239] text-white text-xs font-semibold px-5 py-2.5 rounded-full uppercase tracking-wider transition"
                >
                  Explore Roses
                </button>
              </div>
            ) : (
              cartItems.map((item, idx) => (
                <div key={`${item.product.id}-${item.stemLength}-${idx}`} className="py-4 flex gap-4 items-center">
                  <img
                    src={item.product.images[0]}
                    alt={item.product.name}
                    className="w-18 h-18 sm:w-20 sm:h-20 object-cover rounded-lg border border-[#decab1] shadow-sm shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-serif text-sm font-semibold text-[#132820] truncate">
                      {item.product.name}
                    </h4>
                    <p className="text-[11px] text-[#7f634b]">
                      Grade: <span className="font-medium text-[#132820]">{item.stemLength}</span>
                    </p>
                    <p className="text-xs font-bold text-[#83142e] mt-0.5">
                      ₹{item.product.price.toLocaleString('en-IN')}
                    </p>

                    {/* Quantity controls */}
                    <div className="flex items-center gap-3 mt-2">
                      <div className="flex items-center border border-[#decab1] rounded bg-white">
                        <button
                          onClick={() => updateQuantity(item.product.id, item.stemLength, item.quantity - 1)}
                          className="p-1 text-[#68513e] hover:text-[#83142e] transition"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2 text-xs font-semibold text-[#132820]">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.product.id, item.stemLength, item.quantity + 1)}
                          className="p-1 text-[#68513e] hover:text-[#83142e] transition"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        onClick={() => removeFromCart(item.product.id, item.stemLength)}
                        className="text-xs text-stone-400 hover:text-red-600 transition flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Remove</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Delivery & Promo Footer */}
          {cartItems.length > 0 && (
            <div className="border-t border-[#decab1] bg-[#faf7f0] p-6 space-y-4">
              
              {/* Delivery Date Picker */}
              <div>
                <label className="block text-xs font-semibold text-[#132820] mb-1 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#c59231]" />
                  Preferred Harvest & Delivery Date:
                </label>
                <input
                  type="date"
                  value={deliveryDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                  className="w-full bg-white border border-[#decab1] rounded-lg px-3 py-1.5 text-xs text-[#132820] focus:outline-none focus:border-[#83142e]"
                />
                <span className="text-[10px] text-[#7f634b] mt-0.5 block">
                  Roses will be cut at 5 AM on morning of dispatch.
                </span>
              </div>

              {/* Promo code */}
              <div>
                {couponCode ? (
                  <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg text-xs">
                    <span className="text-emerald-800 font-medium">
                      Coupon <strong className="text-emerald-950 font-bold">{couponCode}</strong> (-₹{discountAmount})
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
                      placeholder="Promo code (e.g. FIRSTROSE)"
                      value={inputCoupon}
                      onChange={(e) => setInputCoupon(e.target.value)}
                      className="flex-1 bg-white border border-[#decab1] rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:border-[#83142e]"
                    />
                    <button
                      type="submit"
                      className="bg-[#132820] hover:bg-[#254b3c] text-white text-xs px-3 py-1.5 rounded-lg font-medium transition"
                    >
                      Apply
                    </button>
                  </form>
                )}
                {couponError && <p className="text-[11px] text-red-600 mt-1">{couponError}</p>}
              </div>

              {/* Totals Breakdown */}
              <div className="space-y-1.5 text-xs pt-2 border-t border-[#decab1]/60">
                <div className="flex justify-between text-[#68513e]">
                  <span>Subtotal</span>
                  <span className="font-medium text-[#132820]">₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-medium">
                    <span>Farm Direct Discount</span>
                    <span>-₹{discountAmount.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#68513e]">
                  <span>Shipping (Rajasthan & North India)</span>
                  <span className="font-medium text-[#132820]">
                    {shippingFee === 0 ? (
                      <span className="text-emerald-700 font-semibold uppercase">Free</span>
                    ) : (
                      `₹${shippingFee}`
                    )}
                  </span>
                </div>
                <div className="flex justify-between text-base font-bold text-[#132820] pt-2 border-t border-[#decab1]/60">
                  <span>Grand Total</span>
                  <span className="text-[#83142e]">₹{total.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-2">
                <button
                  onClick={() => {
                    setIsCartOpen(false);
                    navigate('/cart');
                  }}
                  className="w-full bg-[#83142e] hover:bg-[#9f1239] text-white py-3 rounded-lg font-semibold text-xs uppercase tracking-wider transition flex items-center justify-center gap-2 shadow-lg shadow-rose-950/20"
                >
                  <span>Proceed to Delivery & Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  onClick={handleWhatsAppCheckout}
                  className="w-full bg-[#132820] hover:bg-[#254b3c] text-[#eed37c] py-2.5 rounded-lg font-medium text-xs transition flex items-center justify-center gap-2 border border-[#c59231]/30"
                >
                  <MessageCircle className="w-4 h-4 text-emerald-400" />
                  <span>Send Order via Farm WhatsApp</span>
                </button>
              </div>

            </div>
          )}

        </div>
      </div>
    </div>
  );
};
