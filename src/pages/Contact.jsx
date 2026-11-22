import React, { useState } from 'react';
import { 
  MapPin, 
  Phone, 
  Mail, 
  Clock, 
  MessageCircle, 
  Send, 
  CheckCircle2, 
  HelpCircle,
  ChevronDown,
  Sparkles
} from 'lucide-react';
import { farmInfo } from '../data/farmData';
import { useCart } from '../context/CartContext';
import { Badge } from '../components/common/Badge';
import { farmConfig, getWhatsAppUrl } from '../config/farmConfig';

export const Contact = () => {
  const { showToast } = useCart();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'General Flower Inquiry',
    message: ''
  });

  const [submitted, setSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      showToast('Please fill in all required fields.', 'error');
      return;
    }
    setSubmitted(true);
    showToast('Your message has been dispatched to Sisodiya Farm desk!');
  };

  const handleWhatsAppClick = () => {
    const text = `Hello ${farmConfig.farmName}, I'm contacting you via your website regarding: ${formData.subject}. My Name: ${formData.name || '[Guest]'}`;
    window.open(getWhatsAppUrl(text), '_blank');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <Badge variant="rose">Connect With The Growers</Badge>
        <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#132820]">
          Contact Sisodiya Farm Roses
        </h1>
        <p className="text-xs sm:text-sm text-[#7f634b]">
          Have questions regarding today’s morning harvest, retail delivery schedules, or wedding wholesale bookings? Reach out directly to our family farm team in Rajasthan.
        </p>
      </div>

      {/* Main Grid: Contact Cards & Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Contact Information Cards */}
        <div className="lg:col-span-5 space-y-4">
          
          {/* Card 1: Farm Address */}
          <div className="bg-white p-6 rounded-2xl border border-[#decab1] shadow-sm flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-[#fff1f2] text-[#83142e] flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5" />
            </div>
            <div className="text-xs space-y-1">
              <span className="font-bold text-[#132820] text-sm block">Farm & Estate Location</span>
              <p className="text-[#68513e]">
                {farmConfig.address || `${farmConfig.farmName}, ${farmConfig.city}, ${farmConfig.state}, India`}
              </p>
              <p className="text-[11px] text-[#9b7b5b] pt-1">Pickup available for pre-arranged floral consignments.</p>
            </div>
          </div>

          {/* Card 2: Phone Hotline */}
          <div className="bg-white p-6 rounded-2xl border border-[#decab1] shadow-sm flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-[#f2f7f4] text-[#254b3c] flex items-center justify-center shrink-0">
              <Phone className="w-5 h-5" />
            </div>
            <div className="text-xs space-y-1">
              <span className="font-bold text-[#132820] text-sm block">Farm Telephone Desk</span>
              {farmConfig.phone ? (
                <a href={`tel:${farmConfig.phone}`} className="text-[#83142e] font-semibold text-sm hover:underline block">
                  {farmConfig.phone}
                </a>
              ) : (
                <p className="text-[#eed37c]/90 italic bg-[#132820] px-2 py-0.5 rounded inline-block text-[11px]">
                  Fill in src/config/farmConfig.js
                </p>
              )}
              <p className="text-[11px] text-[#9b7b5b] pt-1">{farmConfig.operatingHours}</p>
            </div>
          </div>

          {/* Card 3: WhatsApp Direct Action */}
          <div className="bg-[#132820] text-white p-6 rounded-2xl border border-[#c59231]/40 shadow-sm flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-[#25D366] text-white flex items-center justify-center shrink-0">
              <MessageCircle className="w-5 h-5" />
            </div>
            <div className="text-xs space-y-2 flex-1">
              <span className="font-bold text-[#eed37c] text-sm block">WhatsApp Farm Desk</span>
              <p className="text-[#c5dcd0]">
                {farmConfig.whatsappNumber ? `Direct chat at +${farmConfig.whatsappNumber}` : 'Direct mobile desk for quick harvest availability and photographs of today’s cut stems.'}
              </p>
              <button
                onClick={handleWhatsAppClick}
                className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#20ba59] text-white px-4 py-2 rounded-lg font-bold text-[11px] uppercase tracking-wider transition"
              >
                <span>Launch WhatsApp Chat</span>
              </button>
            </div>
          </div>

          {/* Card 4: Email */}
          <div className="bg-white p-6 rounded-2xl border border-[#decab1] shadow-sm flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-[#faf7f0] text-[#8a5922] flex items-center justify-center shrink-0">
              <Mail className="w-5 h-5" />
            </div>
            <div className="text-xs space-y-1">
              <span className="font-bold text-[#132820] text-sm block">Official Inquiries & Accounts</span>
              {farmConfig.email ? (
                <a href={`mailto:${farmConfig.email}`} className="text-[#83142e] font-semibold hover:underline block">
                  {farmConfig.email}
                </a>
              ) : (
                <p className="text-[#eed37c]/90 italic bg-[#132820] px-2 py-0.5 rounded inline-block text-[11px]">
                  Fill in src/config/farmConfig.js
                </p>
              )}
              <p className="text-[11px] text-[#9b7b5b] pt-1">Corporate gifting, invoice requests & B2B contracts.</p>
            </div>
          </div>

        </div>

        {/* Right Side: Contact Form */}
        <div className="lg:col-span-7 bg-white p-8 rounded-3xl border border-[#decab1] shadow-sm">
          {submitted ? (
            <div className="py-16 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="font-serif text-2xl font-bold text-[#132820]">
                Message Received!
              </h3>
              <p className="text-xs text-[#68513e] max-w-sm mx-auto leading-relaxed">
                Thank you, <strong>{formData.name}</strong>. A member of the Sisodiya Farm family will review your message and reply via email or phone within 4 business hours.
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="mt-4 bg-[#83142e] text-white px-6 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <h3 className="font-serif text-xl font-bold text-[#132820] mb-2">
                Send Us an Inquiry
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-[#132820] mb-1">
                    Your Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Ananya Rathore"
                    className="w-full bg-[#faf7f0] border border-[#decab1] rounded-lg p-2.5 focus:outline-none focus:border-[#83142e]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#132820] mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="e.g. ananya@example.com"
                    className="w-full bg-[#faf7f0] border border-[#decab1] rounded-lg p-2.5 focus:outline-none focus:border-[#83142e]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-[#132820] mb-1">
                    Phone / WhatsApp (Optional)
                  </label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="e.g. 98765 43210"
                    className="w-full bg-[#faf7f0] border border-[#decab1] rounded-lg p-2.5 focus:outline-none focus:border-[#83142e]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#132820] mb-1">
                    Topic of Discussion
                  </label>
                  <select
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    className="w-full bg-[#faf7f0] border border-[#decab1] rounded-lg p-2.5 focus:outline-none focus:border-[#83142e] text-[#132820]"
                  >
                    <option>General Flower Inquiry</option>
                    <option>Retail Bouquet Order Support</option>
                    <option>Wholesale / Event Bulk Order (200+ Stems)</option>
                    <option>Mandir & Puja Petals Requirement</option>
                    <option>Farm Visit & Consultation</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#132820] mb-1">
                  Your Message or Question *
                </label>
                <textarea
                  required
                  rows="4"
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Tell us about the delivery date, occasion, stem requirements or specific questions..."
                  className="w-full bg-[#faf7f0] border border-[#decab1] rounded-lg p-2.5 focus:outline-none focus:border-[#83142e]"
                ></textarea>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full bg-[#83142e] hover:bg-[#9f1239] text-white py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider transition shadow-lg shadow-rose-950/20 flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>Transmit Inquiry to Farm Desk</span>
                </button>
              </div>
            </form>
          )}
        </div>

      </div>

      {/* Frequently Asked Questions */}
      <section className="bg-[#faf7f0] p-8 sm:p-12 rounded-3xl border border-[#decab1] space-y-6">
        <div className="text-center max-w-xl mx-auto space-y-1">
          <Badge variant="forest">Clear Answers</Badge>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#132820]">
            Frequently Asked Questions
          </h2>
          <p className="text-xs text-[#7f634b]">
            Everything you need to know about our daily harvest and delivery processes.
          </p>
        </div>

        <div className="max-w-3xl mx-auto divide-y divide-[#decab1] bg-white rounded-2xl border border-[#decab1] overflow-hidden">
          {farmInfo.faqs.map((faq, idx) => (
            <div key={idx} className="p-4 sm:p-5">
              <button
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full text-left font-serif font-bold text-sm text-[#132820] flex items-center justify-between gap-4"
              >
                <span>{faq.q}</span>
                <ChevronDown className={`w-4 h-4 text-[#8a5922] shrink-0 transition-transform ${openFaq === idx ? 'rotate-180' : ''}`} />
              </button>
              {openFaq === idx && (
                <p className="mt-3 text-xs text-[#68513e] leading-relaxed border-t border-[#f4eee1] pt-3">
                  {faq.a}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

    </div>
  );
};
