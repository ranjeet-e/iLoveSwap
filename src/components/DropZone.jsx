import React, { useRef, useState } from 'react';
import { Upload, ShieldCheck } from 'lucide-react';
import { isWordDocument } from '../utils/docxParser';

/**
 * Tactile folded-corner paper file glyph (inspired by macOS/Cuttle file cards).
 */
function FoldedFileBadge({ ext, accent = false }) {
  return (
    <div
      className={`relative w-11 h-14 rounded-lg border flex flex-col items-center justify-end pb-2 select-none transition-transform duration-200 ease-craft ${
        accent
          ? 'bg-[#fff1f2] border-[#fecdd3]'
          : 'bg-white border-black/[0.08] shadow-tactile'
      }`}
    >
      {/* Folded top-right corner */}
      <div
        className={`absolute top-0 right-0 w-3.5 h-3.5 rounded-bl-md border-l border-b ${
          accent
            ? 'bg-[#ffe4e6] border-[#fecdd3]'
            : 'bg-[#f4f4f5] border-black/[0.08]'
        }`}
      />
      <span
        className={`font-mono text-[10px] font-medium px-1.5 py-0.5 rounded-[4px] ${
          accent
            ? 'bg-[#dc2626] text-white'
            : 'bg-[#f4f4f5] text-[#525252]'
        }`}
      >
        {ext}
      </span>
    </div>
  );
}

