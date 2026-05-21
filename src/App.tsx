import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { CustomerMenu } from './components/CustomerMenu';
import { CartSlider } from './components/CartSlider';
import { AdminDashboard } from './components/AdminDashboard';
import { DatabaseMonitor } from './components/DatabaseMonitor';
import { P2PCDNDashboard } from './components/P2PCDNDashboard';
import { Sparkles, HelpCircle, ArrowRight } from 'lucide-react';

const MainLayout: React.FC = () => {
  const { activeTab, setActiveTab, orders } = useApp();

  // Find latest pending order to show in a helpful "toast-like" alert on top
  const latestPendingOrder = orders.find(o => o.status === 'Pending');

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex flex-col transition-colors duration-300">
      
      {/* Top Banner Alert for simulation tips */}
      <div className="bg-amber-600 text-white text-xs py-2 px-4 font-semibold shadow-xs">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <div className="flex items-center gap-1.5 justify-center sm:justify-start">
            <Sparkles className="h-3.5 w-3.5 animate-pulse" />
            <span>Interactive MERN Full-Stack Sandbox: Edit the menu database or place orders and watch them sync live!</span>
          </div>
          <button 
            onClick={() => setActiveTab('db-monitor')} 
            className="underline hover:text-amber-100 flex items-center gap-1 justify-center self-center"
          >
            Open DB Express Monitor <ArrowRight className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Main Sticky Navbar */}
      <Navbar />

      {/* Main Content Area */}
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        
        {/* Dynamic Notification Bubble for incoming kitchen alerts */}
        {latestPendingOrder && activeTab !== 'admin' && (
          <div className="mb-6 rounded-2xl bg-amber-50 border border-amber-200 p-4 shadow-xs animate-scaleIn flex flex-col sm:flex-row items-center justify-between gap-3 dark:bg-amber-950/20 dark:border-amber-900/30">
            <div className="flex items-center gap-3 text-center sm:text-left">
              <span className="flex h-3 w-3 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500"></span>
              </span>
              <div>
                <p className="text-sm font-bold text-zinc-900 dark:text-white">
                  Incoming Order Ticket Waiting in Kitchen!
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Customer <strong>{latestPendingOrder.customerName}</strong> placed an order (Tag #{latestPendingOrder._id.split('_')[1]}).
                </p>
              </div>
            </div>
            
            <button
              onClick={() => setActiveTab('admin')}
              className="rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold py-2 px-4 shadow-sm transition-colors cursor-pointer"
            >
              Open Kitchen Dashboard
            </button>
          </div>
        )}

        {/* Tab Routing Container */}
        <div className="relative">
          {activeTab === 'menu' && <CustomerMenu />}
          {activeTab === 'admin' && <AdminDashboard />}
          {activeTab === 'db-monitor' && <DatabaseMonitor />}
          {(activeTab as any) === 'p2p-cdn' && <P2PCDNDashboard />}
        </div>
      </main>

      {/* Slide-out Shopping Basket Drawer */}
      <CartSlider />

      {/* Professional Full-Stack Footer */}
      <footer className="bg-white border-t border-zinc-150 dark:bg-zinc-950 dark:border-zinc-900 mt-16 transition-colors duration-300">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 text-center space-y-6">
          
          <div className="flex flex-wrap items-center justify-center gap-6 text-xs sm:text-sm font-semibold text-zinc-500 dark:text-zinc-400">
            <button onClick={() => setActiveTab('menu')} className="hover:text-amber-600 transition-colors">Customer Menu</button>
            <span>•</span>
            <button onClick={() => setActiveTab('admin')} className="hover:text-amber-600 transition-colors">Kitchen Dashboard</button>
            <span>•</span>
            <button onClick={() => setActiveTab('db-monitor')} className="hover:text-amber-600 transition-colors">Express & MongoDB Monitor</button>
          </div>

          <div className="max-w-2xl mx-auto rounded-2xl bg-zinc-50 border border-zinc-150 p-5 dark:bg-zinc-900/40 dark:border-zinc-850 space-y-3">
            <p className="text-xs font-bold text-zinc-700 dark:text-zinc-300 flex items-center justify-center gap-1.5">
              <HelpCircle className="h-4 w-4 text-amber-500" /> How is this app simulated?
            </p>
            <p className="text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
              This application utilizes an custom <strong>Axios Network Interceptor (defaults.adapter)</strong> that acts as a client-side Node.js/Express server. When the frontend code makes standard API calls (like <code>axios.get('/api/menu')</code> or <code>axios.post('/api/orders')</code>), the request is intercepted, simulated against a persistent browser-based <strong>MongoDB replica collection</strong> in LocalStorage, logged with response latencies inside the Live Terminal, and returned as a standardized Axios Response Promise.
            </p>
          </div>

          <div className="text-xs text-zinc-400 dark:text-zinc-500">
            <p>© 2026 BistroMERN Restaurant Management System. Built with Vite, React, Axios, and Tailwind CSS.</p>
          </div>

        </div>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}
