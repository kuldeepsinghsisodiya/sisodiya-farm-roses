import React from 'react';

export const Badge = ({ children, variant = 'rose', className = '' }) => {
  const styles = {
    rose: 'bg-[#83142e] text-white border-rose-900',
    gold: 'bg-[#c59231] text-stone-900 border-gold-600',
    forest: 'bg-[#132820] text-[#eed37c] border-[#254b3c]',
    cream: 'bg-[#f4eee1] text-[#68513e] border-[#decab1]',
    emerald: 'bg-emerald-900/80 text-emerald-200 border-emerald-700'
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide border uppercase ${styles[variant] || styles.rose} ${className}`}
    >
      {children}
    </span>
  );
};
