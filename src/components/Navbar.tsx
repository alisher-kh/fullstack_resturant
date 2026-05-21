import React from 'react';
import { useApp } from '../context/AppContext';
import { ChefHat, ShoppingCart, Database, Menu as MenuIcon, LayoutDashboard, Sparkles } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { 
    activeTab, 
    setActiveTab, 
    cartCount, 
    orders, 
    logs, 
    setIsCartOpen 
  } = useApp();

  // Find active/pending orders to show in the Admin badge
  const pendingCount = orders.filter(o => o.status === 'Pending' || o.status === 'Preparing').length;
  
  // Get count of recent network logs
  const logsCount = logs.length;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-zinc-200 bg-white/95 backdrop-blur-md shadow-xs dark:border-zinc-800 dark:bg-zinc-950/95 transition-all">
      <div className="mx-auto flex max-w-7xl h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Logo and Brand */}
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('menu')}>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-600 text-white shadow-md shadow-amber-600/25 dark:bg-amber-500">
            <ChefHat className="h-5 w-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 font-bold text-zinc-900 dark:text-white leading-none">
              <span>BistroMERN</span>
              <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-950/50 dark:text-amber-400">
                <Sparkles className="h-2 w-2" /> Full-Stack Sim
              </span>
            </div>
            <p className="text-[10px] font-medium text-zinc-500 dark:text-zinc-400 mt-1">MongoDB • Express • React • Node</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="hidden md:flex items-center gap-1.5">
          <button
            onClick={() => setActiveTab('menu')}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === 'menu'
                ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400 font-semibold'
                : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            <MenuIcon className="h-4 w-4" />
            Customer Menu
          </button>
          
          <button
            onClick={() => setActiveTab('admin')}
            className={`relative flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === 'admin'
                ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400 font-semibold'
                : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            <LayoutDashboard className="h-4 w-4" />
            Kitchen Dashboard
            {pendingCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white ring-2 ring-white animate-bounce">
                {pendingCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('db-monitor')}
            className={`relative flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === 'db-monitor'
                ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400 font-semibold'
                : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            <Database className="h-4 w-4" />
            MERN Stack Server Monitor
            {logsCount > 0 && (
              <span className="ml-1.5 inline-flex items-center rounded-md bg-zinc-100 px-1.5 py-0.5 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                {logsCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('p2p-cdn' as any)}
            className={`relative flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === ('p2p-cdn' as any)
                ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400 font-semibold'
                : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            <Sparkles className="h-4 w-4 text-amber-500 animate-pulse" />
            WebRTC P2P CDN Sim
          </button>
        </nav>

        {/* Action Bar (Cart & Status indicator) */}
        <div className="flex items-center gap-4">
          
          {/* Simulated Server Indicators */}
          <div className="hidden lg:flex items-center gap-3 text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-lg py-1 px-2.5">
            <div className="flex items-center gap-1.5">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="font-semibold text-zinc-500 dark:text-zinc-400">Express:</span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400">Online</span>
            </div>
            <div className="h-3 w-[1px] bg-zinc-250 dark:bg-zinc-800" />
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
              <span className="font-semibold text-zinc-500 dark:text-zinc-400">MongoDB:</span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400">Connected</span>
            </div>
          </div>

          {/* Cart Icon */}
          <button
            onClick={() => setIsCartOpen(true)}
            className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-700 shadow-sm transition-all hover:bg-zinc-50 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-white"
            aria-label="Open Shopping Cart"
          >
            <ShoppingCart className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-amber-600 text-[10px] font-bold text-white ring-2 ring-white dark:bg-amber-500 dark:ring-zinc-950 animate-scaleIn">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Tabs Bar */}
      <div className="flex md:hidden items-center justify-around border-t border-zinc-150 bg-zinc-50/50 py-2 px-1 dark:border-zinc-800 dark:bg-zinc-950/50">
        <button
          onClick={() => setActiveTab('menu')}
          className={`flex flex-col items-center gap-0.5 text-[11px] font-semibold py-1 px-3 rounded-md transition-all ${
            activeTab === 'menu'
              ? 'text-amber-700 dark:text-amber-400'
              : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
          }`}
        >
          <MenuIcon className="h-4 w-4" />
          Menu
        </button>
        
        <button
          onClick={() => setActiveTab('admin')}
          className={`relative flex flex-col items-center gap-0.5 text-[11px] font-semibold py-1 px-3 rounded-md transition-all ${
            activeTab === 'admin'
              ? 'text-amber-700 dark:text-amber-400'
              : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
          }`}
        >
          <LayoutDashboard className="h-4 w-4" />
          Dashboard
          {pendingCount > 0 && (
            <span className="absolute top-0 right-3 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[9px] font-bold text-white ring-1 ring-white">
              {pendingCount}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('db-monitor')}
          className={`relative flex flex-col items-center gap-0.5 text-[11px] font-semibold py-1 px-3 rounded-md transition-all ${
            activeTab === 'db-monitor'
              ? 'text-amber-700 dark:text-amber-400'
              : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
          }`}
        >
          <Database className="h-4 w-4" />
          Server Mon
          {logsCount > 0 && (
            <span className="absolute top-0 right-2 flex h-3.5 min-w-[14px] items-center justify-center rounded-full bg-zinc-600 px-0.5 text-[8px] font-bold text-white">
              {logsCount}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('p2p-cdn' as any)}
          className={`relative flex flex-col items-center gap-0.5 text-[11px] font-semibold py-1 px-3 rounded-md transition-all ${
            activeTab === ('p2p-cdn' as any)
              ? 'text-amber-700 dark:text-amber-400'
              : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
          }`}
        >
          <Sparkles className="h-4 w-4 text-amber-500" />
          P2P CDN
        </button>
      </div>
    </header>
  );
};
