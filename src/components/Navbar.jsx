import React from 'react';
import { Download, RefreshCw, Puzzle } from 'lucide-react';

export default function Navbar({
  onReset,
  onDownloadExtension,
  onOpenExtensionPage,
  hasDocument,
  fileName,
  totalDocs = 1,
  numPages,
}) {
  return (
    <header className="bg-white/95 backdrop-blur-xs border-b border-black/[0.08] sticky top-0 z-40 select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Left: Brand & beside-logo attribution */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div
            onClick={onReset}
            className="flex items-baseline gap-2.5 cursor-pointer group"
          >
            <span className="text-[18px] font-semibold tracking-[-0.02em] text-[#171717] group-hover:text-black transition-colors">
              iLove<span className="text-[#dc2626]">Swap</span>
            </span>
            <span className="text-xs text-[#737373] font-normal">
              by ranjeet epili
            </span>
          </div>
        </div>

        {/* Center: intentionally empty */}

        {/* Right Action Buttons */}
        <div className="flex items-center gap-2 text-xs">
          {hasDocument && (
            <div className="hidden md:flex items-center text-xs text-[#737373] mr-2 max-w-[240px] truncate font-mono">
              <span className="truncate font-medium text-[#171717]">
                {totalDocs > 1 ? `${totalDocs} files` : fileName}
              </span>
              {numPages && (
                <span className="text-[#737373] ml-1.5 tabular-nums">({numPages}p)</span>
              )}
            </div>
          )}

          <button
            onClick={onOpenExtensionPage}
            type="button"
            className="h-9 inline-flex items-center gap-1.5 px-3 bg-white border border-black/[0.08] hover:bg-[#f4f4f5] text-[#171717] rounded-lg font-medium transition-colors cursor-pointer"
            title="View Chrome Extension Setup"
          >
            <Puzzle className="w-4 h-4 text-[#525252]" strokeWidth={1.5} />
            <span className="hidden sm:inline">Extension guide</span>
            <span className="sm:hidden">Guide</span>
          </button>

          <button
            onClick={onDownloadExtension}
            type="button"
            className="h-9 inline-flex items-center gap-1.5 px-3.5 bg-[#171717] hover:bg-black active:scale-[0.98] text-white rounded-lg font-medium transition-[background-color,transform] duration-150 ease-craft cursor-pointer"
            title="Download Chrome Extension (.zip)"
          >
            <Download className="w-4 h-4" strokeWidth={1.5} />
            <span className="hidden sm:inline">Download extension</span>
            <span className="sm:hidden">ZIP</span>
          </button>

          {hasDocument && (
            <button
              onClick={onReset}
              type="button"
              className="h-9 inline-flex items-center gap-1.5 px-3 bg-white border border-black/[0.08] rounded-lg text-[#525252] hover:text-[#171717] hover:bg-[#f4f4f5] font-medium transition-colors cursor-pointer"
              title="Close files and return home"
            >
              <RefreshCw className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Close</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
