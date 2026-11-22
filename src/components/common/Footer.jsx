import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Flower2, Phone, Mail, MapPin, Clock, ArrowRight, ShieldCheck, Heart, Sparkles } from 'lucide-react';
import { farmInfo } from '../../data/farmData';
import { farmConfig } from '../../config/farmConfig';
import { useCart } from '../../context/CartContext';

export const Footer = () => {
  const [emailInput, setEmailInput] = useState('');
  const { showToast } = useCart();

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!emailInput || !emailInput.includes('@')) {
      showToast('Please enter a valid email address', 'error');
      return;
    }
    showToast('Subscribed to Sisodiya Farm harvest bulletins!');
    setEmailInput('');
  };

  return (
    <footer className="bg-[#0e1d18] text-[#faf7f0] border-t border-[#234338] relative overflow-hidden">
      {/* Decorative subtle pattern element */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-[#83142e]/10 via-[#c59231]/5 to-transparent rounded-full blur-3xl pointer-events-none" />

      {/* Trust bar before main footer */}
      <div className="border-b border-[#1c362e] py-8 bg-[#132820]/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-center md:text-left">
            <div className="flex items-center gap-3 justify-center md:justify-start">
              <div className="w-10 h-10 rounded-full bg-[#1b382d] flex items-center justify-center text-[#c59231]">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <p className="font-semibold text-sm text-[#faf7f0]">5:00 AM Dawn Harvest</p>
                <p className="text-xs text-[#9bc2b0]">Plucked daily in Rajasthan</p>
              </div>
            </div>

            <div className="flex items-center gap-3 justify-center md:justify-start">
              <div className="w-10 h-10 rounded-full bg-[#1b382d] flex items-center justify-center text-[#c59231]">
                <Flower2 className="w-5 h-5" />
              </div>
              <div>
                <p className="font-semibold text-sm text-[#faf7f0]">500–1,000 Daily Stems</p>
                <p className="text-xs text-[#9bc2b0]">Zero old warehouse inventory</p>
              </div>
            </div>

            <div className="flex items-center gap-3 justify-center md:justify-start">
              <div className="w-10 h-10 rounded-full bg-[#1b382d] flex items-center justify-center text-[#c59231]">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <p className="font-semibold text-sm text-[#faf7f0]">7–10 Days Living Vase Life</p>
                <p className="text-xs text-[#9bc2b0]">Grade-A Taj Mahal & Dutch reds</p>
              </div>
            </div>

            <div className="flex items-center gap-3 justify-center md:justify-start">
              <div className="w-10 h-10 rounded-full bg-[#1b382d] flex items-center justify-center text-[#c59231]">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <p className="font-semibold text-sm text-[#faf7f0]">Wholesale Event Crates</p>
                <p className="text-xs text-[#9bc2b0]">Direct farm price from 200 stems</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#83142e] flex items-center justify-center border border-[#c59231]">
                <span className="font-serif font-bold text-lg text-white">S</span>
              </div>
              <div>
                <span className="font-serif text-2xl font-bold tracking-tight text-white">{farmConfig.farmName}</span>
                <span className="block text-[11px] font-medium tracking-widest uppercase text-[#c59231]">
                  Fresh From Our Farm • {farmConfig.city}, {farmConfig.state}
                </span>
              </div>
            </div>

            <p className="text-sm text-[#c5dcd0] leading-relaxed pr-4">
              We are a genuine family-owned rose farm situated in {farmConfig.city}, {farmConfig.state}, India. Every morning at first light, our growers harvest 500 to 1,000 velvety red roses nurtured by desert sunlight and drip irrigation. We deliver directly to homes, florists, and wedding venues.
            </p>

            {/* Newsletter */}
            <div className="pt-2">
              <p className="text-xs font-semibold text-[#decab1] uppercase tracking-wider mb-2">
                Join Farm Harvest Bulletins
              </p>
              <form onSubmit={handleSubscribe} className="flex max-w-md">
                <input
                  type="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="Enter your email"
                  className="bg-[#1b382d] text-white px-3.5 py-2.5 rounded-l-lg text-sm border border-[#2c5445] focus:outline-none focus:border-[#c59231] flex-1 placeholder:text-[#9bc2b0]/60"
                />
                <button
                  type="submit"
                  className="bg-[#83142e] hover:bg-[#9f1239] text-white px-4 rounded-r-lg text-sm font-medium transition flex items-center gap-1.5"
                >
                  <span>Join</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>
              <span className="text-[11px] text-[#9bc2b0] mt-1 block">Receive morning harvest availability and seasonal festival dates.</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-serif text-base font-semibold text-[#faf7f0] mb-4 tracking-wide border-b border-[#234338] pb-2 inline-block">
              Shop Fresh Roses
            </h4>
            <ul className="space-y-2.5 text-sm text-[#c5dcd0]">
              <li>
                <Link to="/shop" className="hover:text-[#e1c379] transition">All Red Rose Harvests</Link>
              </li>
              <li>
                <Link to="/shop?category=bouquets" className="hover:text-[#e1c379] transition">Hand-Tied Bunches</Link>
              </li>
              <li>
                <Link to="/shop?category=luxury" className="hover:text-[#e1c379] transition">Royal Arrangements</Link>
              </li>
              <li>
                <Link to="/shop?category=petals" className="hover:text-[#e1c379] transition">Pooja & Mandir Petals</Link>
              </li>
              <li>
                <Link to="/product/royal-rajputana-20" className="hover:text-[#e1c379] transition">The Royal Rajputana 20</Link>
              </li>
              <li>
                <Link to="/product/sisodiya-grand-50" className="hover:text-[#e1c379] transition">Grand Crimson Fifty</Link>
              </li>
            </ul>
          </div>

          {/* Wholesale & Farm Story */}
          <div>
            <h4 className="font-serif text-base font-semibold text-[#faf7f0] mb-4 tracking-wide border-b border-[#234338] pb-2 inline-block">
              Farm & Wholesale
            </h4>
            <ul className="space-y-2.5 text-sm text-[#c5dcd0]">
              <li>
                <Link to="/wholesale" className="hover:text-[#e1c379] transition font-medium text-[#e1c379]">Wholesale Event Orders (200–1000)</Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#e1c379] transition">About Sisodiya Family Farm</Link>
              </li>
              <li>
                <Link to="/about#process" className="hover:text-[#e1c379] transition">Dawn Harvesting Ritual</Link>
              </li>
              <li>
                <Link to="/about#sustainability" className="hover:text-[#e1c379] transition">Drip Irrigation in Rajasthan</Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#e1c379] transition">Farm Visits & Contact</Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-[#e1c379] transition">Shopping Basket</Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-[#e1c379] text-[#eed37c] font-semibold transition flex items-center gap-1">
                  <span>Farm Owner Portal</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Verified Business Contact Placeholders */}
          <div>
            <h4 className="font-serif text-base font-semibold text-[#faf7f0] mb-4 tracking-wide border-b border-[#234338] pb-2 inline-block">
              Farm Location & Contact
            </h4>
            <div className="space-y-3 text-xs text-[#c5dcd0]">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#c59231] shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-white block">Estate Location:</span>
                  <span className="text-[#9bc2b0]">
                    {farmConfig.address || `${farmConfig.farmName}, ${farmConfig.city}, ${farmConfig.state}, India`}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-[#c59231] shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-white block">Farm Desk Phone:</span>
                  {farmConfig.phone ? (
                    <a href={`tel:${farmConfig.phone}`} className="text-[#9bc2b0] hover:text-white transition">
                      {farmConfig.phone}
                    </a>
                  ) : (
                    <span className="text-[#eed37c]/80 italic">Configure in src/config/farmConfig.js</span>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-[#c59231] shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-white block">Email Dispatch:</span>
                  {farmConfig.email ? (
                    <a href={`mailto:${farmConfig.email}`} className="text-[#9bc2b0] hover:text-white transition">
                      {farmConfig.email}
                    </a>
                  ) : (
                    <span className="text-[#eed37c]/80 italic">Configure in src/config/farmConfig.js</span>
                  )}
                </div>
              </div>

              <div className="pt-2 text-[11px] text-[#decab1] bg-[#1b382d]/70 p-2.5 rounded border border-[#2c5445]/60">
                <p className="font-semibold text-[#eed37c]">Harvest Note:</p>
                <p>{farmConfig.operatingHours}</p>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-6 border-t border-[#1c362e] flex flex-col sm:flex-row items-center justify-between text-xs text-[#9bc2b0] gap-4">
          <p>
            © {new Date().getFullYear()} Sisodiya Farm Roses. All rights reserved. Grown with pride in Rajasthan, India.
          </p>
          <div className="flex items-center gap-4 text-[11px]">
            <span>100% Farm-Grown</span>
            <span>•</span>
            <span>Zero Middlemen</span>
            <span>•</span>
            <span>Daily Harvest 500–1000 Stems</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
