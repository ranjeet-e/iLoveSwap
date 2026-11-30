import React, { useState, useEffect } from 'react';
import { FileArchive, Download } from 'lucide-react';

export default function ExportBar({
  onDownloadPdf,
  onDownloadDocx,
  onDownloadAllZip,
  totalDocs = 1,
  defaultFileName,
  sections,
  isExporting,
}) {
  const [fileName, setFileName] = useState('');

  useEffect(() => {
    let nameVal = '';
    let idVal = '';
    let titleVal = '';

    if (sections?.personalTags) {
      sections.personalTags.forEach((tag) => {
        const k = (tag.key || tag.label || '').toLowerCase();
        if ((k.includes('author') || k.includes('name')) && tag.currentValue) {
          nameVal = tag.currentValue.replace(/\s+/g, '_');
        }
        if ((k.includes('ref') || k.includes('id') || k.includes('code')) && tag.currentValue) {
          idVal = tag.currentValue.replace(/\s+/g, '');
        }
        if ((k.includes('title') || k.includes('subject') || k.includes('doc')) && tag.currentValue) {
          titleVal = tag.currentValue.replace(/\s+/g, '_');
        }
      });
    }

    if (defaultFileName) {
      const base = defaultFileName.replace(/\.(pdf|docx?)$/i, '');
      if (nameVal && idVal) {
        setFileName(`${base}_${nameVal}_${idVal}`);
      } else if (nameVal) {
        setFileName(`${base}_${nameVal}`);
      } else {
        setFileName(`${base}_Modified`);
      }
    } else if (titleVal) {
      setFileName(`${titleVal}_Modified`);
    } else {
      setFileName('Document_Modified');
    }
  }, [sections, defaultFileName]);

  return (
    <div className="fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur-xs border-t border-black/[0.08] py-3 px-4 sm:px-8 z-40">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <span className="text-[#737373] font-medium shrink-0">Output filename</span>
          <input
            type="text"
            value={fileName}
            onChange={(e) => setFileName(e.target.value)}
            className="h-9 border border-black/[0.1] rounded-lg px-3 font-mono text-xs font-medium text-[#171717] bg-[#fafafa] w-full sm:w-64 focus:bg-white focus:border-[#dc2626] focus:outline-none transition-colors"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end flex-wrap">
          <button
            onClick={() => onDownloadDocx(fileName)}
            disabled={isExporting}
            type="button"
            className="h-9 inline-flex items-center gap-1.5 px-4 bg-white border border-black/[0.1] rounded-lg text-[#171717] hover:bg-[#f4f4f5] active:scale-[0.98] font-medium transition-[background-color,transform] duration-150 ease-craft cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#525252]" strokeWidth={1.5} />
            <span>Download Word (.docx)</span>
          </button>

          <button
            onClick={() => onDownloadPdf(fileName)}
            disabled={isExporting}
            type="button"
            className={`h-9 inline-flex items-center gap-1.5 px-4 rounded-lg font-medium transition-[background-color,transform] duration-150 ease-craft active:scale-[0.98] cursor-pointer ${
              totalDocs > 1
                ? 'bg-white border border-black/[0.1] text-[#171717] hover:bg-[#f4f4f5]'
                : 'bg-[#dc2626] hover:bg-[#b91c1c] text-white'
            }`}
          >
            <Download className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>{isExporting ? 'Generating...' : totalDocs > 1 ? 'Download current PDF' : 'Download PDF'}</span>
          </button>

          {totalDocs > 1 && (
            <button
              onClick={onDownloadAllZip}
              disabled={isExporting}
              type="button"
              className="h-9 inline-flex items-center gap-1.5 px-4 bg-[#dc2626] hover:bg-[#b91c1c] active:scale-[0.98] text-white rounded-lg font-medium transition-[background-color,transform] duration-150 ease-craft cursor-pointer"
            >
              <FileArchive className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span className="tabular-nums">Download all {totalDocs} (.zip)</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
