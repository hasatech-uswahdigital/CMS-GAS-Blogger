import React from 'react';
import { motion } from 'motion/react';
import { Server, Database, ShieldAlert, Key, ArrowRight, Activity, Terminal, Lock } from 'lucide-react';

export default function DashboardView() {
  return (
    <div className="space-y-6">
      {/* Hero Welcome Banner */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative bg-white border border-slate-250/80 rounded-2xl p-6 md:p-8 overflow-hidden shadow-sm"
      >
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10 max-w-3xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-100 mb-4">
            <Activity className="w-3.5 h-3.5" /> Module 1: Project Foundation & Security
          </span>
          <h1 className="text-2xl md:text-3xl font-bold font-sans text-slate-900 tracking-tight">
            Blogger E-Commerce CMS Generator
          </h1>
          <p className="text-slate-600 mt-2.5 text-sm md:text-base leading-relaxed font-normal">
            Selamat datang di arsitektur mutakhir Hasa Store. Generator ini mempermudah pembuatan backend e-commerce serverless menggunakan Google Sheets (database), Google Apps Script (API & Keamanan), dan Google Identity Services (Otentikasi).
          </p>
        </div>
      </motion.div>

      {/* Architecture System Blocks */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white border border-slate-200 rounded-2xl p-5 hover:border-indigo-400 hover:shadow-md transition shadow-xs"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-50 text-amber-700 border border-amber-200">
              <Key className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-slate-900 font-bold text-sm">1. Google Identity</h3>
              <p className="text-slate-450 text-[11px] font-semibold text-slate-400">Otentikasi Single Sign-On</p>
            </div>
          </div>
          <p className="text-slate-600 text-xs mt-3.5 leading-relaxed font-normal">
            Admin masuk via Google. Client menerima JWT ID Token, yang dikirim ke Google Apps Script untuk diverifikasi langsung ke server OAuth Google. Tanpa password database, bebas kebocoran kredensial.
          </p>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="bg-white border border-slate-200 rounded-2xl p-5 hover:border-indigo-400 hover:shadow-md transition shadow-xs"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200">
              <Server className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-slate-900 font-bold text-sm">2. Google Apps Script</h3>
              <p className="text-slate-450 text-[11px] font-semibold text-slate-400">Lapisan Logika REST API</p>
            </div>
          </div>
          <p className="text-slate-600 text-xs mt-3.5 leading-relaxed font-normal">
            Bertindak sebagai serverless endpoints. Memvalidasi session token, melakukan validasi input XSS, mencatat audit log, mengecek whitelist email, dan melakukan rate limiting demi keamanan Sheets.
          </p>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white border border-slate-200 rounded-2xl p-5 hover:border-indigo-400 hover:shadow-md transition shadow-xs"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-slate-900 font-bold text-sm">3. Google Spreadsheet</h3>
              <p className="text-slate-450 text-[11px] font-semibold text-slate-400">Penyimpanan Terstruktur (Database)</p>
            </div>
          </div>
          <p className="text-slate-600 text-xs mt-3.5 leading-relaxed font-normal">
            Semua data disimpan persisten di Google Sheet. Dipisahkan ke dalam 22 sheet fungsional, dari produk, sub-kategori, variasi SKU, detail keranjang, log audit berjangka, hingga settings.
          </p>
        </motion.div>
      </div>

      {/* Interactive System Flow Map */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs"
      >
        <h3 className="text-slate-900 font-bold text-sm flex items-center gap-2 mb-6">
          <Terminal className="text-indigo-600 w-4.5 h-4.5" /> Diagram Aliran Data (Otentikasi & Keamanan)
        </h3>

        <div className="flex flex-col md:flex-row items-center justify-between gap-4 md:gap-2">
          {/* Box 1 */}
          <div className="w-full md:w-[28%] bg-slate-50 border border-slate-200 rounded-xl p-4 text-center">
            <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider block mb-1">Frontend (Blogger)</span>
            <div className="h-0.5 w-10 bg-amber-500 mx-auto my-1.5" />
            <p className="text-xs text-slate-800 font-semibold">Login via Google SDK</p>
            <p className="text-[10px] text-slate-500 mt-1 pb-1">Hasilkan JWT Token & kirim via Post payload</p>
          </div>

          <div className="hidden md:block text-slate-400">
            <ArrowRight className="w-5 h-5" />
          </div>

          {/* Box 2 */}
          <div className="w-full md:w-[38%] bg-indigo-50/40 border border-indigo-100 rounded-xl p-4 text-center relative overflow-hidden">
            <div className="absolute top-0 inset-x-0 h-1 bg-indigo-600" />
            <span className="text-[10px] font-bold text-indigo-700 uppercase tracking-wider block mb-1">Apps Script Engine (GAS)</span>
            <span className="text-[9px] bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded border border-indigo-200/55 font-mono inline-block mb-1.5 font-bold">https://oauth2.googleapis.com</span>
            <p className="text-xs text-slate-800 font-semibold">Token Verification & Whitelist Check</p>
            <p className="text-[10px] text-slate-500 mt-1 pb-1">Validasi masa aktif sesi & tingkat wewenang (RBAC)</p>
          </div>

          <div className="hidden md:block text-slate-400">
            <ArrowRight className="w-5 h-5" />
          </div>

          {/* Box 3 */}
          <div className="w-full md:w-[28%] bg-slate-50 border border-slate-200 rounded-xl p-4 text-center">
            <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block mb-1">Database (Spreadsheet)</span>
            <div className="h-0.5 w-10 bg-emerald-500 mx-auto my-1.5" />
            <p className="text-xs text-slate-800 font-semibold">Tulis Log Audit & Sesi</p>
            <p className="text-[10px] text-slate-500 mt-1 pb-1">Sesi token diperbarui, simpan payload data aman</p>
          </div>
        </div>
      </motion.div>

      {/* Module 1 Focus Features */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="grid grid-cols-1 md:grid-cols-2 gap-6"
      >
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Pondasi Keamanan (Security Foundation)</h4>
          <ul className="space-y-3 text-xs text-slate-600">
            <li className="flex gap-2">
              <Lock className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
              <span><strong>Google Verified Auth:</strong> Login langsung ke gateway Google Identity. Token ID diverifikasi di runtime API.</span>
            </li>
            <li className="flex gap-2">
              <Lock className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
              <span><strong>Email Whitelisting:</strong> Hanya email administrator terdaftar di spreadsheet yang akan mendapatkan Session ID.</span>
            </li>
            <li className="flex gap-2">
              <Lock className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
              <span><strong>XSS Shield Protection:</strong> Input teks disanitasi secara ketat menggantikan karakter berbahaya dengan HTML entities.</span>
            </li>
          </ul>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Pondasi Database (Database Foundation)</h4>
          <ul className="space-y-3 text-xs text-slate-600">
             <li className="flex gap-2">
              <Database className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span><strong>22 Sheet Relasional:</strong> Menampung seluruh model data, dari kategorisasi, multi-varian produk, hingga data logging audit.</span>
            </li>
            <li className="flex gap-2">
              <Database className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span><strong>Visual Header (Slate styling):</strong> Baris pertama diformat otomatis sewaktu database dijalankan untuk kerapian struktur.</span>
            </li>
            <li className="flex gap-2">
              <Database className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span><strong>Audit Histori Persisten:</strong> Segala hal yang disentuh admin secara otomatis dicatat dengan stempel waktu dan ID pelaku.</span>
            </li>
          </ul>
        </div>
      </motion.div>
    </div>
  );
}
