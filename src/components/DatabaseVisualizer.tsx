import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { SHEET_SCHEMAS, SheetSchema } from '../types';
import { Database, FolderHeart, ShieldAlert, ShoppingBag, Terminal, CheckCircle2, Copy, Tag, RefreshCw, Layers, AlertTriangle, X } from 'lucide-react';

export default function DatabaseVisualizer() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeSheet, setActiveSheet] = useState<SheetSchema | null>(SHEET_SCHEMAS[0]);
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [sandboxLogs, setSandboxLogs] = useState<string[]>([]);
  const [synthSuccess, setSynthSuccess] = useState(false);
  const [copiedHeader, setCopiedHeader] = useState<string | null>(null);

  // Confirmation Modal State
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    isLoading: boolean;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
    isLoading: false
  });

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && confirmModal.isOpen) {
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [confirmModal.isOpen]);

  const categories = [
    { id: 'all', label: 'Semua Sheet (22)' },
    { id: 'core', label: 'Pondasi Inti' },
    { id: 'product', label: 'Struktur Produk' },
    { id: 'ecommerce', label: 'Transaksi E-Commerce' },
    { id: 'content', label: 'Pengelola Konten' },
  ];

  const filteredSheets = SHEET_SCHEMAS.filter(
    (sheet) => selectedCategory === 'all' || sheet.category === selectedCategory
  );

  const handleCopyHeaders = (sheet: SheetSchema) => {
    const headersText = sheet.headers.map(h => h.name).join('\t');
    navigator.clipboard.writeText(headersText);
    setCopiedHeader(sheet.name);
    setTimeout(() => setCopiedHeader(null), 2000);
  };

  const handleSynthesize = () => {
    setIsSynthesizing(true);
    setSynthSuccess(false);
    setSandboxLogs([]);
    
    const sheetsList = SHEET_SCHEMAS.map(s => s.name);
    let index = 0;

    const interval = setInterval(() => {
      if (index < sheetsList.length) {
        const name = sheetsList[index];
        setSandboxLogs((prev) => [
          ...prev,
          `[SHEET ENGINE] Membuat tabel '${name}'...`,
          `[SHEET ENGINE] Menulis header: [${SHEET_SCHEMAS[index].headers.map(h => h.name).join(', ')}]`,
          `[SHEET ENGINE] Mengaplikasikan gaya baris #1 (Slate-800, Bold)...Selesai`
        ]);
        index++;
      } else {
        clearInterval(interval);
        setSandboxLogs((prev) => [
          ...prev,
          `[BOOTSTRAP] Memeriksa data bawaan di tabel 'settings'...`,
          `[BOOTSTRAP] Menambahkan default configurations... (store_name: "Hasa Store", whatsapp_number: "+6281...")`,
          `[SYSTEM] DATABASE SETUP SELESAI DENGAN SUKSES! Seluruh 22 lembar tabel siap digunakan.`
        ]);
        setIsSynthesizing(false);
        setSynthSuccess(true);
      }
    }, 200);
  };

  const handleTriggerConfirmSynthesize = () => {
    setConfirmModal({
      isOpen: true,
      title: 'Setup Ulang Skema Database?',
      message: 'Apakah Anda yakin ingin menjalankan fungsi setupDatabase() untuk membentuk ulang skema seluruh 22 sheet tabel, file config awal, dan default properties? Tindakan ini merupakan aksi kritis pada data store dan direstart dari default.',
      isLoading: false,
      onConfirm: () => {
        setConfirmModal(prev => ({ ...prev, isLoading: true }));
        setTimeout(() => {
          setConfirmModal({ isOpen: false, title: '', message: '', onConfirm: () => {}, isLoading: false });
          handleSynthesize();
        }, 1200);
      }
    });
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      {/* Simulation/Synthesize Tool (Desktop Span Left) */}
      <div className="xl:col-span-4 space-y-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <h3 className="text-slate-900 font-bold flex items-center gap-2 mb-2 text-sm md:text-base">
            <RefreshCw className="text-indigo-600 w-4.5 h-4.5" /> Inisialisasi Skema Database
          </h3>
          <p className="text-xs text-slate-500 leading-relaxed mb-4">
            Uji proses inisialisasi skame database di bawah ini. Simulator ini menggambarkan secara visual bagaimana script Google Apps Script (<span className="font-mono text-indigo-600 font-semibold">Database.gs</span>) berkomunikasi dengan Spreadsheet Anda.
          </p>

          <button
            onClick={handleTriggerConfirmSynthesize}
            disabled={isSynthesizing}
            className={`w-full py-2.5 px-4 rounded-xl font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer ${
              isSynthesizing 
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-205'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md'
            }`}
          >
            {isSynthesizing ? 'Membentuk Skema...' : 'Jalankan setupDatabase()'}
          </button>

          {/* Simulated Build Logs Terminal */}
          {(sandboxLogs.length > 0 || isSynthesizing) && (
            <div className="mt-4 bg-slate-950 border border-slate-900 rounded-xl p-3 font-mono text-[10px] text-slate-300 h-64 overflow-y-auto space-y-1 scrollbar-thin">
              <div className="flex items-center justify-between border-b border-slate-850 pb-1.5 mb-2">
                <span className="text-slate-500 text-[9px] uppercase tracking-wider flex items-center gap-1.5">
                  <Terminal className="w-3.5 h-3.5 text-emerald-400" /> Konsol Terminal Apps Script
                </span>
                {synthSuccess && <span className="text-emerald-400 text-[9px] font-bold">● SUCCESS</span>}
              </div>
              <AnimatePresence>
                {sandboxLogs.map((log, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className={`${
                      log.includes('SUKSES') 
                        ? 'text-emerald-400 font-bold' 
                        : log.includes('default') 
                        ? 'text-indigo-400' 
                        : 'text-slate-400'
                    }`}
                  >
                    {log}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}

          {synthSuccess && (
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="mt-4 bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 flex items-start gap-2.5"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-emerald-800">Database Berhasil Disinkronkan!</h4>
                <p className="text-[10px] text-slate-600 mt-1 leading-relaxed">
                  Semua form header slate tervalidasi. Anda dapat memeriksa struktur field setiap sheet di bilah kanan.
                </p>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Sheets Schema Explorer (Desktop Span Right) */}
      <div className="xl:col-span-8 space-y-6">
        {/* Horizontal Category Pill Filter */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition border cursor-pointer ${
                selectedCategory === cat.id
                  ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                  : 'bg-white text-slate-600 border-slate-200 hover:text-slate-900 hover:bg-slate-55'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Selected Sheet Card Details */}
        <div className="bg-white border border-slate-205 rounded-2xl overflow-hidden shadow-xs">
          <div className="border-b border-slate-100 p-5 bg-slate-50/40 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100 shrink-0">
                <Database className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-slate-905 font-bold text-base md:text-lg font-mono">
                    {activeSheet ? activeSheet.name : 'Pilih Sheet'}
                  </h3>
                  <span className="text-[9px] uppercase font-bold tracking-wider bg-slate-100 border border-slate-200 text-slate-500 px-1.5 py-0.5 rounded">
                    {activeSheet?.category === 'core' ? 'Pondasi Inti' : activeSheet?.category === 'product' ? 'Produk' : activeSheet?.category === 'ecommerce' ? 'E-Commerce' : 'Konten'}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  {activeSheet?.desc}
                </p>
              </div>
            </div>

            {activeSheet && (
              <button
                onClick={() => handleCopyHeaders(activeSheet)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 hover:text-slate-900 text-slate-700 font-semibold text-xs flex items-center gap-1.5 transition select-none cursor-pointer shadow-xs"
              >
                {copiedHeader === activeSheet.name ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-700">Tersalin!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Salin Header TAB</span>
                  </>
                )}
              </button>
            )}
          </div>

          <div className="p-5 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] text-slate-400 uppercase tracking-widest font-bold">
                  <th className="pb-3 w-[25%] font-bold">Nama Kolom (Header)</th>
                  <th className="pb-3 w-[15%] font-bold">Tipe Data</th>
                  <th className="pb-3 w-[12%] font-bold text-center">Status</th>
                  <th className="pb-3 w-[33%] font-bold">Keterangan</th>
                  <th className="pb-3 w-[15%] font-bold">Contoh Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 text-xs">
                {activeSheet?.headers.map((hdr, i) => (
                  <tr key={i} className="hover:bg-slate-50/40 transition">
                    <td className="py-3 font-mono font-bold text-slate-900 text-[11px]">{hdr.name}</td>
                    <td className="py-3">
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-slate-100 text-slate-600 border border-slate-150 font-mono">
                        {hdr.type}
                      </span>
                    </td>
                    <td className="py-3 text-center">
                      {hdr.required ? (
                        <span className="text-[10px] text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-100 font-bold">Wajib</span>
                      ) : (
                        <span className="text-[10px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded border border-slate-200 font-semibold">Opsional</span>
                      )}
                    </td>
                    <td className="py-3 text-slate-600 leading-normal font-normal">{hdr.desc}</td>
                    <td className="py-3 font-mono text-indigo-600 font-semibold text-[11px]">{hdr.sample}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* List of Grid Cards for selecting Sheets */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {filteredSheets.map((sheet) => {
            const isActive = activeSheet?.name === sheet.name;
            return (
              <button
                key={sheet.name}
                onClick={() => setActiveSheet(sheet)}
                className={`p-4 rounded-xl text-left border transition relative overflow-hidden group cursor-pointer ${
                  isActive
                    ? 'bg-indigo-50/40 border-indigo-400 shadow-sm shadow-indigo-100'
                    : 'bg-white hover:bg-slate-50 hover:border-slate-300 border-slate-200 shadow-2xs'
                }`}
              >
                {isActive && (
                  <div className="absolute top-0 right-0 w-2 h-2 rounded-bl-lg bg-indigo-500" />
                )}
                <div className={`p-1.5 rounded-lg border w-fit mb-2.5 transition ${
                  isActive 
                    ? 'bg-indigo-100 text-indigo-700 border-indigo-200' 
                    : 'bg-slate-50 text-slate-500 border-slate-200 group-hover:text-slate-800'
                }`}>
                  {sheet.name === 'settings' ? <Layers className="w-4 h-4" /> : <Database className="w-4 h-4" />}
                </div>
                <h4 className="text-xs font-bold font-mono text-slate-900 truncate">{sheet.name}</h4>
                <span className="text-[10px] text-slate-400 block mt-1">
                  {sheet.headers.length} Kolom Header
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* CONFIRMATION MODAL POPUP */}
      <AnimatePresence>
        {confirmModal.isOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white w-full max-w-sm rounded-2xl shadow-xl border border-slate-200 overflow-hidden text-slate-800"
            >
              <div className="p-5 flex flex-col items-center text-center space-y-4">
                <div className="w-12 h-12 bg-amber-50 text-amber-600 border border-amber-200 p-2 rounded-full flex items-center justify-center animate-bounce">
                  <AlertTriangle className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <h4 className="text-slate-900 font-bold text-xs md:text-sm">{confirmModal.title}</h4>
                  <p className="text-slate-500 font-semibold text-[11px] leading-relaxed mt-2">
                    {confirmModal.message}
                  </p>
                </div>
              </div>

              <div className="bg-slate-50 p-4 border-t border-slate-200 flex justify-end gap-2">
                <button
                  type="button"
                  disabled={confirmModal.isLoading}
                  onClick={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
                  className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-700 hover:text-slate-900 border border-slate-250 font-bold text-xs rounded-xl cursor-pointer transition disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={confirmModal.isLoading}
                  onClick={confirmModal.onConfirm}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl cursor-pointer transition shadow-2xs flex items-center gap-1.5 disabled:opacity-70"
                >
                  {confirmModal.isLoading ? (
                    <>
                      <div className="w-3.5 h-3.5 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                      <span>Sedang Proses...</span>
                    </>
                  ) : (
                    <span>Ya, Lanjutkan</span>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
