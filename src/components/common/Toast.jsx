import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useCart } from '../../context/CartContext';

export const Toast = () => {
  const { toastMessage } = useCart();

  if (!toastMessage) return null;

  const isSuccess = toastMessage.type === 'success';
  const isError = toastMessage.type === 'error';

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-fade-in max-w-sm w-full">
      <div
        className={`flex items-center gap-3 p-4 rounded-xl shadow-2xl border backdrop-blur-md ${
          isSuccess
            ? 'bg-[#132820]/95 text-white border-[#c59231]/40'
            : isError
            ? 'bg-[#83142e]/95 text-white border-red-400/40'
            : 'bg-[#1b382d]/95 text-white border-emerald-400/30'
        }`}
      >
        <div className="shrink-0">
          {isSuccess && <CheckCircle2 className="w-5 h-5 text-[#eed37c]" />}
          {isError && <AlertCircle className="w-5 h-5 text-red-300" />}
          {!isSuccess && !isError && <Info className="w-5 h-5 text-emerald-300" />}
        </div>
        <div className="flex-1 text-sm font-medium leading-snug">
          {toastMessage.message}
        </div>
      </div>
    </div>
  );
};
