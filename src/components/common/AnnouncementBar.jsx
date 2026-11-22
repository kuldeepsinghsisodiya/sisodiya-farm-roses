import React from 'react';
import { Sparkles, MapPin, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

export const AnnouncementBar = () => {
  return (
    <div className="bg-[#132820] text-[#faf7f0] border-b border-[#234338] text-xs py-2 px-4 transition-all">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-2 text-center md:text-left">
        <div className="flex items-center gap-2 justify-center font-medium tracking-wide">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span className="text-[#c59231] font-semibold">Today's Harvest Active:</span>
          <span>500–1,000 fresh red roses picked at 5:00 AM • Rajasthan, India</span>
        </div>

        <div className="hidden lg:flex items-center gap-6 text-[#decab1]">
          <span className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#c59231]" />
            Same-day packaging & cold-hydration
          </span>
          <span className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#c59231]" />
            Farm to door across Rajasthan & North India
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-[#e1c379] font-medium hidden sm:inline">Use code <strong className="text-white underline decoration-[#c59231]">FIRSTROSE</strong> for 10% off</span>
          <Link
            to="/wholesale"
            className="text-white bg-[#83142e] hover:bg-[#9f1239] px-2.5 py-0.5 rounded text-[11px] font-semibold transition"
          >
            Wholesale Lots (200+)
          </Link>
        </div>
      </div>
    </div>
  );
};