export default function DropZone({
  onFilesSelected,
  isLoading,
  loadingStatus,
}) {
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const filterSupportedFiles = (fileList) => {
    return Array.from(fileList).filter((f) => {
      const name = f.name.toLowerCase();
      return (
        name.endsWith('.pdf') ||
        name.endsWith('.docx') ||
        name.endsWith('.doc') ||
        f.type === 'application/pdf' ||
        isWordDocument(f)
      );
    });
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const valid = filterSupportedFiles(e.dataTransfer.files);
      if (valid.length > 0) {
        onFilesSelected(valid);
      }
    }
  };

  const handleFileInputChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const valid = filterSupportedFiles(e.target.files);
      if (valid.length > 0) {
        onFilesSelected(valid);
      }
    }
  };

  const triggerUpload = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="bg-dot-grid-subtle rounded-2xl border border-black/[0.06] py-12 sm:py-16 px-4 sm:px-8 max-w-5xl mx-auto my-4">
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf, .docx, .doc, application/pdf, application/vnd.openxmlformats-officedocument.wordprocessingml.document, application/msword"
        multiple
        className="hidden"
        onChange={handleFileInputChange}
      />

      {/* Composed Hero Copy */}
      <div className="text-center max-w-2xl mx-auto mb-10">
        <h1 className="text-3xl sm:text-[42px] font-medium text-[#171717] tracking-[-0.025em] leading-[1.12]">
          Edit, redact, and transform PDF and Word documents
        </h1>
        <p className="mt-4 text-base sm:text-[17px] text-[#525252] leading-relaxed max-w-xl mx-auto">
          100% free, private, and running entirely inside your browser.
        </p>
      </div>

      {/* Central Tactile Upload Surface */}
      <div className="max-w-2xl mx-auto">
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`rounded-2xl border p-8 sm:p-10 text-center transition-[background-color,border-color,transform] duration-200 ease-craft ${
            isDragging
              ? 'bg-[#fff1f2]/70 border-[#dc2626] scale-[0.995]'
              : 'bg-white border-black/[0.08] shadow-paper hover:border-black/[0.14]'
          }`}
        >
          <div className="flex flex-col items-center justify-center">
            {/* Tactile folded-corner file pair */}
            <div className="flex items-center justify-center gap-3 mb-6">
              <div className="-rotate-3">
                <FoldedFileBadge ext="PDF" accent />
              </div>
              <div className="rotate-3">
                <FoldedFileBadge ext="DOCX" />
              </div>
            </div>

            <button
              onClick={triggerUpload}
              disabled={isLoading}
              type="button"
              className="h-11 px-7 bg-[#dc2626] hover:bg-[#b91c1c] active:scale-[0.98] text-white font-medium text-sm rounded-[10px] transition-[background-color,transform] duration-150 ease-craft cursor-pointer inline-flex items-center gap-2.5 disabled:opacity-60"
            >
              <Upload className="w-4 h-4" strokeWidth={1.5} />
              <span>{isLoading ? 'Processing document...' : 'Select PDF or Word files'}</span>
            </button>

            <p className="text-[13px] text-[#737373] mt-3">
              or drop PDF or Word documents here
            </p>

            {/* Quiet mono metadata row */}
            <div className="mt-6 pt-5 border-t border-black/[0.06] w-full flex flex-wrap items-center justify-center gap-3 text-xs text-[#737373]">
              <span className="font-mono text-[11px] text-[#525252]">PDF · DOCX · DOC</span>
              <span className="text-black/15">•</span>
              <span className="inline-flex items-center gap-1.5 text-[#525252]">
                <ShieldCheck className="w-4 h-4 text-[#16a34a]" strokeWidth={1.5} />
                <span>Zero server uploads (100% client-side)</span>
              </span>
            </div>

            {isLoading && (
              <p className="mt-4 text-xs text-[#dc2626] font-medium">
                {loadingStatus || 'Parsing document in browser memory'}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Signature Branching Pipeline Visual (Inspired by Git-style Doc Flow) */}
      <div className="hidden md:block max-w-3xl mx-auto mt-10 select-none" aria-hidden="true">
        <div className="relative flex items-center justify-between px-4">
          {/* Left Source Node */}
          <div className="bg-white border border-black/[0.08] rounded-xl px-3.5 py-2.5 shadow-tactile flex items-center gap-3 z-10">
            <div className="w-7 h-8 rounded border border-black/[0.08] bg-[#fafafa] flex items-center justify-center font-mono text-[9px] font-medium text-[#dc2626]">
              PDF
            </div>
            <div>
              <div className="text-xs font-medium text-[#171717]">Source file</div>
              <div className="font-mono text-[11px] text-[#737373] tabular-nums">Local RAM</div>
            </div>
          </div>

          {/* Center SVG Branching Graph */}
          <div className="flex-1 -mx-2 relative h-28">
            <svg
              viewBox="0 0 420 112"
              fill="none"
              className="w-full h-full overflow-visible"
              preserveAspectRatio="none"
            >
              {/* Main trunk */}
              <path d="M 0 56 L 160 56" stroke="#171717" strokeWidth="1.5" />
              {/* Top branch to Word Mode */}
              <path
                d="M 110 56 C 145 56, 145 24, 185 24 L 412 24"
                stroke="#171717"
                strokeWidth="1.5"
              />
              {/* Bottom branch to Clean PDF */}
              <path
                d="M 155 56 C 190 56, 190 88, 230 88 L 412 88"
                stroke="#171717"
                strokeWidth="1.5"
              />

              {/* Trunk nodes */}
              <circle cx="52" cy="56" r="3.5" fill="#ffffff" stroke="#171717" strokeWidth="1.5" />
              <circle cx="110" cy="56" r="3.5" fill="#ffffff" stroke="#171717" strokeWidth="1.5" />
              <circle cx="155" cy="56" r="3.5" fill="#ffffff" stroke="#171717" strokeWidth="1.5" />

              {/* Top branch nodes */}
              <circle cx="265" cy="24" r="3.5" fill="#ffffff" stroke="#171717" strokeWidth="1.5" />
              <circle cx="412" cy="24" r="5" fill="#dc2626" stroke="#ffffff" strokeWidth="2" />

              {/* Bottom branch nodes */}
              <circle cx="305" cy="88" r="3.5" fill="#ffffff" stroke="#171717" strokeWidth="1.5" />
              <circle cx="412" cy="88" r="5" fill="#dc2626" stroke="#ffffff" strokeWidth="2" />
            </svg>

            {/* Branch Labels */}
            <div className="absolute left-[43%] top-0 -translate-y-1 bg-white border border-black/[0.08] rounded-full px-2.5 py-0.5 shadow-tactile flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#dc2626]" />
              <span className="font-mono text-[11px] text-[#171717] font-medium">word-mode</span>
            </div>
            <div className="absolute left-[50%] bottom-0 translate-y-1 bg-white border border-black/[0.08] rounded-full px-2.5 py-0.5 shadow-tactile flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#525252]" />
              <span className="font-mono text-[11px] text-[#525252]">redact-sync</span>
            </div>
          </div>

          {/* Right Output Nodes */}
          <div className="flex flex-col gap-3 z-10">
            <div className="bg-white border border-black/[0.08] rounded-xl px-3.5 py-2 shadow-tactile flex items-center gap-2.5">
              <span className="font-mono text-[10px] font-medium px-1.5 py-0.5 rounded bg-[#171717] text-white">
                DOCX
              </span>
              <span className="text-xs font-medium text-[#171717]">Editable Word</span>
            </div>
            <div className="bg-white border border-black/[0.08] rounded-xl px-3.5 py-2 shadow-tactile flex items-center gap-2.5">
              <span className="font-mono text-[10px] font-medium px-1.5 py-0.5 rounded bg-[#dc2626] text-white">
                PDF
              </span>
              <span className="text-xs font-medium text-[#171717]">Exported PDF</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
