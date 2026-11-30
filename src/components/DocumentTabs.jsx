import React, { useRef } from 'react';
import { Plus, X, Layers, ShieldCheck } from 'lucide-react';
import { isWordDocument } from '../utils/docxParser';

export default function DocumentTabs({
  documents = [],
  activeDocIndex = 0,
  onSelectDoc,
  onRemoveDoc,
  onAddFiles,
  onApplyFixedToAll,
  hasFixedIdentity,
  isLoading,
}) {
  const fileInputRef = useRef(null);

  const handleFiles = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const valid = Array.from(e.target.files).filter((f) => {
        const name = f.name.toLowerCase();
        return (
          name.endsWith('.pdf') ||
          name.endsWith('.docx') ||
          name.endsWith('.doc') ||
          f.type === 'application/pdf' ||
          isWordDocument(f)
        );
      });
      if (valid.length > 0) {
        onAddFiles?.(valid);
      }
      e.target.value = '';
    }
  };

  return (
    <div className="bg-white border border-black/[0.08] rounded-xl p-3 mb-4 shadow-tactile">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2.5 mb-2.5 border-b border-black/[0.06] text-xs">
        <div className="flex items-center gap-2 text-[#525252]">
          <Layers className="w-4 h-4 text-[#737373]" strokeWidth={1.5} />
          <span className="font-medium text-[#171717] tabular-nums">
            {documents.length} {documents.length === 1 ? 'document' : 'documents'} loaded
          </span>
          <span className="text-black/15">•</span>
          <span className="text-[#737373]">
            Select a tab to edit
          </span>
        </div>

        <div className="flex items-center gap-2">
          {hasFixedIdentity && documents.length > 1 && (
            <button
              onClick={onApplyFixedToAll}
              disabled={isLoading}
              type="button"
              className="h-8 inline-flex items-center gap-1.5 px-3 bg-[#dc2626] hover:bg-[#b91c1c] text-white font-medium rounded-lg transition-colors text-xs cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Apply defaults to all</span>
            </button>
          )}

          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoading}
            type="button"
            className="h-8 inline-flex items-center gap-1.5 px-3 bg-white border border-black/[0.08] hover:bg-[#f4f4f5] text-[#171717] font-medium rounded-lg transition-colors text-xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-[#525252]" strokeWidth={1.5} />
            <span>Add document</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf, .docx, .doc, application/pdf, application/vnd.openxmlformats-officedocument.wordprocessingml.document, application/msword"
            multiple
            className="hidden"
            onChange={handleFiles}
          />
        </div>
      </div>

      {/* Document Chips / Tabs (Cuttle-inspired subtle rose active surface) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-0.5 text-xs">
        {documents.map((doc, idx) => {
          const isActive = idx === activeDocIndex;
          const isModified = doc.sections?.personalTags?.some(
            (t) => t.currentValue !== t.originalValue || t.isRemoved
          );
          const isDocx = doc.docType === 'docx' || isWordDocument(doc.fileName);

          return (
            <div
              key={doc.id || idx}
              onClick={() => onSelectDoc(idx)}
              className={`group h-8 flex items-center gap-2 px-2.5 rounded-lg border cursor-pointer select-none transition-colors shrink-0 ${
                isActive
                  ? 'bg-[#fff1f2] border-[#fecdd3] text-[#171717] font-medium'
                  : 'bg-[#fafafa] border-black/[0.08] text-[#525252] hover:bg-[#f4f4f5] hover:text-[#171717]'
              }`}
            >
              <span
                className={`text-[10px] font-mono px-1.5 py-0.5 rounded-[4px] font-medium ${
                  isActive
                    ? 'bg-[#dc2626] text-white'
                    : 'bg-white border border-black/[0.08] text-[#525252]'
                }`}
              >
                {isDocx ? 'DOCX' : 'PDF'}
              </span>

              <span className="truncate max-w-[160px]" title={doc.fileName}>
                {doc.fileName}
              </span>

              {isModified && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#dc2626] shrink-0" title="Modified" />
              )}

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onRemoveDoc(idx);
                }}
                className="text-[#737373] hover:text-[#dc2626] p-0.5 rounded transition-colors cursor-pointer"
                title="Remove document"
              >
                <X className="w-3.5 h-3.5" strokeWidth={1.5} />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
