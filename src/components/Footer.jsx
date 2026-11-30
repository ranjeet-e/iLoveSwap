import React from 'react';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-black/[0.08] py-5 text-xs text-[#737373] select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-baseline gap-2">
          <span className="font-semibold text-[#171717] tracking-[-0.015em] text-sm">
            iLove<span className="text-[#dc2626]">Swap</span>
          </span>
          <span className="text-[#737373] font-normal text-xs">
            by ranjeet epili
          </span>
        </div>

        <div className="text-xs text-[#737373]">
          100% client-side. No files ever leave your device.
        </div>
      </div>
    </footer>
  );
}
