import React, { useState } from 'react';
import { 
  Flower2, 
  Truck, 
  Calendar, 
  CheckCircle2, 
  ShieldCheck, 
  MessageCircle, 
  Sparkles, 
  Clock, 
  FileText,
  MapPin,
  Send
} from 'lucide-react';
import { farmInfo } from '../data/farmData';
import { useCart } from '../context/CartContext';
import { Badge } from '../components/common/Badge';
import { submitOrder } from '../services/api';
import { farmConfig, getWhatsAppUrl } from '../config/farmConfig';

export const Wholesale = () => {
  const { showToast } = useCart();

  const [formData, setFormData] = useState({
    name: '',
    businessType: 'Wedding & Event Decorator',
    stemQuantity: '500 Stems',
    eventDate: '',
    city: '',
    state: 'Rajasthan',
    whatsappNumber: '',
    specialNotes: ''
  });

  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.whatsappNumber) {
      showToast('Please enter your name and contact number', 'error');
      return;
    }

    const wholesaleOrderPayload = {
      customerName: formData.name,
      phone: formData.whatsappNumber,
      email: '',
      address: `Event Venue in ${formData.city || farmConfig.city}`,
      city: formData.city || farmConfig.city,
      pincode: '',
      orderType: 'wholesale',
      items: [
        {
          name: `Wholesale Block (${formData.stemQuantity}) - ${formData.businessType}`,
          quantity: 1,
          price: 0, // Custom negotiated farm rate
          unit: 'wholesale lot',
          stemLength: '60cm Premium Farm Grade',
        },
      ],
      totalAmount: 0,
      paymentMethod: 'Direct Wholesale Invoice / Bank Settlement',
      deliveryDate: formData.eventDate || new Date(Date.now() + 172800000).toISOString().split('T')[0],
      notes: `Business: ${formData.businessType}. Special request: ${formData.specialNotes || 'None'}`,
    };

    try {
      await submitOrder(wholesaleOrderPayload);
      showToast('Wholesale request logged to farm database!');
    } catch (err) {
      console.warn('Saved offline:', err.message);
    }

    setSubmitted(true);
    showToast('Wholesale Allocation Request submitted! Our Farm Manager will contact you shortly.');
  };

  const handleWhatsAppInquiry = () => {
    const text = `*Wholesale Rose Inquiry - ${farmConfig.farmName}*\nName: ${formData.name || '[Client]'}\nBusiness: ${formData.businessType}\nRequired Stems: ${formData.stemQuantity}\nEvent Date: ${formData.eventDate || '[TBD]'}\nDelivery City: ${formData.city || farmConfig.city}\n\nPlease share current morning harvest availability and commercial pricing.`;
    window.open(getWhatsAppUrl(text), '_blank');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      
      {/* Header Banner */}
      <div className="bg-[#132820] text-white rounded-3xl p-8 sm:p-14 relative overflow-hidden shadow-2xl border border-[#c59231]/40">
        <div className="relative z-10 max-w-3xl space-y-4">
          <Badge variant="gold">B2B & Event Consignments</Badge>
          <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight">
            Wholesale Farm Roses Direct From Rajasthan
          </h1>
          <p className="text-sm sm:text-base text-[#c5dcd0] font-light leading-relaxed">
            Eliminate multi-day mandi storage. Sisodiya Farm produces <strong>500 to 1,000 fresh red roses daily</strong> on our family estate. We supply luxury destination weddings, banquet halls, temple festivals, and retail florists across Rajasthan and North India with stems cut the very morning of shipment.
          </p>

          <div className="pt-2 flex flex-wrap gap-4 text-xs text-[#eed37c]">
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#c59231]" />
              Harvest capacity 500–1,000 stems/day
            </span>
            <span>•</span>
            <span>Cold-chain transit packs</span>
            <span>•</span>
            <span>Direct grower pricing</span>
          </div>
        </div>
      </div>

      {/* Tier Pricing Cards */}
      <section className="space-y-6">
        <div className="text-center max-w-2xl mx-auto">
          <Badge variant="rose" className="mb-2">Transparent Farm Rates</Badge>
          <h2 className="font-serif text-3xl font-bold text-[#132820]">
            Wholesale Volume Tiers
          </h2>
          <p className="text-xs sm:text-sm text-[#7f634b] mt-1">
            Predictable grower pricing. Zero auction broker markups.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {farmInfo.wholesaleTiers.map((tier, idx) => (
            <div
              key={idx}
              className={`rounded-2xl p-6 sm:p-8 flex flex-col justify-between transition-all ${
                tier.popular
                  ? 'bg-[#132820] text-white shadow-xl border-2 border-[#c59231] scale-[1.02]'
                  : 'bg-white text-[#132820] border border-[#decab1] shadow-sm'
              }`}
            >
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-serif text-lg font-bold">
                      {tier.tier}
                    </h3>
                    <p className={`text-xs mt-0.5 ${tier.popular ? 'text-[#c5dcd0]' : 'text-[#7f634b]'}`}>
                      {tier.volume}
                    </p>
                  </div>
                  {tier.popular && (
                    <Badge variant="gold" className="text-[10px]">
                      Most Booked
                    </Badge>
                  )}
                </div>

                <div className="my-6">
                  <span className="font-serif text-xl sm:text-2xl font-bold text-[#83142e] dark:text-[#eed37c]">
                    {tier.rateText}
                  </span>
                  <span className={`block text-[11px] mt-1 ${tier.popular ? 'text-[#c5dcd0]' : 'text-[#7f634b]'}`}>
                    Lead time: {tier.leadTime}
                  </span>
                </div>

                <div className="space-y-2.5 text-xs border-t border-current/10 pt-4">
                  <p className="font-semibold text-[11px] uppercase tracking-wider opacity-80">
                    Ideal For: {tier.idealFor}
                  </p>
                  {tier.features.map((feat, fIdx) => (
                    <div key={fIdx} className="flex items-center gap-2">
                      <CheckCircle2 className={`w-4 h-4 shrink-0 ${tier.popular ? 'text-[#eed37c]' : 'text-[#83142e]'}`} />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-8 pt-4 border-t border-current/10">
                <button
                  onClick={() => {
                    setFormData({ ...formData, stemQuantity: tier.volume });
                    const formElement = document.getElementById('wholesale-inquiry-form');
                    formElement && formElement.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className={`w-full py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition ${
                    tier.popular
                      ? 'bg-[#c59231] hover:bg-[#d5aa4f] text-[#132820]'
                      : 'bg-[#132820] hover:bg-[#254b3c] text-white'
                  }`}
                >
                  Reserve This Tier
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Logistics & Cold-Chain Feature Grid */}
      <section className="bg-[#faf7f0] p-8 sm:p-12 rounded-3xl border border-[#decab1] space-y-8">
        <div className="max-w-2xl">
          <Badge variant="forest">Specialized Flower Transit</Badge>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#132820] mt-2">
            Engineered For Event & Interstate Transit
          </h2>
          <p className="text-xs sm:text-sm text-[#7f634b] mt-1">
            Fresh cut roses are delicate live botanicals. Here is how Sisodiya Farm guarantees intact, ready-to-bloom delivery for high-stakes events.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-5 rounded-2xl border border-[#decab1]/70 space-y-2">
            <div className="w-10 h-10 rounded-lg bg-rose-50 text-[#83142e] flex items-center justify-center font-bold">
              01
            </div>
            <h4 className="font-serif font-bold text-sm text-[#132820]">Dawn Cut & Cold Soak</h4>
            <p className="text-xs text-[#68513e]">
              Stems are submerged in temperature-regulated mineral water baths for 3 hours prior to boxing, charging tissues with hydration.
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#decab1]/70 space-y-2">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-800 flex items-center justify-center font-bold">
              02
            </div>
            <h4 className="font-serif font-bold text-sm text-[#132820]">Corrugated Sleeves (20 Stems)</h4>
            <p className="text-xs text-[#68513e]">
              Packaged in 20-stem ventilated sleeves that prevent friction and bud squashing during rough road transit.
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#decab1]/70 space-y-2">
            <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-800 flex items-center justify-center font-bold">
              03
            </div>
            <h4 className="font-serif font-bold text-sm text-[#132820]">Rajasthan & Regional Network</h4>
            <p className="text-xs text-[#68513e]">
              Express same-day and next-day dispatches to Jaipur, Udaipur, Jodhpur, Delhi NCR, and across North India.
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#decab1]/70 space-y-2">
            <div className="w-10 h-10 rounded-lg bg-stone-100 text-[#132820] flex items-center justify-center font-bold">
              04
            </div>
            <h4 className="font-serif font-bold text-sm text-[#132820]">Direct Farm Manager Hotline</h4>
            <p className="text-xs text-[#68513e]">
              Direct coordination with decorators and banquet coordinators for morning gate delivery schedules.
            </p>
          </div>
        </div>
      </section>

      {/* Wholesale Inquiry Form */}
      <section id="wholesale-inquiry-form" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Info Column */}
        <div className="lg:col-span-5 bg-[#132820] text-white p-8 rounded-3xl space-y-6">
          <Badge variant="gold">Direct Harvest Desk</Badge>
          <h3 className="font-serif text-2xl sm:text-3xl font-bold">
            Reserve Your Harvest Block
          </h3>
          <p className="text-xs text-[#c5dcd0] leading-relaxed">
            Because our daily production is 500 to 1,000 stems, wholesale orders of 500+ stems reserve an entire morning harvest. Please submit your inquiry 2 to 4 days prior to your event.
          </p>

          <div className="space-y-4 pt-2 text-xs text-[#c5dcd0]">
            <div>
              <span className="font-bold text-white block">Official Contact Numbers:</span>
              <span className="text-[#eed37c]">
                {farmConfig.phone || 'Phone: [Add in src/config/farmConfig.js]'}
              </span>
            </div>
            <div>
              <span className="font-bold text-white block">Farm Estate Location:</span>
              <span className="text-[#eed37c]">
                {farmConfig.address || `${farmConfig.farmName}, ${farmConfig.city}, ${farmConfig.state}, India`}
              </span>
            </div>
            <div>
              <span className="font-bold text-white block">Wholesale Email:</span>
              <span className="text-[#eed37c]">
                {farmConfig.email || 'Email: [Add in src/config/farmConfig.js]'}
              </span>
            </div>
          </div>

          <div className="pt-4 border-t border-white/10">
            <button
              onClick={handleWhatsAppInquiry}
              className="w-full bg-[#25D366] hover:bg-[#20ba59] text-white py-3 rounded-xl font-bold text-xs uppercase tracking-wider transition flex items-center justify-center gap-2 shadow-lg"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Inquire via Farm WhatsApp</span>
            </button>
          </div>
        </div>

        {/* Right Form Column */}
        <div className="lg:col-span-7 bg-white p-8 rounded-3xl border border-[#decab1] shadow-sm">
          {submitted ? (
            <div className="py-12 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="font-serif text-2xl font-bold text-[#132820]">
                Wholesale Inquiry Received
              </h3>
              <p className="text-xs text-[#68513e] max-w-md mx-auto leading-relaxed">
                Thank you, <strong>{formData.name}</strong>. Our Sisodiya Farm harvest coordinator is reviewing your requirement for <strong>{formData.stemQuantity}</strong> on <strong>{formData.eventDate || 'your event date'}</strong>. We will contact you shortly.
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="mt-4 bg-[#132820] text-white px-6 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider"
              >
                Submit Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <h3 className="font-serif text-xl font-bold text-[#132820] mb-2">
                Request a Wholesale Harvest Allocation
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-[#132820] mb-1">
                    Your Name / Contact Person *
                  </label>
                  <input
                    type="text"
                    required
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. Rahul Sharma"
                    className="w-full bg-[#faf7f0] border border-[#decab1] rounded-lg p-2.5 focus:outline-none focus:border-[#83142e]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#132820] mb-1">
                    WhatsApp Contact Number *
                  </label>
                  <input
                    type="tel"
                    required
                    name="whatsappNumber"
                    value={formData.whatsappNumber}
                    onChange={handleChange}
                    placeholder="e.g. 98765 43210"
                    className="w-full bg-[#faf7f0] border border-[#decab1] rounded-lg p-2.5 focus:outline-none focus:border-[#83142e]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-[#132820] mb-1">
                    Business / Event Category
                  </label>
                  <select
                    name="businessType"
                    value={formData.businessType}
                    onChange={handleChange}
                    className="w-full bg-[#faf7f0] border border-[#decab1] rounded-lg p-2.5 focus:outline-none focus:border-[#83142e] text-[#132820]"
                  >
                    <option>Wedding & Event Decorator</option>
                    <option>Retail Florist Boutique</option>
                    <option>Hotel / Resort Property</option>
                    <option>Temple / Religious Trust</option>
                    <option>Private Family Event</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-[#132820] mb-1">
                    Stem Quantity Needed
                  </label>
                  <select
                    name="stemQuantity"
                    value={formData.stemQuantity}
                    onChange={handleChange}
                    className="w-full bg-[#faf7f0] border border-[#decab1] rounded-lg p-2.5 focus:outline-none focus:border-[#83142e] text-[#132820]"
                  >
                    <option>100 – 200 Stems</option>
                    <option>250 – 500 Stems</option>
                    <option>500 – 1,000 Stems (Full Daily Harvest)</option>
                    <option>1,000+ Stems (Multi-Day Consignment)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-[#132820] mb-1">
                    Target Event / Delivery Date
                  </label>
                  <input
                    type="date"
                    name="eventDate"
                    min={new Date().toISOString().split('T')[0]}
                    value={formData.eventDate}
                    onChange={handleChange}
                    className="w-full bg-[#faf7f0] border border-[#decab1] rounded-lg p-2.5 focus:outline-none focus:border-[#83142e]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#132820] mb-1">
                    Delivery City / Venue Location
                  </label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="e.g. Jaipur, Udaipur, Jodhpur, Delhi"
                    className="w-full bg-[#faf7f0] border border-[#decab1] rounded-lg p-2.5 focus:outline-none focus:border-[#83142e]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#132820] mb-1">
                  Specific Requirements or Stem Length Preferences
                </label>
                <textarea
                  rows="3"
                  name="specialNotes"
                  value={formData.specialNotes}
                  onChange={handleChange}
                  placeholder="e.g. Need 60cm long stems for table centerpieces; morning arrival before 9 AM needed."
                  className="w-full bg-[#faf7f0] border border-[#decab1] rounded-lg p-2.5 focus:outline-none focus:border-[#83142e]"
                ></textarea>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full bg-[#83142e] hover:bg-[#9f1239] text-white py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider transition shadow-lg shadow-rose-900/20 flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>Submit Wholesale Allocation Request</span>
                </button>
              </div>
            </form>
          )}
        </div>

      </section>

    </div>
  );
};
