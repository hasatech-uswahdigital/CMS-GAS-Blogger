/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, 
  Database, 
  Code, 
  ShieldCheck, 
  ClipboardList, 
  ShieldAlert, 
  Activity, 
  ChevronRight,
  Sparkles,
  Menu,
  X,
  ShoppingBag,
  Users
} from 'lucide-react';

import DashboardView from './components/DashboardView';
import DatabaseVisualizer from './components/DatabaseVisualizer';
import CodeExplorer from './components/CodeExplorer';
import SecuritySimulator from './components/SecuritySimulator';
import DeploymentGuide from './components/DeploymentGuide';
import ProductManager from './components/ProductManager';
import CustomerOrderManager from './components/CustomerOrderManager';

type TabID = 'dashboard' | 'products' | 'orders' | 'database' | 'code' | 'security' | 'deploy';

interface TabItem {
  id: TabID;
  label: string;
  desc: string;
  icon: React.ComponentType<any>;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabID>('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const tabs: TabItem[] = [
    { id: 'dashboard', label: 'Dashboard', desc: 'Arsitektur, aliran data, dan ringkasan ekosistem.', icon: LayoutDashboard },
    { id: 'products', label: 'Produk & Kategori', desc: 'Kelola kategori, subkategori, spesifikasi atribut, dan variasi.', icon: ShoppingBag },
    { id: 'orders', label: 'Pesanan & Pelanggan', desc: 'Kelola pesanan masuk, daftar pelanggan, keranjang belanja aktif, dan metode pembayaran.', icon: Users },
    { id: 'database', label: 'Database Explorer', desc: 'Struktur skema detail dari 22 Sheets Hasa Store.', icon: Database },
    { id: 'code', label: 'Apps Script Explorer', desc: 'Browse, edit, dan salin model kode backend Apps Script.', icon: Code },
    { id: 'security', label: 'Keamanan & RBAC', desc: 'Sandbox simulasi Google Login (SSO) & Whitelisting.', icon: ShieldCheck },
    { id: 'deploy', label: 'Deploy & Checklist', desc: 'Panduan deploying Google Apps Script lengkap step-by-step.', icon: ClipboardList },
  ];

  const renderActiveView = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardView />;
      case 'products':
        return <ProductManager />;
      case 'orders':
        return <CustomerOrderManager />;
      case 'database':
        return <DatabaseVisualizer />;
      case 'code':
        return <CodeExplorer />;
      case 'security':
        return <SecuritySimulator />;
      case 'deploy':
        return <DeploymentGuide />;
      default:
        return <DashboardView />;
    }
  };

  const getTabTitle = () => {
    const matched = tabs.find(t => t.id === activeTab);
    return matched ? matched.label : 'Admin Generator';
  };

  const getTabDesc = () => {
    const matched = tabs.find(t => t.id === activeTab);
    return matched ? matched.desc : '';
  };

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans antialiased text-slate-800 selection:bg-indigo-600/10 selection:text-indigo-800">
      
      {/* SIDEBAR NAVIGATION - DESKTOP ONLY */}
      <aside className="hidden lg:flex flex-col w-72 bg-white border-r border-slate-200 shrink-0 shadow-sm">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded bg-indigo-600 shadow-sm">
              <Sparkles className="w-5 h-5 text-white animate-pulse" />
            </div>
            <div>
              <h2 className="font-display font-bold text-sm leading-tight text-slate-900">HASASTORE</h2>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">CMS Generator V6</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition relative group ${
                  isActive
                    ? 'bg-indigo-600 text-white font-medium shadow-md shadow-indigo-600/10'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/60'
                }`}
              >
                <div className={`p-1.5 rounded border transition ${
                  isActive 
                    ? 'bg-white/10 border-white/10 text-white' 
                    : 'bg-slate-50 border-slate-200 group-hover:text-slate-800'
                }`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className="text-xs font-semibold block">{tab.label}</span>
                </div>
                {isActive && (
                  <ChevronRight className="w-4 h-4 ml-auto text-white" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Footprint system status */}
        <div className="p-4 border-t border-slate-100/80 bg-slate-50/50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">SYSTEM READY</span>
          </div>
          <span className="text-[10px] text-slate-400 font-mono font-medium">v6.0.2</span>
        </div>
      </aside>

      {/* MOBILE HEADER & NAVIGATION */}
      <div className="flex flex-col flex-1 min-w-0 border-l border-slate-100">
        <header className="lg:hidden bg-white/90 backdrop-blur-md border-b border-slate-200 px-4 py-3.5 flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded bg-indigo-600">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div>
              <h2 className="font-display font-bold text-xs leading-none text-slate-900">HASASTORE</h2>
              <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest block mt-0.5">CMS V6</span>
            </div>
          </div>
          
          <button 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-1.5 bg-slate-100 border border-slate-200 rounded hover:text-slate-900 text-slate-650"
          >
            {isMobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </header>

        {/* MOBILE OVERLAY NAVIGATION DRAWER */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="lg:hidden absolute top-14 left-0 w-full bg-white/95 backdrop-blur-2xl border-b border-slate-200 p-5 z-30 shadow-lg flex flex-col gap-2"
            >
              <h3 className="text-slate-400 text-[10px] uppercase font-bold tracking-wider mb-2">Pilih Modul</h3>
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-left transition ${
                      isActive
                        ? 'bg-indigo-600 text-white font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-xs font-semibold">{tab.label}</span>
                  </button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>

        {/* PRIMARY VIEW FRAME PORT */}
        <main className="flex-1 p-4 md:p-8 space-y-6">
          {/* Header Title Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-200 pb-6 mb-2">
            <div>
              <h1 className="text-xl md:text-2xl font-bold font-display text-slate-900 tracking-tight flex items-center gap-2">
                {getTabTitle()}
              </h1>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                {getTabDesc()}
              </p>
            </div>

            {/* Quick action buttons / branding flags */}
            <div className="flex items-center gap-2 shrink-0">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-green-50 border border-green-250 text-[10px] text-green-700 font-bold uppercase tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500" /> DB READY
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-blue-50 border border-blue-250 text-[10px] text-blue-700 font-bold uppercase tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500" /> AUTH ACTIVE
              </span>
            </div>
          </div>

          <div className="pb-16 lg:pb-0">
            {renderActiveView()}
          </div>
        </main>

        {/* BOTTOM NAVIGATION MOBILE FOOT BAR */}
        <nav className="lg:hidden fixed bottom-0 left-0 w-full bg-white border-t border-slate-200 p-2 flex items-center justify-around z-30 shadow-lg">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-center gap-1 p-1 transition ${
                  isActive ? 'text-indigo-600 font-bold' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <Icon className="w-4.5 h-4.5" />
                <span className="text-[9px] font-medium leading-none tracking-tight">{tab.label.split(' ')[0]}</span>
              </button>
            );
          })}
        </nav>

      </div>
    </div>
  );
}
