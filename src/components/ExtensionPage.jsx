import React, { useState } from 'react';
import { Download, Puzzle, CheckCircle, ArrowLeft, Shield, Zap, FileText } from 'lucide-react';
import { downloadExtensionZip } from '../utils/extensionDownloader';

export default function ExtensionPage({ onBackToHome }) {
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  const handleDownload = async () => {
    try {
      setIsDownloading(true);
      await downloadExtensionZip();
      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 4000);
    } catch (err) {
      console.error('Failed to bundle extension zip:', err);
      alert('Could not download extension zip: ' + err.message);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6">
      <div className="mb-6">
        <button
          onClick={onBackToHome}
          type="button"
          className="inline-flex items-center gap-1.5 text-xs text-[#737373] hover:text-[#171717] font-medium transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
          <span>Back to editor</span>
        </button>
      </div>

      {/* Main Extension Card on Dot-Grid */}
      <div className="bg-dot-grid-subtle border border-black/[0.08] rounded-2xl p-8 sm:p-12 text-center mb-8 shadow-paper">
        <div className="w-11 h-11 bg-[#fff1f2] border border-[#fecdd3] text-[#dc2626] rounded-xl flex items-center justify-center mx-auto mb-5">
          <Puzzle className="w-5 h-5" strokeWidth={1.5} />
        </div>

        <h1 className="text-2xl sm:text-3xl font-medium text-[#171717] tracking-[-0.02em]">
          iLoveSwap for Google Chrome
        </h1>
        <p className="mt-2.5 text-sm text-[#525252] max-w-lg mx-auto leading-relaxed">
          Process PDFs and Word documents directly inside your browser. Works completely offline with zero data uploads.
        </p>

        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={handleDownload}
            disabled={isDownloading}
            type="button"
            className="h-11 inline-flex items-center justify-center gap-2 px-6 bg-[#dc2626] hover:bg-[#b91c1c] active:scale-[0.98] text-white font-medium text-sm rounded-[10px] transition-[background-color,transform] duration-150 ease-craft cursor-pointer w-full sm:w-auto"
          >
            <Download className="w-4 h-4" strokeWidth={1.5} />
            <span>
              {isDownloading
                ? 'Packaging extension...'
                : downloadSuccess
                ? 'Extension downloaded'
                : 'Download extension (.zip)'}
            </span>
          </button>
        </div>

        {downloadSuccess && (
          <p className="mt-4 text-xs text-[#16a34a] font-medium inline-flex items-center justify-center gap-1.5">
            <CheckCircle className="w-4 h-4" strokeWidth={1.5} />
            <span>ZIP downloaded. Follow the three steps below to load it into Chrome.</span>
          </p>
        )}
      </div>

      {/* 3-Step Setup Guide (Cuttle-inspired numbered pill badges) */}
      <div className="mb-10">
        <h2 className="text-sm font-medium text-[#171717] mb-4">
          Install in 3 steps
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              step: '1',
              title: 'Extract the ZIP',
              desc: (
                <>
                  Download <code className="bg-[#f4f4f5] px-1.5 py-0.5 rounded text-[11px] font-mono text-[#171717]">iLoveSwap-Chrome-Extension.zip</code> and unzip it to a local folder.
                </>
              ),
            },
            {
              step: '2',
              title: 'Open Extensions',
              desc: (
                <>
                  Navigate to <code className="bg-[#f4f4f5] px-1.5 py-0.5 rounded text-[11px] font-mono text-[#171717]">chrome://extensions</code> and enable Developer mode in the top-right corner.
                </>
              ),
            },
            {
              step: '3',
              title: 'Load unpacked',
              desc: (
                <>
                  Click Load unpacked in the top-left corner and select the extracted folder.
                </>
              ),
            },
          ].map((item) => (
            <div
              key={item.step}
              className="bg-white border border-black/[0.08] rounded-xl p-5 shadow-tactile"
            >
              <div className="inline-flex items-center gap-2 mb-3">
                <span className="w-5 h-5 rounded-full bg-[#dc2626] text-white font-mono text-[11px] font-medium inline-flex items-center justify-center">
                  {item.step}
                </span>
                <h3 className="text-sm font-medium text-[#171717]">
                  {item.title}
                </h3>
              </div>
              <p className="text-xs text-[#525252] leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Quiet Feature Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 border-t border-black/[0.08] pt-6 text-xs text-[#525252]">
        <div className="flex items-start gap-2.5">
          <Shield className="w-4 h-4 text-[#525252] shrink-0 mt-0.5" strokeWidth={1.5} />
          <div>
            <p className="font-medium text-[#171717]">Private and local</p>
            <p className="text-[#737373] mt-0.5">Operates in browser memory with zero server uploads.</p>
          </div>
        </div>

        <div className="flex items-start gap-2.5">
          <Zap className="w-4 h-4 text-[#525252] shrink-0 mt-0.5" strokeWidth={1.5} />
          <div>
            <p className="font-medium text-[#171717]">Instant access</p>
            <p className="text-[#737373] mt-0.5">Open the extension from your toolbar anytime.</p>
          </div>
        </div>

        <div className="flex items-start gap-2.5">
          <FileText className="w-4 h-4 text-[#525252] shrink-0 mt-0.5" strokeWidth={1.5} />
          <div>
            <p className="font-medium text-[#171717]">PDF and Word</p>
            <p className="text-[#737373] mt-0.5">Supports both PDF and .docx workflows.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
