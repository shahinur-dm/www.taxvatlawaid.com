'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Bold,
  Code,
  Eye,
  Heading2,
  Heading3,
  Image as ImageIcon,
  Italic,
  Link2,
  List,
  ListOrdered,
  Pilcrow,
  Quote,
  Table,
  X,
} from 'lucide-react';

interface RichTextBlogEditorProps {
  value: string;
  onChange: (html: string) => void;
}

const INTERNAL_LINKS = [
  { label: 'Book a Consultation (/booking)', url: '/booking' },
  { label: 'Our Services Directory (/services)', url: '/services' },
  { label: 'Tax & VAT Return Services', url: '/services/tax-vat-return-services' },
  { label: 'Appellate Tribunal Services', url: '/services/tax-vat-appeal-tribunal' },
  { label: 'RJSC Company Registration', url: '/services/rjsc-company-registration' },
  { label: 'High Court Writ Petitions', url: '/services/high-court-writ-petition' },
  { label: 'Contact Chamber (/contact)', url: '/contact' },
  { label: 'Legal Blog (/blog)', url: '/blog' },
];

export function RichTextBlogEditor({ value, onChange }: RichTextBlogEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<'visual' | 'html' | 'preview'>('visual');

  // Inline modals for link & image insertion
  const [linkModalOpen, setLinkModalOpen] = useState(false);
  const [linkText, setLinkText] = useState('');
  const [linkUrl, setLinkUrl] = useState('/booking');

  const [imgModalOpen, setImgModalOpen] = useState(false);
  const [imgUrl, setImgUrl] = useState('/images/about-chamber.jpg');
  const [imgAlt, setImgAlt] = useState('');

  useEffect(() => {
    if (mode === 'visual' && editorRef.current) {
      if (editorRef.current.innerHTML !== value) {
        editorRef.current.innerHTML = value || '';
      }
    }
  }, [mode, value]);

  const syncFromDom = () => {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const exec = (command: string, arg?: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false, arg);
    syncFromDom();
  };

  const insertHtmlAtCursor = (html: string) => {
    if (mode === 'html') {
      onChange(`${value}\n${html}`);
      return;
    }
    editorRef.current?.focus();
    const ok = document.execCommand('insertHTML', false, html);
    if (!ok && editorRef.current) {
      editorRef.current.innerHTML = `${editorRef.current.innerHTML}${html}`;
    }
    syncFromDom();
  };

  const handleInsertTable = () => {
    const tableHtml = `
<table>
  <thead>
    <tr><th>Statutory Item</th><th>Requirement / Timeline</th></tr>
  </thead>
  <tbody>
    <tr><td>Compliance Filing</td><td>Check applicable NBR schedule</td></tr>
    <tr><td>Supporting Proof</td><td>Verified challan &amp; documents</td></tr>
  </tbody>
</table><p></p>`;
    insertHtmlAtCursor(tableHtml);
  };

  const handleInsertLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkUrl.trim()) return;
    const label = linkText.trim() || linkUrl.trim();
    const isExternal = /^https?:\/\//i.test(linkUrl) && !linkUrl.includes('taxvatlawaid.com');
    const html = `<a href="${linkUrl.trim()}"${
      isExternal ? ' target="_blank" rel="noopener noreferrer"' : ''
    }>${label}</a> `;
    insertHtmlAtCursor(html);
    setLinkModalOpen(false);
    setLinkText('');
  };

  const handleInsertImage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!imgUrl.trim()) return;
    const altSafe = (imgAlt.trim() || 'TaxVat LawAid legal guidance visual').replace(/"/g, '&quot;');
    const html = `<figure class="my-4"><img src="${imgUrl.trim()}" alt="${altSafe}" class="rounded-lg w-full max-w-2xl" /></figure><p></p>`;
    insertHtmlAtCursor(html);
    setImgModalOpen(false);
    setImgAlt('');
  };

  const handleBodyImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setImgUrl((ev.target?.result as string) || '');
      if (!imgAlt) {
        setImgAlt(file.name.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' '));
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="rounded-xl border border-slate-300 bg-white overflow-hidden">
      {/* Toolbar */}
      <div className="bg-slate-50 border-b border-slate-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1">
          {mode === 'visual' && (
            <>
              <button
                type="button"
                onClick={() => exec('formatBlock', '<h2>')}
                title="Heading H2"
                className="p-1.5 rounded hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-0.5"
              >
                <Heading2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => exec('formatBlock', '<h3>')}
                title="Subheading H3"
                className="p-1.5 rounded hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-0.5"
              >
                <Heading3 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => exec('formatBlock', '<p>')}
                title="Paragraph"
                className="p-1.5 rounded hover:bg-slate-200 text-slate-700"
              >
                <Pilcrow className="w-4 h-4" />
              </button>
              <span className="h-4 w-px bg-slate-300 mx-1" />
              <button
                type="button"
                onClick={() => exec('bold')}
                title="Bold"
                className="p-1.5 rounded hover:bg-slate-200 text-slate-700"
              >
                <Bold className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => exec('italic')}
                title="Italic"
                className="p-1.5 rounded hover:bg-slate-200 text-slate-700"
              >
                <Italic className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => exec('insertUnorderedList')}
                title="Bullet List"
                className="p-1.5 rounded hover:bg-slate-200 text-slate-700"
              >
                <List className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => exec('insertOrderedList')}
                title="Numbered List"
                className="p-1.5 rounded hover:bg-slate-200 text-slate-700"
              >
                <ListOrdered className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => exec('formatBlock', '<blockquote>')}
                title="Blockquote"
                className="p-1.5 rounded hover:bg-slate-200 text-slate-700"
              >
                <Quote className="w-4 h-4" />
              </button>
              <span className="h-4 w-px bg-slate-300 mx-1" />
              <button
                type="button"
                onClick={handleInsertTable}
                title="Insert Table"
                className="p-1.5 rounded hover:bg-slate-200 text-slate-700"
              >
                <Table className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setLinkModalOpen(true)}
                title="Insert Internal / External Link"
                className="p-1.5 rounded hover:bg-slate-200 text-slate-700"
              >
                <Link2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setImgModalOpen(true)}
                title="Insert Image with Alt Text"
                className="p-1.5 rounded hover:bg-slate-200 text-slate-700"
              >
                <ImageIcon className="w-4 h-4" />
              </button>
            </>
          )}
        </div>

        {/* Mode Switcher */}
        <div className="flex bg-slate-200/70 p-0.5 rounded-lg text-[11px] font-bold">
          <button
            type="button"
            onClick={() => setMode('visual')}
            className={`px-2.5 py-1 rounded-md transition ${
              mode === 'visual' ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            Visual
          </button>
          <button
            type="button"
            onClick={() => setMode('html')}
            className={`px-2.5 py-1 rounded-md transition inline-flex items-center gap-1 ${
              mode === 'html' ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            <Code className="w-3 h-3" /> HTML
          </button>
          <button
            type="button"
            onClick={() => setMode('preview')}
            className={`px-2.5 py-1 rounded-md transition inline-flex items-center gap-1 ${
              mode === 'preview' ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            <Eye className="w-3 h-3" /> Preview
          </button>
        </div>
      </div>

      {/* Editor Surface */}
      {mode === 'visual' && (
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={syncFromDom}
          onBlur={syncFromDom}
          className="min-h-[340px] max-h-[560px] overflow-y-auto p-5 text-sm text-slate-800 leading-relaxed focus:outline-none
            [&_h2]:font-serif [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-navy-900 [&_h2]:mt-5 [&_h2]:mb-2
            [&_h3]:font-serif [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-navy-800 [&_h3]:mt-4 [&_h3]:mb-1.5
            [&_p]:mb-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:mb-3
            [&_blockquote]:border-l-4 [&_blockquote]:border-champagne-500 [&_blockquote]:bg-ivory-50 [&_blockquote]:px-4 [&_blockquote]:py-2 [&_blockquote]:italic [&_blockquote]:my-3
            [&_a]:text-champagne-700 [&_a]:underline [&_table]:w-full [&_table]:border-collapse [&_th]:bg-slate-100 [&_th]:p-2 [&_th]:border [&_td]:p-2 [&_td]:border"
        />
      )}

      {mode === 'html' && (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={15}
          className="w-full p-4 font-mono text-xs text-slate-800 bg-slate-50 focus:outline-none"
          placeholder="<h2>Section Heading</h2><p>Write article content...</p>"
        />
      )}

      {mode === 'preview' && (
        <div
          className="min-h-[340px] max-h-[560px] overflow-y-auto p-6 bg-ivory-50 text-charcoal-800
            [&_h2]:font-serif [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-midnight-900 [&_h2]:mt-6 [&_h2]:mb-3
            [&_h3]:font-serif [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-midnight-900 [&_h3]:mt-5 [&_h3]:mb-2
            [&_p]:mb-4 [&_p]:leading-7 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:mb-4
            [&_blockquote]:border-l-4 [&_blockquote]:border-champagne-500 [&_blockquote]:bg-white [&_blockquote]:px-5 [&_blockquote]:py-3 [&_blockquote]:italic [&_blockquote]:my-4
            [&_a]:text-champagne-700 [&_a]:underline [&_table]:w-full [&_table]:border-collapse [&_th]:bg-ivory-100 [&_th]:p-2.5 [&_th]:border [&_td]:p-2.5 [&_td]:border"
          dangerouslySetInnerHTML={{
            __html: value || '<p class="text-slate-400 italic">Nothing written yet...</p>',
          }}
        />
      )}

      {/* Insert Link Modal */}
      {linkModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4"
          onClick={() => setLinkModalOpen(false)}
        >
          <div
            className="bg-white rounded-xl max-w-md w-full p-5 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-slate-900">Insert Link</h4>
              <button type="button" onClick={() => setLinkModalOpen(false)}>
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Quick Internal Page
                </label>
                <select
                  value=""
                  onChange={(e) => {
                    if (e.target.value) setLinkUrl(e.target.value);
                  }}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-slate-50"
                >
                  <option value="">Choose an internal service or page...</option>
                  {INTERNAL_LINKS.map((l) => (
                    <option key={l.url} value={l.url}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Anchor Text
                </label>
                <input
                  value={linkText}
                  onChange={(e) => setLinkText(e.target.value)}
                  placeholder="e.g., schedule a tax consultation"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Destination URL
                </label>
                <input
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="/booking or https://nbr.gov.bd"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setLinkModalOpen(false)}
                  className="px-3.5 py-2 border rounded-lg text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleInsertLink}
                  className="px-4 py-2 bg-navy-900 text-white rounded-lg text-xs font-bold"
                >
                  Insert Link
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Insert Image Modal */}
      {imgModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4"
          onClick={() => setImgModalOpen(false)}
        >
          <div
            className="bg-white rounded-xl max-w-md w-full p-5 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-slate-900">
                Insert Inline Image &amp; Alt Text
              </h4>
              <button type="button" onClick={() => setImgModalOpen(false)}>
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Upload or Paste Image URL
                </label>
                <div className="flex gap-2">
                  <input
                    value={imgUrl}
                    onChange={(e) => setImgUrl(e.target.value)}
                    placeholder="/images/about-chamber.jpg"
                    className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-xs"
                  />
                  <label className="px-3 py-2 bg-slate-100 border border-slate-300 rounded-lg text-xs font-bold cursor-pointer">
                    File
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp"
                      onChange={handleBodyImageFile}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Image Alt Text (Required for SEO)
                </label>
                <input
                  value={imgAlt}
                  onChange={(e) => setImgAlt(e.target.value)}
                  placeholder="Descriptive alt text for search engines"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setImgModalOpen(false)}
                  className="px-3.5 py-2 border rounded-lg text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleInsertImage}
                  className="px-4 py-2 bg-navy-900 text-white rounded-lg text-xs font-bold"
                >
                  Insert Image
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
