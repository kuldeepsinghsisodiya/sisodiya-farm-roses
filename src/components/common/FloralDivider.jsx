import React from 'react';

/**
 * FloralDivider - Royal Rajasthani Botanical / Rose Ornamental Divider
 * Used for luxury brand accents above and below headlines.
 */
export const FloralDivider = ({ className = "my-4", variant = "gold" }) => {
  const isGold = variant === "gold";
  const lineColor = isGold
    ? "from-transparent via-[#c59231]/70 to-[#eed37c]"
    : "from-transparent via-[#8B1E3F]/70 to-[#be123c]";
  const lineColorRev = isGold
    ? "from-[#eed37c] via-[#c59231]/70 to-transparent"
    : "from-[#be123c] via-[#8B1E3F]/70 to-transparent";

  return (
    <div className={`flex items-center justify-center gap-3 sm:gap-4 select-none ${className}`}>
      {/* Left tapering gold rule */}
      <div className={`h-[1px] w-16 sm:w-32 bg-gradient-to-r ${lineColor}`} />

      {/* Royal Botanical Floral Rose Crest */}
      <div className="flex items-center gap-1.5 shrink-0 text-[#eed37c] drop-shadow-[0_0_8px_rgba(212,175,55,0.4)]">
        {/* Left leaf petal */}
        <svg
          className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#c59231] rotate-[-45deg] opacity-80"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M12 2C8 6 6 11 6 15c0 3.3 2.7 6 6 6s6-2.7 6-6c0-4-2-9-6-13z" />
        </svg>

        {/* Small gold diamond */}
        <span className="w-1.5 h-1.5 rotate-45 bg-[#eed37c] rounded-[1px] shadow-[0_0_6px_#eed37c]" />

        {/* Center Royal Rose Petal Crown */}
        <svg
          className="w-5 h-5 sm:w-6 sm:h-6 text-[#eed37c]"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          {/* Central Rose Bloom Bud */}
          <path d="M12 3C10.5 5.5 9 8 9 11c0 2 1.3 3.6 3 4 1.7-.4 3-2 3-4 0-3-1.5-5.5-3-8z" opacity="0.95" />
          {/* Left curved guard petal */}
          <path d="M7.5 10c-1.5 1.5-2 3.5-1.5 5.5 1 .5 2.5.3 3.5-.5-1-1.5-1.5-3-2-5z" opacity="0.8" />
          {/* Right curved guard petal */}
          <path d="M16.5 10c1.5 1.5 2 3.5 1.5 5.5-1 .5-2.5.3-3.5-.5 1-1.5 1.5-3 2-5z" opacity="0.8" />
          {/* Base Calyx */}
          <path d="M10 16c1 .8 3 .8 4 0 .3 1.5-.5 3-2 3.5-1.5-.5-2.3-2-2-3.5z" opacity="0.85" />
        </svg>

        {/* Small gold diamond */}
        <span className="w-1.5 h-1.5 rotate-45 bg-[#eed37c] rounded-[1px] shadow-[0_0_6px_#eed37c]" />

        {/* Right leaf petal */}
        <svg
          className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#c59231] rotate-[45deg] opacity-80"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M12 2C8 6 6 11 6 15c0 3.3 2.7 6 6 6s6-2.7 6-6c0-4-2-9-6-13z" />
        </svg>
      </div>

      {/* Right tapering gold rule */}
      <div className={`h-[1px] w-16 sm:w-32 bg-gradient-to-r ${lineColorRev}`} />
    </div>
  );
};
