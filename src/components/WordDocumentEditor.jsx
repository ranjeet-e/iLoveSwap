import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  ListOrdered,
  Image as ImageIcon,
  Plus,
  Undo,
  Redo,
  Save,
  Eye,
  Trash2,
  Check,
  ChevronDown,
} from 'lucide-react';
import {
  convertHtmlToDocxBytes,
  convertHtmlToPdfBytes,
  convertSectionsToHtml,
} from '../utils/docxConverter';

export default function WordDocumentEditor({
  sections,
  fileName,
  onSwitchToPdf,
  onDocxUpdated,
}) {
  const editorRef = useRef(null);
  const fileInputRef = useRef(null);
  const replaceImgInputRef = useRef(null);

  const [selectedImg, setSelectedImg] = useState(null);
  const [isSaved, setIsSaved] = useState(true);
  const [lastSavedTime, setLastSavedTime] = useState('Synced');
  const [showSectionMenu, setShowSectionMenu] = useState(false);

  // Initialize HTML content from sections
  useEffect(() => {
    if (sections) {
      const initialHtml = convertSectionsToHtml(sections);
      if (editorRef.current) {
        editorRef.current.innerHTML = initialHtml;
      }
    }
  }, [sections]);

  // Synchronize edits back to DOCX and PDF
  const syncDocument = useCallback(
    async (content) => {
      try {
        setIsSaved(false);
        const docxBytes = await convertHtmlToDocxBytes(content, fileName);
        const pdfBytes = await convertHtmlToPdfBytes(content, fileName);

        if (docxBytes && onDocxUpdated) {
          onDocxUpdated({
            htmlContent: content,
            modifiedDocxBytes: docxBytes,
            modifiedPdfBytes: pdfBytes,
          });
        }
        setIsSaved(true);
        setLastSavedTime(
          `Synced ${new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })}`
        );
      } catch (err) {
        console.error('Auto-sync error:', err);
        setIsSaved(true);
      }
    },
    [fileName, onDocxUpdated]
  );

  // Debounced auto-save on input
  const debounceTimerRef = useRef(null);
  const handleEditorInput = () => {
    if (!editorRef.current) return;
    const currentHtml = editorRef.current.innerHTML;
    setIsSaved(false);

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = setTimeout(() => {
      syncDocument(currentHtml);
    }, 700);
  };

  // Text formatting execution
  const executeCommand = (cmd, val = null) => {
    document.execCommand(cmd, false, val);
    if (editorRef.current) {
      editorRef.current.focus();
    }
    handleEditorInput();
  };

  // Insert custom image from user device
  const handleInsertImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result;
      if (!dataUrl || !editorRef.current) return;

      const imgWrapper = document.createElement('div');
      imgWrapper.className = 'doc-image-block text-center my-4 relative inline-block max-w-full';
      imgWrapper.innerHTML = `
        <img src="${dataUrl}" alt="Inserted Image" class="mx-auto rounded border border-black/10 max-h-72 object-contain cursor-pointer" />
      `;

      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0 && editorRef.current.contains(selection.anchorNode)) {
        const range = selection.getRangeAt(0);
        range.insertNode(imgWrapper);
      } else {
        editorRef.current.appendChild(imgWrapper);
      }

      handleEditorInput();
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Replace existing clicked image
  const handleReplaceImage = (e) => {
    const file = e.target.files?.[0];
    if (!file || !selectedImg) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result;
      if (dataUrl) {
        selectedImg.src = dataUrl;
        handleEditorInput();
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Delete clicked image
  const handleDeleteImage = () => {
    if (!selectedImg) return;
    const parentBlock = selectedImg.closest('.doc-image-block') || selectedImg;
    parentBlock.remove();
    setSelectedImg(null);
    handleEditorInput();
  };

  // Resize clicked image
  const handleResizeImage = (widthPercent) => {
    if (!selectedImg) return;
    selectedImg.style.width = widthPercent;
    selectedImg.style.height = 'auto';
    handleEditorInput();
  };

  // Insert a new structured section
  const handleInsertSection = (sectionType) => {
    setShowSectionMenu(false);
    if (!editorRef.current) return;
    const secDiv = document.createElement('div');
    secDiv.className = 'my-4';

    if (sectionType === 'aim') {
      secDiv.innerHTML = `
        <h3 class="text-base font-semibold text-[#171717] mt-4 mb-1">Aim:</h3>
        <p class="text-sm text-[#3f3f46] my-1 leading-relaxed">Enter aim description here.</p>
      `;
    } else if (sectionType === 'objectives') {
      secDiv.innerHTML = `
        <h3 class="text-base font-semibold text-[#171717] mt-4 mb-1">Objectives:</h3>
        <ul class="list-disc ml-5 text-sm text-[#3f3f46] space-y-1 my-1">
          <li>Objective 1</li>
          <li>Objective 2</li>
        </ul>
      `;
    } else if (sectionType === 'table') {
      secDiv.innerHTML = `
        <table class="w-full border border-black/15 my-3 text-sm">
          <thead>
            <tr class="bg-[#fafafa] border-b border-black/15">
              <th class="px-3 py-2 text-left font-medium text-[#171717] border-r border-black/15">Parameter</th>
              <th class="px-3 py-2 text-left font-medium text-[#171717]">Value</th>
            </tr>
          </thead>
          <tbody>
            <tr class="border-b border-black/10">
              <td class="px-3 py-2 border-r border-black/10 font-medium text-[#525252]">Identifier</td>
              <td class="px-3 py-2 text-[#171717]">Value</td>
            </tr>
            <tr class="border-b border-black/10">
              <td class="px-3 py-2 border-r border-black/10 font-medium text-[#525252]">Status</td>
              <td class="px-3 py-2 text-[#171717]">Active</td>
            </tr>
          </tbody>
        </table>
      `;
    } else if (sectionType === 'conclusion') {
      secDiv.innerHTML = `
        <h3 class="text-base font-semibold text-[#171717] mt-5 mb-1">Conclusion:</h3>
        <p class="text-sm text-[#3f3f46] my-1 leading-relaxed">Summary of findings and final remarks.</p>
      `;
    }

    editorRef.current.appendChild(secDiv);
    handleEditorInput();
  };

  // Click on image inside editor to select and show floating controls
  const handleEditorClick = (e) => {
    if (e.target.tagName?.toLowerCase() === 'img') {
      setSelectedImg(e.target);
    } else {
      setSelectedImg(null);
    }
  };

  const iconBtnClass =
    'w-8 h-8 inline-flex items-center justify-center rounded-lg text-[#525252] hover:text-[#171717] hover:bg-[#f4f4f5] active:scale-[0.97] transition-[background-color,color,transform] duration-150 ease-craft cursor-pointer';

  return (
    <div className="bg-dot-grid rounded-2xl border border-black/[0.08] flex flex-col min-h-[820px] overflow-hidden">
      {/* 1. Precision Word Ribbon Toolbar */}
      <div className="bg-white/95 backdrop-blur-xs border-b border-black/[0.08] px-3 py-2 flex flex-wrap items-center justify-between gap-2 sticky top-16 z-30">
        {/* Left Formatting Groups */}
        <div className="flex items-center flex-wrap gap-1 text-xs text-[#525252]">
          {/* Undo / Redo */}
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => executeCommand('undo')}
              className={iconBtnClass}
              title="Undo"
            >
              <Undo className="w-4 h-4" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => executeCommand('redo')}
              className={iconBtnClass}
              title="Redo"
            >
              <Redo className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>

          <div className="h-4 w-px bg-black/[0.08] mx-1" />

          {/* Heading Selector */}
          <select
            onChange={(e) => {
              const val = e.target.value;
              if (val === 'p') executeCommand('formatBlock', '<p>');
              else if (val === 'h1') executeCommand('formatBlock', '<h1>');
              else if (val === 'h2') executeCommand('formatBlock', '<h2>');
              else if (val === 'h3') executeCommand('formatBlock', '<h3>');
              else if (val === 'pre') executeCommand('formatBlock', '<pre>');
            }}
            className="h-8 border border-black/[0.08] rounded-lg px-2.5 text-xs font-medium bg-white text-[#171717] hover:border-black/[0.16] focus:outline-none focus:border-[#dc2626] cursor-pointer transition-colors"
          >
            <option value="p">Normal text</option>
            <option value="h1">Title (H1)</option>
            <option value="h2">Heading (H2)</option>
            <option value="h3">Subheading (H3)</option>
            <option value="pre">Code block</option>
          </select>

          <div className="h-4 w-px bg-black/[0.08] mx-1" />

          {/* Bold, Italic, Underline, Strikethrough */}
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => executeCommand('bold')}
              className={iconBtnClass}
              title="Bold"
            >
              <Bold className="w-4 h-4" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => executeCommand('italic')}
              className={iconBtnClass}
              title="Italic"
            >
              <Italic className="w-4 h-4" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => executeCommand('underline')}
              className={iconBtnClass}
              title="Underline"
            >
              <Underline className="w-4 h-4" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => executeCommand('strikeThrough')}
              className={iconBtnClass}
              title="Strikethrough"
            >
              <Strikethrough className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>

          <div className="h-4 w-px bg-black/[0.08] mx-1" />

          {/* Alignments */}
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => executeCommand('justifyLeft')}
              className={iconBtnClass}
              title="Align left"
            >
              <AlignLeft className="w-4 h-4" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => executeCommand('justifyCenter')}
              className={iconBtnClass}
              title="Align center"
            >
              <AlignCenter className="w-4 h-4" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => executeCommand('justifyRight')}
              className={iconBtnClass}
              title="Align right"
            >
              <AlignRight className="w-4 h-4" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => executeCommand('justifyFull')}
              className={iconBtnClass}
              title="Justify"
            >
              <AlignJustify className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>

          <div className="h-4 w-px bg-black/[0.08] mx-1" />

          {/* Lists */}
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => executeCommand('insertUnorderedList')}
              className={iconBtnClass}
              title="Bullet list"
            >
              <List className="w-4 h-4" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => executeCommand('insertOrderedList')}
              className={iconBtnClass}
              title="Numbered list"
            >
              <ListOrdered className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>

          <div className="h-4 w-px bg-black/[0.08] mx-1" />

          {/* Insert Image */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="h-8 inline-flex items-center gap-1.5 px-2.5 bg-white hover:bg-[#f4f4f5] border border-black/[0.08] rounded-lg text-xs font-medium text-[#171717] transition-colors cursor-pointer"
            title="Insert image from device"
          >
            <ImageIcon className="w-4 h-4 text-[#525252]" strokeWidth={1.5} />
            <span>Image</span>
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleInsertImage}
            accept="image/*"
            className="hidden"
          />

          {/* Insert Section Menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowSectionMenu((v) => !v)}
              className="h-8 inline-flex items-center gap-1.5 px-2.5 bg-white hover:bg-[#f4f4f5] border border-black/[0.08] rounded-lg text-xs font-medium text-[#171717] transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#525252]" strokeWidth={1.5} />
              <span>Section</span>
              <ChevronDown className="w-3.5 h-3.5 text-[#737373]" strokeWidth={1.5} />
            </button>
            {showSectionMenu && (
              <div className="absolute left-0 top-full mt-1.5 w-44 bg-white border border-black/[0.08] rounded-xl shadow-popover py-1.5 z-50">
                <button
                  type="button"
                  onClick={() => handleInsertSection('aim')}
                  className="w-full text-left px-3 py-1.5 hover:bg-[#f4f4f5] text-[#171717] text-xs font-medium cursor-pointer"
                >
                  Aim section
                </button>
                <button
                  type="button"
                  onClick={() => handleInsertSection('objectives')}
                  className="w-full text-left px-3 py-1.5 hover:bg-[#f4f4f5] text-[#171717] text-xs font-medium cursor-pointer"
                >
                  Objectives list
                </button>
                <button
                  type="button"
                  onClick={() => handleInsertSection('table')}
                  className="w-full text-left px-3 py-1.5 hover:bg-[#f4f4f5] text-[#171717] text-xs font-medium cursor-pointer"
                >
                  Metadata table
                </button>
                <button
                  type="button"
                  onClick={() => handleInsertSection('conclusion')}
                  className="w-full text-left px-3 py-1.5 hover:bg-[#f4f4f5] text-[#171717] text-xs font-medium cursor-pointer"
                >
                  Conclusion section
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Toolbar: Sync Status & Actions */}
        <div className="flex items-center gap-2 text-xs">
          <div className="inline-flex items-center gap-1.5 px-2 text-[#737373] font-mono text-[11px] tabular-nums">
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isSaved ? 'bg-[#16a34a]' : 'bg-[#dc2626]'
              }`}
            />
            <span className="hidden sm:inline">
              {isSaved ? lastSavedTime : 'Syncing...'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => syncDocument(editorRef.current?.innerHTML || '')}
            className="h-8 inline-flex items-center gap-1.5 px-3 bg-[#171717] hover:bg-black active:scale-[0.98] text-white rounded-lg font-medium cursor-pointer transition-[background-color,transform] duration-150 ease-craft"
            title="Save changes to DOCX and PDF"
          >
            <Save className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>Apply</span>
            <kbd className="hidden md:inline-block font-mono text-[10px] px-1 py-0.5 rounded bg-white/15 text-white/90">
              ⌘S
            </kbd>
          </button>

          <button
            type="button"
            onClick={onSwitchToPdf}
            className="h-8 inline-flex items-center gap-1.5 px-3 bg-white border border-black/[0.08] hover:bg-[#f4f4f5] text-[#171717] rounded-lg font-medium cursor-pointer transition-colors"
            title="Switch to PDF preview and section tools"
          >
            <Eye className="w-4 h-4 text-[#dc2626]" strokeWidth={1.5} />
            <span>PDF preview</span>
          </button>
        </div>
      </div>

      {/* Floating Selected Image Controls */}
      {selectedImg && (
        <div className="bg-[#171717] text-white text-xs px-4 py-2 flex flex-wrap items-center justify-between gap-3 sticky top-28 z-40 border-b border-white/10">
          <span className="font-medium text-white/90">Selected image</span>
          <div className="flex items-center gap-1.5">
            <span className="text-white/50 mr-1 font-mono text-[11px]">Width:</span>
            {['25%', '50%', '75%', '100%'].map((pct) => (
              <button
                key={pct}
                type="button"
                onClick={() => handleResizeImage(pct)}
                className="px-2 py-1 bg-white/10 hover:bg-white/20 rounded-md font-mono text-[11px] tabular-nums cursor-pointer transition-colors"
              >
                {pct}
              </button>
            ))}
            <div className="h-3.5 w-px bg-white/15 mx-1" />
            <button
              type="button"
              onClick={() => replaceImgInputRef.current?.click()}
              className="px-2.5 py-1 bg-white text-[#171717] hover:bg-white/90 rounded-md font-medium cursor-pointer transition-colors"
            >
              Replace
            </button>
            <button
              type="button"
              onClick={handleDeleteImage}
              className="px-2.5 py-1 bg-[#dc2626] hover:bg-[#b91c1c] rounded-md font-medium inline-flex items-center gap-1 cursor-pointer transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Delete</span>
            </button>
          </div>
          <input
            type="file"
            ref={replaceImgInputRef}
            onChange={handleReplaceImage}
            accept="image/*"
            className="hidden"
          />
        </div>
      )}

      {/* 2. Document Page Canvas (A4 Paper Simulation) */}
      <div className="flex-1 overflow-auto p-5 sm:p-10 flex justify-center items-start">
        <div
          ref={editorRef}
          contentEditable={true}
          suppressContentEditableWarning={true}
          onInput={handleEditorInput}
          onClick={handleEditorClick}
          className="w-full max-w-[820px] min-h-[1120px] bg-white border border-black/[0.08] shadow-paper rounded-[4px] p-10 sm:p-14 text-[#171717] leading-relaxed outline-none focus:ring-1 focus:ring-[#dc2626]/40 transition-shadow"
        />
      </div>
    </div>
  );
}
