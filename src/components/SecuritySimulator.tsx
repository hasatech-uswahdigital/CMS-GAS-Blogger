import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldAlert, Users, Terminal, CheckCircle2, Lock, Unlock, Mail, ShieldAlert as AlertIcon, RefreshCw, Trash2, Key, UserPlus, AlertTriangle, X } from 'lucide-react';
import { AuditLogItem, UserWhitelistItem } from '../types';

export default function SecuritySimulator() {
  const [emailInput, setEmailInput] = useState('hasatechjogja@gmail.com');
  const [session, setSession] = useState<{ email: string; role: string; token: string } | null>(null);
  const [logs, setLogs] = useState<string[]>([]);
  const [isVerifying, setIsVerifying] = useState(false);
  const [sandboxRole, setSandboxRole] = useState<'super_admin' | 'admin' | 'editor'>('super_admin');
  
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
  
  // Whitelist State
  const [whitelist, setWhitelist] = useState<UserWhitelistItem[]>([
    { email: 'hasatechjogja@gmail.com', role: 'super_admin', status: 'active', createdAt: '2026-05-31T14:52:25Z' },
    { email: 'admin@hasastore.com', role: 'admin', status: 'active', createdAt: '2026-05-31T14:52:25Z' },
    { email: 'editor@hasastore.com', role: 'editor', status: 'active', createdAt: '2026-05-31T14:52:25Z' },
  ]);

  // Audit Logs State
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([
    { timestamp: '2026-05-31T14:30:12Z', email: 'SYSTEM', role: 'system_process', action: 'BOOTSTRAP', ip: '127.0.0.1', description: 'Sistem pertama kali di-bootstrap dengan super_admin baru' },
  ]);

  // Handle GIS Simulation Login
  const handleGoogleLogin = () => {
    setIsVerifying(true);
    setLogs([]);
    setSession(null);

    setLogs((prev) => [...prev, `[GIS CLIENT] Membuka pop-up Google Identity Services...`]);

    setTimeout(() => {
      const email = emailInput.trim().toLowerCase();
      // Regex check
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!email || !emailRegex.test(email)) {
        setLogs((prev) => [
          ...prev, 
          `[OAUTH CLIENT] ERROR: Format email tidak valid!`,
          `[SECURITY] Login dihentikan.`
        ]);
        setIsVerifying(false);
        return;
      }

      setLogs((prev) => [
        ...prev,
        `[GIS CLIENT] Callback JWT diterima dari Google API.`,
        `[GAS ROUTER] Mengirim payload POST ke /auth/login...`,
        `[GAS AUTH] Menghubungi https://oauth2.googleapis.com/tokeninfo untuk memverifikasi ID token...`,
        `[GAS AUTH] Verifikasi ID token sukses. Email Google terverifikasi: "${email}"`
      ]);

      setTimeout(() => {
        // Whitelist check
        const userMatch = whitelist.find(u => u.email.toLowerCase() === email && u.status === 'active');
        
        if (userMatch) {
          const generatedToken = 'sess_' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
          
          setLogs((prev) => [
            ...prev,
            `[GAS SECURITY] Mencocokkan email dengan daftar whitelist... DITEMUKAN.`,
            `[GAS SECURITY] Mengambil RBAC level: "${userMatch.role}" (Level ${userMatch.role === 'super_admin' ? 3 : userMatch.role === 'admin' ? 2 : 1})`,
            `[GAS SESSION] Membuat token sesi aman (32-bytes): "${generatedToken.substring(0, 16)}..."`,
            `[GAS SESSION] Menyimpan sesi login ke sheet "sessions". Kedaluwarsa dalam 8 jam.`,
            `[GAS AUDIT] Log login ditulis ke database.`,
            `[SYSTEM] LOGIN SUKSES! Selamat Datang, ${email}`
          ]);

          setSession({
            email: email,
            role: userMatch.role,
            token: generatedToken
          });

          // Write audit log entry
          const newAudit: AuditLogItem = {
            timestamp: new Date().toISOString(),
            email: email,
            role: userMatch.role,
            action: 'LOGIN_SUCCESS',
            ip: '182.16.241.12',
            description: `Login sukses via Google OAuth`
          };
          setAuditLogs((prev) => [newAudit, ...prev]);

        } else {
          setLogs((prev) => [
            ...prev,
            `[GAS SECURITY] Mencocokkan email dengan daftar whitelist... TIDAK DITEMUKAN!`,
            `[GAS SECURITY] ALARM: Akses ditolak karena email tidak terdaftar dalam whitelist.`,
            `[GAS AUDIT] Menulis penolakan login ke sheet "audit_logs"...`,
            `[SYSTEM] LOGIN GAGAL: Email belum terdaftar!`
          ]);

          const newAudit: AuditLogItem = {
            timestamp: new Date().toISOString(),
            email: email,
            role: 'guest',
            action: 'LOGIN_REJECT',
            ip: '182.16.241.12',
            description: `Login ditolak: Email tidak ada di daftar whitelist`
          };
          setAuditLogs((prev) => [newAudit, ...prev]);
        }
        setIsVerifying(false);
      }, 800);
    }, 600);
  };

  // Add User Whitelist
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState<'super_admin' | 'admin' | 'editor'>('editor');

  const handleAddWhitelist = (e: React.FormEvent) => {
    e.preventDefault();
    const email = newEmail.trim().toLowerCase();
    
    // Check validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      alert('Format email tidak valid.');
      return;
    }

    if (whitelist.some(u => u.email === email)) {
      alert('Email ini sudah ada dalam daftar.');
      return;
    }

    // Add user
    const newUser: UserWhitelistItem = {
      email,
      role: newRole,
      status: 'active',
      createdAt: new Date().toISOString()
    };
    setWhitelist([...whitelist, newUser]);
    setNewEmail('');

    // Write audit log
    const actor = session ? session.email : 'SYSTEM_BOOTSTRAP';
    const actorRole = session ? (session.role as any) : 'super_admin';
    
    const newAudit: AuditLogItem = {
      timestamp: new Date().toISOString(),
      email: actor,
      role: actorRole,
      action: 'ADD_USER',
      ip: '127.0.0.1',
      description: `Menambahkan user '${email}' ke whitelist dengan role '${newRole}'`
    };
    setAuditLogs((prev) => [newAudit, ...prev]);
  };

  const handleDeleteWhitelist = (email: string) => {
    setWhitelist(whitelist.filter(u => u.email !== email));

    // Audit log
    const actor = session ? session.email : 'SYSTEM';
    const actorRole = session ? (session.role as any) : 'super_admin';

    const newAudit: AuditLogItem = {
      timestamp: new Date().toISOString(),
      email: actor,
      role: actorRole,
      action: 'DELETE_USER',
      ip: '127.0.0.1',
      description: `Menghapus user '${email}' dari whitelist`
    };
    setAuditLogs((prev) => [newAudit, ...prev]);
  };

  const handleTriggerDeleteWhitelist = (email: string) => {
    if (session && session.email === email) {
      alert('Anda tidak bisa menghapus diri sendiri saat login.');
      return;
    }
    setConfirmModal({
      isOpen: true,
      title: 'Hapus User dari Whitelist Google?',
      message: `Apakah Anda yakin ingin menghapus '${email}' dari daftar whitelist akses Google SSO? Pengguna tersebut tidak akan bisa login ke CMS ini setelah dihapus.`,
      isLoading: false,
      onConfirm: () => {
        setConfirmModal(prev => ({ ...prev, isLoading: true }));
        setTimeout(() => {
          setConfirmModal({ isOpen: false, title: '', message: '', onConfirm: () => {}, isLoading: false });
          handleDeleteWhitelist(email);
        }, 1000);
      }
    });
  };

  const handleLogout = () => {
    if (!session) return;
    const oldEmail = session.email;
    const oldRole = session.role as any;
    
    setLogs((prev) => [
      ...prev,
      `[GAS SESSION] Menghancurkan session token: "${session.token.substring(0, 16)}..."`,
      `[GAS SESSION] Menghapus baris session dari sheet "sessions"...`,
      `[GAS AUDIT] Log logout dicatat.`,
      `[SYSTEM] LOGOUT BERHASIL.`
    ]);

    setSession(null);

    const newAudit: AuditLogItem = {
      timestamp: new Date().toISOString(),
      email: oldEmail,
      role: oldRole,
      action: 'LOGOUT',
      ip: '182.16.241.12',
      description: `Log out sukses dari CMS Admin`
    };
    setAuditLogs((prev) => [newAudit, ...prev]);
  };

  const handleTriggerLogout = () => {
    if (!session) return;
    setConfirmModal({
      isOpen: true,
      title: 'Konfirmasi Keluar Sesi Admin?',
      message: 'Apakah Anda yakin ingin menghapus token session dan keluar (Logout) dari CMS Administrasi Anda sekarang?',
      isLoading: false,
      onConfirm: () => {
        setConfirmModal(prev => ({ ...prev, isLoading: true }));
        setTimeout(() => {
          setConfirmModal({ isOpen: false, title: '', message: '', onConfirm: () => {}, isLoading: false });
          handleLogout();
        }, 800);
      }
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Simulation form on left panel */}
      <div className="lg:col-span-4 space-y-6">
        <div className="bg-white border border-slate-205 rounded-2xl p-5 shadow-xs text-slate-800">
          <h3 className="text-slate-900 font-bold flex items-center gap-2 mb-4 text-sm md:text-base">
            <Lock className="text-amber-600 w-4.5 h-4.5" /> Simulasi Google Login (SSO)
          </h3>

          <div className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
                Masukkan Email Google
              </label>
              <div className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 flex items-center gap-2">
                <Mail className="w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="hasatechjogja@gmail.com"
                  className="bg-transparent border-none text-xs text-slate-900 focus:outline-none w-full font-semibold"
                />
              </div>
              <p className="text-[10px] text-slate-400 mt-1.5 leading-relaxed font-normal">
                *Coba masukkan email terdaftar atau ketik email acak untuk melihat respon penolakan whitelist.
              </p>
            </div>

            {/* Official style button */}
            {!session ? (
              <button
                onClick={handleGoogleLogin}
                disabled={isVerifying}
                className="w-full flex items-center justify-center gap-3 py-3 px-4 bg-white border border-slate-205 hover:border-slate-350 hover:bg-slate-50 active:bg-slate-100 text-slate-700 rounded-xl transition cursor-pointer text-xs font-bold shadow-2xs"
              >
                {isVerifying ? (
                  <>
                    <RefreshCw className="w-4 h-4 text-indigo-600 animate-spin" />
                    <span>Memverifikasi Akun Google Sesi...</span>
                  </>
                ) : (
                  <>
                    <svg className="w-4.5 h-4.5 shrink-0" viewBox="0 0 48 48">
                      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                    </svg>
                    <span className="font-semibold text-slate-800">Sign in with Google</span>
                  </>
                )}
              </button>
            ) : (
              <div className="space-y-3">
                <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="p-1.5 rounded-lg bg-indigo-100 text-indigo-700 shrink-0">
                      <Unlock className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold text-slate-900 truncate">{session.email}</h4>
                      <p className="text-[9px] text-indigo-700 uppercase font-mono tracking-wider mt-0.5 font-bold bg-indigo-100/50 rounded-sm px-1 inline-block">{session.role}</p>
                    </div>
                  </div>
                </div>
                <button
                  onClick={handleTriggerLogout}
                  className="w-full py-2.5 px-4 bg-rose-50 hover:bg-rose-100/80 hover:text-rose-800 text-rose-700 font-bold text-xs rounded-xl transition cursor-pointer border border-rose-100 hover:border-rose-200 shadow-2xs"
                >
                  Keluar / Sign Out
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Console Logs */}
        {logs.length > 0 && (
          <div className="bg-[#090d16] border border-slate-200/40 rounded-xl p-3 font-mono text-[9px] text-slate-350 h-56 overflow-y-auto space-y-1 scrollbar-thin">
            <div className="border-b border-slate-800 pb-1.5 mb-1.5 flex items-center justify-between text-slate-500 uppercase tracking-widest text-[8px] font-bold">
              <span>Log Otorisasi Pengguna (SSO)</span>
              {session && <span className="text-emerald-400 font-bold">● SIGNED_IN</span>}
            </div>
            {logs.map((log, i) => (
              <div
                key={i}
                className={`${
                  log.includes('GAGAL') || log.includes('ERROR') || log.includes('TIDAK DITEMUKAN')
                    ? 'text-rose-400 font-semibold'
                    : log.includes('SUKSES') || log.includes('DITEMUKAN')
                    ? 'text-emerald-400 font-bold'
                    : log.includes('RBAC') 
                    ? 'text-indigo-300 font-semibold'
                    : 'text-slate-400'
                }`}
              >
                {log}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Database Whitelist management on right side */}
      <div className="lg:col-span-8 space-y-6">
        {/* Whitelisted users array */}
        <div className="bg-white border border-slate-205 rounded-2xl p-5 shadow-xs text-slate-800">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
            <div>
              <h3 className="text-slate-900 font-bold flex items-center gap-2 text-sm md:text-base">
                <Users className="text-indigo-600 w-4.5 h-4.5" /> Pengelola Whitelist Email Admin
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Representasi tabel <span className="font-mono text-indigo-600 font-semibold">users</span> di spreadsheet. Hanya email di dalam daftar ini yang memiliki izin login.
              </p>
            </div>
          </div>

          {/* Form to append new Whitelist item */}
          <form onSubmit={handleAddWhitelist} className="grid grid-cols-1 md:grid-cols-12 gap-3 mb-5 p-4 bg-slate-50 border border-slate-200 rounded-xl shadow-2xs">
            <div className="md:col-span-5">
              <input
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="email.admin@gmail.com"
                required
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-semibold"
              />
            </div>
            <div className="md:col-span-4">
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as any)}
                className="w-full px-2 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 focus:outline-none cursor-pointer font-bold"
              >
                <option value="super_admin">Super Admin (Full Akses)</option>
                <option value="admin">Admin (Kelola Produk & Konten)</option>
                <option value="editor">Editor (Ubah Konten Blog)</option>
              </select>
            </div>
            <div className="md:col-span-3">
              <button
                type="submit"
                className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 transition text-white font-bold rounded-lg text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-3xs"
              >
                <UserPlus className="w-4 h-4" /> Tambah User
              </button>
            </div>
          </form>

          {/* Whitelist Users Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] text-slate-400 uppercase tracking-widest font-bold">
                  <th className="pb-2.5">Email Google</th>
                  <th className="pb-2.5">Tingkatan Role</th>
                  <th className="pb-2.5">Waktu Ditambahkan</th>
                  <th className="pb-2.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 text-xs text-slate-700">
                {whitelist.map((user) => (
                  <tr key={user.email} className="hover:bg-slate-50/40 transition">
                    <td className="py-2.5 font-bold text-slate-900 text-[11px] font-mono">{user.email}</td>
                    <td className="py-2.5">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold border ${
                        user.role === 'super_admin'
                          ? 'bg-rose-50 text-rose-700 border-rose-100'
                          : user.role === 'admin'
                          ? 'bg-indigo-50 text-indigo-700 border-indigo-100'
                          : 'bg-emerald-50 text-emerald-700 border-emerald-100'
                      }`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="py-2.5 text-slate-400 text-[10px] font-semibold">{user.createdAt.substring(0, 10)}</td>
                    <td className="py-2.5 text-right">
                      <button
                        onClick={() => handleTriggerDeleteWhitelist(user.email)}
                        className="p-1 px-1.5 rounded-lg bg-rose-50 hover:bg-rose-100/90 hover:text-rose-800 text-rose-600 transition border border-rose-100 shadow-3xs cursor-pointer"
                        title="Hapus Whitelist"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Real-time Audit Logs Stream */}
        <div className="bg-white border border-slate-205 rounded-2xl p-5 shadow-xs text-slate-800">
          <h3 className="text-slate-900 font-bold flex items-center gap-2 mb-3 text-sm md:text-base">
            <Terminal className="text-indigo-600 w-4.5 h-4.5" /> Feed Log Audit Terakhir (Histori Database)
          </h3>
          <p className="text-xs text-slate-500 mb-4">
            Secara real-time mengalirkan log perubahan dari Spreadsheet <span className="font-mono text-emerald-600 font-bold bg-emerald-50 border border-emerald-100 px-1 rounded">audit_logs</span>. Log ini merekam jejak audit yang mutlak.
          </p>

          <div className="bg-[#0b101c] rounded-xl overflow-hidden border border-slate-200/10">
            <div className="h-44 overflow-y-auto divide-y divide-slate-850 font-mono text-[10px] scrollbar-thin">
              <AnimatePresence>
                {auditLogs.map((item, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="p-3 hover:bg-white/[0.04] flex flex-col md:flex-row md:items-center justify-between gap-2 md:gap-4 transition"
                  >
                    <div className="flex items-center gap-2 md:gap-2.5 shrink-0">
                      <span className="text-slate-500 text-[8.5px]">
                        [{item.timestamp.substring(11, 19)}]
                      </span>
                      <span className="text-emerald-300 font-bold uppercase font-sans tracking-wide bg-emerald-500/10 border border-emerald-500/20 rounded px-1.5 py-0.5 text-[8px]">
                        {item.action}
                      </span>
                    </div>
                    <div className="flex-1 text-slate-300 text-[10.5px]">
                      {item.description}
                    </div>
                    <div className="text-[9px] text-slate-550 font-sans tracking-tight">
                      Oleh: <span className="text-indigo-400 font-bold font-mono">{item.email}</span> ({item.role})
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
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
              className="bg-white w-full max-w-sm rounded-[18px] shadow-xl border border-slate-200 overflow-hidden text-slate-800"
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
                  className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-705 border border-slate-250 font-bold text-xs rounded-xl cursor-pointer transition disabled:opacity-50"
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
                      <span>Memproses...</span>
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
