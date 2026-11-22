import React from 'react';
import { MessageCircle } from 'lucide-react';
import { farmConfig, getWhatsAppUrl } from '../../config/farmConfig';

export const WhatsAppButton = () => {
  const url = getWhatsAppUrl(
    `Hello ${farmConfig.farmName}! I'm interested in ordering fresh red roses from your ${farmConfig.city} farm. Could you share today's harvest availability and live rates?`
  );

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 left-6 z-40 flex items-center gap-2.5 bg-[#25D366] hover:bg-[#20ba59] text-white px-4 py-3 rounded-full shadow-2xl hover:shadow-emerald-900/40 transition-all duration-300 group hover:scale-105 border-2 border-white/40"
      aria-label="Direct Farm WhatsApp Chat"
      title={`Chat with ${farmConfig.farmName} Manager`}
    >
      <div className="relative">
        <MessageCircle className="w-5 h-5 fill-current" />
        <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-white rounded-full animate-ping" />
      </div>
      <div className="text-left hidden sm:block">
        <p className="text-[11px] leading-none uppercase font-semibold tracking-wider text-emerald-950">
          Farm Desk
        </p>
        <p className="text-xs font-bold leading-tight">
          WhatsApp Inquiry
        </p>
      </div>
    </a>
  );
};
