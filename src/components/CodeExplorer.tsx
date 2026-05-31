import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GAS_FILES_SOURCE, GasFile } from '../types';
import { FileCode, Search, Copy, CheckCircle2, Download, Terminal, ChevronRight, Check } from 'lucide-react';

export default function CodeExplorer() {
  const [activeFile, setActiveFile] = useState<GasFile>(GAS_FILES_SOURCE[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedFile, setCopiedFile] = useState<string | null>(null);

  const filteredFiles = GAS_FILES_SOURCE.filter(f => 
    f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    f.desc.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCopyCode = (file: GasFile) => {
    navigator.clipboard.writeText(file.content);
    setCopiedFile(file.name);
    setTimeout(() => setCopiedFile(null), 2000);
  };

  const handleDownloadAll = () => {
    GAS_FILES_SOURCE.forEach(file => {
      const element = document.createElement("a");
      const fileBlob = new Blob([file.content], {type: 'text/javascript'});
      element.href = URL.createObjectURL(fileBlob);
      element.download = file.name;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* File Drawer List */}
      <div className="lg:col-span-4 space-y-4">
        {/* Search Sidebar Input */}
        <div className="bg-white border border-slate-200 rounded-xl p-3 flex items-center gap-2.5 shadow-2xs">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="text"
            placeholder="Cari file backend (.gs)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent border-none text-xs text-slate-900 focus:outline-none w-full placeholder-slate-400 font-semibold"
          />
        </div>

        {/* GAS Files List */}
        <div className="space-y-2.5">
          {filteredFiles.map((file) => {
            const isSelected = activeFile.name === file.name;
            return (
              <button
                key={file.name}
                onClick={() => setActiveFile(file)}
                className={`w-full p-4 rounded-xl text-left border transition relative block group cursor-pointer ${
                  isSelected
                    ? 'bg-indigo-50/40 border-indigo-400 shadow-sm shadow-indigo-100'
                    : 'bg-white hover:bg-slate-50 border-slate-200 shadow-2xs'
                }`}
              >
                {isSelected && (
                  <div className="absolute top-0 right-0 w-2.5 h-2.5 bg-indigo-500 rounded-bl-md" />
                )}
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-xl border shrink-0 transition ${
                    isSelected
                      ? 'bg-indigo-100 text-indigo-700 border-indigo-200'
                      : 'bg-slate-50 text-slate-500 border-slate-200 group-hover:text-slate-800'
                  }`}>
                    <FileCode className="w-4.5 h-4.5" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold font-mono text-slate-900 flex items-center gap-1.5">
                      {file.name}
                      <span className="text-[9px] font-bold font-sans text-indigo-700 uppercase tracking-wide px-1.5 py-0.2 rounded bg-indigo-50 border border-indigo-100">GAS</span>
                    </h4>
                    <p className="text-[10px] text-slate-500 mt-1 line-clamp-2 leading-relaxed font-normal">
                      {file.desc}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Bulk Download Card button */}
        <button
          onClick={handleDownloadAll}
          className="w-full mt-2 py-2.5 px-4 rounded-xl border border-dashed border-slate-300 hover:border-indigo-500 hover:bg-indigo-50/20 text-slate-500 hover:text-indigo-600 font-bold text-xs flex items-center justify-center gap-2.5 transition cursor-pointer bg-white"
        >
          <Download className="w-4 h-4" />
          <span>Download Semua File (.gs)</span>
        </button>
      </div>

      {/* Code Editor Preview Panel */}
      <div className="lg:col-span-8 flex flex-col h-[600px] bg-slate-950 border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="bg-slate-50 border-b border-slate-200 px-5 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-450/90 bg-rose-500" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-450/90 bg-amber-400" />
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-450/90 bg-emerald-500" />
            </div>
            <div className="h-4 w-px bg-slate-200" />
            <span className="text-xs font-mono text-slate-700 flex items-center gap-1.5 font-bold">
              <Terminal className="w-3.5 h-3.5 text-indigo-600" /> Hasa_Store_GAS / {activeFile.name}
            </span>
          </div>

          <button
            onClick={() => handleCopyCode(activeFile)}
            className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 hover:text-slate-900 text-slate-700 font-bold text-xs flex items-center gap-1.5 transition select-none cursor-pointer shadow-2xs"
          >
            {copiedFile === activeFile.name ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700 font-bold">Tersalin!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Salin File</span>
              </>
            )}
          </button>
        </div>

        {/* Code Content Editor Area */}
        <div className="p-4 flex-1 overflow-auto bg-[#0b101c] font-mono text-xs text-slate-300 leading-relaxed scrollbar-thin select-text">
          <pre className="select-text">
            <code>{activeFile.content}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
