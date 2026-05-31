import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Server, Database, Key, CheckCircle2, ShieldCheck, ClipboardCheck, ArrowUpRight, HelpCircle } from 'lucide-react';

export default function DeploymentGuide() {
  const [checklist, setChecklist] = useState([
    { id: 'ss', text: 'Membuat File Google Spreadsheet baru di Google Drive', done: true },
    { id: 'gas', text: 'Membuka menu Extensi -> Apps Script pada Spreadsheet tersebut', done: true },
    { id: 'copy', text: 'Menyalin seluruh 7 file .gs (Code, Router, Database, Auth, Security, Session, Audit) dari tab "Apps Script Explorer"', done: false },
    { id: 'setup', text: 'Menjalankan fungsi setupDatabase() sekali dari editor Apps Script', done: false },
    { id: 'sheets', text: 'Memverifikasi seluruh 22 sheet terbuat otomatis di spreadsheet anda', done: false },
    { id: 'deploy', text: 'Click Deploy -> New Deployment -> Web App, Set "Who has access: Anyone"', done: false },
    { id: 'url', text: 'Salin URL Web App yang dihasilkan untuk terintegrasi dengan Blogger CMS', done: false }
  ]);

  const toggleCheck = (id: string) => {
    setChecklist(
      checklist.map(item => item.id === id ? { ...item, done: !item.done } : item)
    );
  };

  const completedCount = checklist.filter(c => c.done).length;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      {/* Deployment Progress Checklist */}
      <div className="xl:col-span-4 space-y-6">
        <div className="bg-white border border-slate-205 rounded-2xl p-5 shadow-xs text-slate-800">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-slate-900 font-bold flex items-center gap-1.5 text-xs uppercase tracking-wider">
              <ClipboardCheck className="text-indigo-600 w-4.5 h-4.5" /> Progress Deployment
            </h3>
            <span className="text-xs bg-indigo-50 text-indigo-700 font-bold px-2 py-0.5 rounded-full border border-indigo-200">
              {completedCount} / {checklist.length}
            </span>
          </div>

          <div className="space-y-2.5">
            {checklist.map((item) => (
              <button
                key={item.id}
                onClick={() => toggleCheck(item.id)}
                className={`w-full p-3 rounded-xl border text-left transition flex items-start gap-2.5 cursor-pointer shadow-3xs ${
                  item.done
                    ? 'bg-indigo-50/20 border-indigo-200 text-slate-700 font-semibold font-sans'
                    : 'bg-white border-slate-200 hover:border-slate-350 text-slate-500 font-medium font-sans'
                }`}
              >
                <div className={`mt-0.5 rounded-full p-0.5 border shrink-0 transition ${
                  item.done 
                    ? 'bg-indigo-100 text-indigo-700 border-indigo-200' 
                    : 'border-slate-300 bg-slate-50 text-transparent'
                }`}>
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <span className="text-xs leading-relaxed font-semibold">{item.text}</span>
              </button>
            ))}
          </div>

          {completedCount === checklist.length && (
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="mt-5 p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-center shadow-sm"
            >
              <ShieldCheck className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
              <h4 className="text-xs font-bold text-emerald-800 font-sans">Pondasi Module 1 Selesai!</h4>
              <p className="text-[10px] text-slate-650 mt-1 leading-normal font-normal">
                Sistem database, autentikasi GIS, dan security back-end sudah terstandarisasi. Anda siap mengetik <strong>LANJUT</strong>.
              </p>
            </motion.div>
          )}
        </div>
      </div>

      {/* Structured Guides Area */}
      <div className="xl:col-span-8 space-y-6">
        <div className="bg-white border border-slate-205 rounded-2xl p-6 shadow-xs text-slate-800">
          <h3 className="text-slate-900 font-bold flex items-center gap-2 mb-4 text-sm md:text-base">
            <ClipboardCheck className="text-indigo-600 w-4.5 h-4.5" /> Panduan Lengkap Penerapan (Deployment Guide)
          </h3>

          <div className="space-y-6 text-xs text-slate-600 leading-relaxed">
            {/* Step 1 */}
            <div className="relative pl-7 border-l-2 border-slate-100">
              <div className="absolute -left-[11px] top-0.5 w-5 h-5 rounded-full bg-slate-105 border border-slate-200 flex items-center justify-center text-[10px] text-slate-650 font-bold">1</div>
              <h4 className="text-slate-900 font-bold text-sm">Persiapan Google Sheets & Ekstensi</h4>
              <p className="mt-1 text-slate-500 leading-relaxed font-normal">
                Buatlah spreadsheet kosong baru di akun Google Drive Anda. Berikan nama yang formal, misalnya <strong>"Hasa Store Database"</strong>. Selanjutnya, klik menu navigasi di bagian atas: <strong>Ekstensi (Extensions)</strong> &gt; <strong>Apps Script</strong>. Ini akan membuka tab baru berisi lembar kerja coding script Google.
              </p>
            </div>

            {/* Step 2 */}
            <div className="relative pl-7 border-l-2 border-slate-100">
              <div className="absolute -left-[11px] top-0.5 w-5 h-5 rounded-full bg-slate-105 border border-slate-200 flex items-center justify-center text-[10px] text-slate-650 font-bold">2</div>
              <h4 className="text-slate-900 font-bold text-sm">Penulisan File Google Apps Script (.gs)</h4>
              <p className="mt-1 text-slate-500 leading-relaxed font-normal">
                Buatlah 7 file kosong baru di kolom kiri editor Apps Script (pilih tombol <strong>+</strong> di samping tulisan Libraries/Files). Namai masing-masing file sesuai dengan modul kita (Apps Script akan mengimbuhkan ekstensi <span className="font-mono text-indigo-600 font-bold bg-indigo-50 border border-indigo-100 px-1 rounded">.gs</span> secara otomatis):
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {['Code', 'Router', 'Database', 'Auth', 'Security', 'Session', 'Audit'].map(n => (
                  <span key={n} className="px-2 py-0.5 rounded bg-slate-50 border border-slate-200 font-mono text-[10px] text-slate-700 font-semibold">{n}.gs</span>
                ))}
              </div>
              <p className="mt-2 text-slate-500 leading-relaxed font-normal">
                Salin baris source code lengkap dari tab <strong>"Apps Script Explorer"</strong> di CMS generator ini ke masing-masing file Apps Script tersebut secara presisi. Jangan lupa klik tombol <strong>Simpan Projek (Disket)</strong> setelah menyalin keseluruhan.
              </p>
            </div>

            {/* Step 3 */}
            <div className="relative pl-7 border-l-2 border-slate-100">
              <div className="absolute -left-[11px] top-0.5 w-5 h-5 rounded-full bg-slate-105 border border-slate-200 flex items-center justify-center text-[10px] text-slate-650 font-bold">3</div>
              <h4 className="text-slate-900 font-bold text-sm">Eksekusi setupDatabase() Awal (Bootstrap)</h4>
              <p className="mt-1 text-slate-500 leading-relaxed font-normal">
                Di bagian atas editor Google Apps Script, pilih fungsi <code>setupDatabase</code> dari pemilih dropdown fungsi di samping ikon panah/debug, lalu klik tombol <strong>Jalankan (Run)</strong>.
              </p>
              <div className="mt-3 bg-amber-50/50 border border-amber-205 p-3.5 rounded-xl">
                <span className="text-[10px] uppercase font-bold tracking-wider text-amber-700 flex items-center gap-1.5 mb-1"><HelpCircle className="w-3.5 h-3.5" /> Catatan Penting Otorisasi</span>
                <p className="text-[10px] text-slate-600 leading-normal font-normal">
                  Google akan memunculkan dialog <strong>"Otorisasi Diperlukan"</strong> (Authorization Required) karena script memerlukan akses menulis spreadsheet. Klik <strong>Lanjutkan &gt; Lanjutan (Advanced) &gt; Buka Project (Aman) &gt; Izinkan</strong>.
                </p>
              </div>
            </div>

            {/* Step 4 */}
            <div className="relative pl-7">
              <div className="absolute -left-[11px] top-0.5 w-5 h-5 rounded-full bg-slate-105 border border-slate-200 flex items-center justify-center text-[10px] text-slate-650 font-bold">4</div>
              <h4 className="text-slate-900 font-bold text-sm">Deploy Baru sebagai Web App</h4>
              <p className="mt-1 text-slate-500 leading-relaxed font-normal">
                Langkah terakhir, publikasikan Apps Script Anda agar bertindak sebagai REST API untuk Blogger Frontend:
              </p>
              <ul className="list-disc pl-4 mt-2 mb-2 space-y-1 text-slate-500">
                <li>Klik tombol <strong>Deploy (Terapkan)</strong> &gt; <strong>Penerapan Baru (New Deployment)</strong>.</li>
                <li>Pilih ikon gear dan pastikan bertipe <strong>Aplikasi Web (Web App)</strong>.</li>
                <li>Tetapkan <strong>Execute As (Jalankan Sebagai):</strong> <span className="font-mono text-indigo-600 font-bold bg-indigo-50 px-1 py-0.2 rounded border border-indigo-200">"Me"</span> (Email Google Anda).</li>
                <li>Tetapkan <strong>Who has access (Siapa yang memiliki akses):</strong> <span className="font-mono text-indigo-600 font-bold bg-indigo-50 px-1 py-0.2 rounded border border-indigo-200">"Anyone"</span> (Siapa saja - wajib agar Blogger bisa mengakses).</li>
                <li>Klik <strong>Deploy</strong>, lalu salin alamat URL Aplikasi Web yang muncul di dialog sukses!</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Validation and testing info */}
        <div className="bg-white border border-slate-205 rounded-2xl p-6 shadow-xs text-slate-800">
          <h3 className="text-slate-900 font-bold flex items-center gap-2 mb-3 text-sm md:text-base">
            <ClipboardCheck className="text-indigo-600 w-4.5 h-4.5" /> Checklist Pengujian (How to Test)
          </h3>
          <ul className="space-y-2 text-xs text-slate-600">
            <li className="flex gap-2.5">
              <span className="text-indigo-600 font-bold">•</span>
              <span className="leading-relaxed font-normal"><strong>Uji Integrasi Sheet:</strong> Buka lembar Spreadsheet Google Anda. Pastikan 22 sheet telah terbuat, dan baris header pertama diwarnai dengan format gelap (Slate).</span>
            </li>
            <li className="flex gap-2.5">
              <span className="text-indigo-600 font-bold">•</span>
              <span className="leading-relaxed font-normal"><strong>Uji Google Login SSO:</strong> Hubungkan alamat Web App URL Apps Script Anda. Cobalah masuk menggunakan tombol Login Google, dan pastikan email terdaftar Anda dibuat otomatis sebagai <code>super_admin</code> dan login sukses.</span>
            </li>
            <li className="flex gap-2.5">
              <span className="text-indigo-600 font-bold">•</span>
              <span className="leading-relaxed font-normal"><strong>Uji Audit Log:</strong> Periksa spreadsheet log audit Anda setelah login berhasil. Anda harus melihat rekaman aktivitas pertama Anda tercatat otomatis di sheet <code>audit_logs</code>.</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
