import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Terminal, Database, FileText, Trash2, RefreshCw, Layers } from 'lucide-react';

export const DatabaseMonitor: React.FC = () => {
  const {
    logs,
    menu,
    orders,
    clearLogs,
    resetDatabase
  } = useApp();

  const [activePane, setActivePane] = useState<'logs' | 'mongodb' | 'api-docs'>('logs');
  const [activeCollection, setActiveCollection] = useState<'menu' | 'orders'>('menu');

  // Auto-scroll terminal on new logs would be ideal but we render them newest first!
  // Let's create a beautiful formatting helper for JSON payloads
  const formatJSON = (val: any) => {
    return JSON.stringify(val, null, 2);
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Brand Monitor Jumbotron */}
      <div className="rounded-3xl bg-zinc-950 text-white p-6 shadow-xl relative overflow-hidden border border-zinc-800">
        <div className="absolute inset-0 bg-gradient-to-br from-amber-600/10 via-transparent to-emerald-500/10 opacity-70" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-400 border border-emerald-500/20 mb-3">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              Simulated Node Environment Online
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl flex items-center gap-2 text-zinc-100">
              💻 MERN Backend & Database Monitor
            </h1>
            <p className="text-zinc-400 text-xs sm:text-sm mt-1.5 max-w-2xl leading-relaxed">
              Inspect behind the scenes. This terminal streams Node/Express.js route executions, logs request latencies, and lets you query raw MongoDB documents stored in your browser's persistent store.
            </p>
          </div>

          <div className="flex gap-2 self-start md:self-center">
            <button
              onClick={clearLogs}
              className="flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2 text-xs font-bold text-zinc-400 hover:text-white hover:border-zinc-700 transition-colors cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" /> Clear Logs
            </button>
            <button
              onClick={() => {
                if (confirm('Are you sure you want to reset MongoDB to the original seeded menu items and wipe all orders?')) {
                  resetDatabase();
                }
              }}
              className="flex items-center gap-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white px-4 py-2 text-xs font-bold transition-all cursor-pointer shadow-md shadow-amber-950/20"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Reset Database
            </button>
          </div>
        </div>

        {/* Tab Controls inside Monitor */}
        <div className="flex border-b border-zinc-800 mt-8 gap-1.5">
          <button
            onClick={() => setActivePane('logs')}
            className={`flex items-center gap-1.5 px-4 py-2 text-xs font-extrabold border-b-2 transition-all cursor-pointer ${
              activePane === 'logs'
                ? 'border-emerald-500 text-emerald-400'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Terminal className="h-4 w-4" /> Express Live Terminal ({logs.length})
          </button>
          <button
            onClick={() => setActivePane('mongodb')}
            className={`flex items-center gap-1.5 px-4 py-2 text-xs font-extrabold border-b-2 transition-all cursor-pointer ${
              activePane === 'mongodb'
                ? 'border-emerald-500 text-emerald-400'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Database className="h-4 w-4" /> MongoDB Collections Browser
          </button>
          <button
            onClick={() => setActivePane('api-docs')}
            className={`flex items-center gap-1.5 px-4 py-2 text-xs font-extrabold border-b-2 transition-all cursor-pointer ${
              activePane === 'api-docs'
                ? 'border-emerald-500 text-emerald-400'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <FileText className="h-4 w-4" /> REST API Documentation
          </button>
        </div>
      </div>

      {/* Pane content: Express Live Logs */}
      {activePane === 'logs' && (
        <div className="rounded-3xl border border-zinc-200 bg-zinc-950 text-zinc-100 p-5 shadow-inner font-mono text-xs overflow-hidden dark:border-zinc-800">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3 mb-4">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-red-500" />
              <span className="h-3 w-3 rounded-full bg-yellow-500" />
              <span className="h-3 w-3 rounded-full bg-green-500" />
              <span className="text-zinc-500 font-bold ml-1.5 uppercase tracking-wide text-[10px]">Express REST Router Terminal</span>
            </div>
            <span className="text-zinc-600 font-medium">Listening on port :5000</span>
          </div>

          {logs.length === 0 ? (
            <div className="text-center py-16 text-zinc-600">
              <Terminal className="h-8 w-8 text-zinc-800 mx-auto mb-2 animate-pulse" />
              <p>Terminal idle. Waiting for Axios request events...</p>
              <p className="text-[10px] text-zinc-700 mt-1">Interactions with the Customer Menu and Kitchen trigger routes instantly.</p>
            </div>
          ) : (
            <div className="space-y-4 max-h-[500px] overflow-y-auto scrollbar-thin">
              {logs.map((log) => {
                const isSuccess = log.status >= 200 && log.status < 300;
                return (
                  <div key={log.id} className="border-b border-zinc-900 pb-4.5 last:border-0 last:pb-0">
                    {/* Log status meta row */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className={`px-1.5 py-0.5 rounded-md font-extrabold uppercase text-[10px] ${
                          log.method === 'GET' ? 'bg-sky-950/80 text-sky-400 border border-sky-900/30' :
                          log.method === 'POST' ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-900/30' :
                          'bg-amber-950/80 text-amber-400 border border-amber-900/30'
                        }`}>
                          {log.method}
                        </span>
                        <span className="font-bold text-zinc-300">{log.url}</span>
                      </div>

                      <div className="flex items-center gap-3 text-[10px] text-zinc-500">
                        <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
                        <span>•</span>
                        <span className={`font-bold ${isSuccess ? 'text-emerald-400' : 'text-red-400'}`}>
                          HTTP {log.status}
                        </span>
                        <span>•</span>
                        <span className="text-amber-500">{log.latency}ms</span>
                      </div>
                    </div>

                    {/* Server details logs */}
                    <div className="mt-2.5 pl-3 border-l-2 border-zinc-800 space-y-1.5 text-zinc-400">
                      <div>
                        <span className="text-zinc-600">[{log.method === 'GET' ? 'Fetch' : 'Commit'}]</span> Express processing router callback...
                      </div>
                      
                      {/* Show request payload if POST/PUT */}
                      {log.requestBody && (
                        <div>
                          <span className="text-zinc-600">req.body:</span>
                          <pre className="mt-1 bg-zinc-900/80 p-2 rounded-lg border border-zinc-850/40 text-[11px] overflow-x-auto text-sky-300">
                            {formatJSON(log.requestBody)}
                          </pre>
                        </div>
                      )}

                      {/* Show response payload */}
                      {log.responseBody && (
                        <div>
                          <span className="text-zinc-600">res.json:</span>
                          <pre className="mt-1 bg-zinc-900/40 p-2 rounded-lg border border-zinc-850/20 text-[11px] overflow-x-auto text-zinc-300 max-h-40 scrollbar-thin">
                            {formatJSON(log.responseBody)}
                          </pre>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Pane content: MongoDB Explorer */}
      {activePane === 'mongodb' && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Collections Selector sidebar */}
          <div className="lg:col-span-1 rounded-2xl border border-zinc-150 bg-white p-4 space-y-2 shadow-xs dark:border-zinc-850 dark:bg-zinc-950">
            <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-2">MongoDB System</p>
            
            <button
              onClick={() => setActiveCollection('menu')}
              className={`w-full flex items-center justify-between text-left rounded-xl px-4 py-3 text-xs font-bold transition-all ${
                activeCollection === 'menu'
                  ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400'
                  : 'text-zinc-600 hover:bg-zinc-50 dark:text-zinc-400 dark:hover:bg-zinc-900'
              }`}
            >
              <span className="flex items-center gap-2">
                <Database className="h-3.5 w-3.5" />
                collections.menu
              </span>
              <span className="inline-flex rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] text-zinc-600 dark:bg-zinc-850 dark:text-zinc-400">
                {menu.length}
              </span>
            </button>

            <button
              onClick={() => setActiveCollection('orders')}
              className={`w-full flex items-center justify-between text-left rounded-xl px-4 py-3 text-xs font-bold transition-all ${
                activeCollection === 'orders'
                  ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400'
                  : 'text-zinc-600 hover:bg-zinc-50 dark:text-zinc-400 dark:hover:bg-zinc-900'
              }`}
            >
              <span className="flex items-center gap-2">
                <Database className="h-3.5 w-3.5" />
                collections.orders
              </span>
              <span className="inline-flex rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] text-zinc-600 dark:bg-zinc-850 dark:text-zinc-400">
                {orders.length}
              </span>
            </button>
          </div>

          {/* JSON Explorer view */}
          <div className="lg:col-span-3 rounded-2xl border border-zinc-150 bg-white shadow-xs overflow-hidden flex flex-col dark:border-zinc-850 dark:bg-zinc-950">
            <div className="bg-zinc-50 dark:bg-zinc-900/50 border-b border-zinc-150 dark:border-zinc-850 px-5 py-3 flex items-center justify-between">
              <span className="text-xs font-bold text-zinc-500 flex items-center gap-1">
                <Layers className="h-3.5 w-3.5 text-emerald-500" />
                Query: <code>db.{activeCollection}.find().pretty()</code>
              </span>
              <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/30 bg-emerald-50/50 dark:bg-emerald-950/30 py-0.5 px-2 rounded-full">
                Active MongoDB Node
              </span>
            </div>

            <div className="p-5 font-mono text-xs overflow-auto max-h-[450px] scrollbar-thin text-zinc-850 dark:text-zinc-300">
              <pre className="text-zinc-800 dark:text-zinc-300 leading-relaxed">
                {activeCollection === 'menu' ? formatJSON(menu) : formatJSON(orders)}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* Pane content: REST API Docs */}
      {activePane === 'api-docs' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3">
            <h3 className="font-extrabold text-zinc-900 dark:text-white text-base">
              BistroMERN REST API Endpoint Documentation
            </h3>
            <span className="text-xs font-medium text-zinc-500">MERN REST Compliance Specifications</span>
          </div>

          <div className="space-y-4">
            
            {/* GET /api/menu */}
            <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-5 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <span className="bg-sky-50 text-sky-700 border border-sky-100 font-black text-xs uppercase px-2 py-0.5 rounded-md dark:bg-sky-950/50 dark:text-sky-400 dark:border-sky-900/50">
                    GET
                  </span>
                  <code className="text-sm font-bold text-zinc-900 dark:text-white">/api/menu</code>
                </div>
                <span className="text-xs text-zinc-500">Fetches all food menu items</span>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Returns an array of all active menu items. Supports categories filtering client-side. Response includes identifiers, titles, descriptions, prices, image URLs, and special dietary tags.
              </p>
              <div className="bg-zinc-50 dark:bg-zinc-900/50 p-3 rounded-lg border border-zinc-150 dark:border-zinc-850">
                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide block mb-1">Response Sample (Status 200 OK)</span>
                <pre className="font-mono text-[10px] text-zinc-600 dark:text-zinc-400 max-h-24 overflow-y-auto scrollbar-thin">
{`[
  {
    "_id": "menu_1",
    "name": "Truffle Parmesan Fries",
    "description": "Crispy golden fries tossed in truffle oil...",
    "price": 11.99,
    "category": "Starters",
    "image": "https://images.unsplash.com/...",
    "isVegetarian": true,
    "isGlutenFree": true
  }
]`}
                </pre>
              </div>
            </div>

            {/* POST /api/orders */}
            <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-5 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <span className="bg-emerald-50 text-emerald-700 border border-emerald-150 font-black text-xs uppercase px-2 py-0.5 rounded-md dark:bg-emerald-950/50 dark:text-emerald-400 dark:border-emerald-900/50">
                    POST
                  </span>
                  <code className="text-sm font-bold text-zinc-900 dark:text-white">/api/orders</code>
                </div>
                <span className="text-xs text-zinc-500">Saves a new order ticket</span>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Commit a new culinary order. Validates payload fields and inserts a new document in MongoDB. Triggers a real-time system event informing the admin/kitchen client of incoming tickets.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div className="bg-zinc-50 dark:bg-zinc-900/50 p-3 rounded-lg border border-zinc-150 dark:border-zinc-850">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide block mb-1">Request Body (application/json)</span>
                  <pre className="font-mono text-[10px] text-zinc-600 dark:text-zinc-400 max-h-28 overflow-y-auto scrollbar-thin">
{`{
  "customerName": "Alice Vance",
  "orderType": "Table",
  "tableNumber": "Table 5",
  "items": [
    {
      "menuItem": { "_id": "menu_1", "name": "Truffle Fries", "price": 11.99 },
      "quantity": 2
    }
  ],
  "totalPrice": 27.97,
  "notes": "No garlic please"
}`}
                  </pre>
                </div>
                <div className="bg-zinc-50 dark:bg-zinc-900/50 p-3 rounded-lg border border-zinc-150 dark:border-zinc-850">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide block mb-1">Response Sample (Status 201 Created)</span>
                  <pre className="font-mono text-[10px] text-zinc-600 dark:text-zinc-400 max-h-28 overflow-y-auto scrollbar-thin">
{`{
  "_id": "order_8492",
  "customerName": "Alice Vance",
  "orderType": "Table",
  "tableNumber": "Table 5",
  "items": [...],
  "totalPrice": 27.97,
  "status": "Pending",
  "createdAt": "2026-03-31T12:00:00.000Z",
  "notes": "No garlic please"
}`}
                  </pre>
                </div>
              </div>
            </div>

            {/* GET /api/orders */}
            <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-5 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <span className="bg-sky-50 text-sky-700 border border-sky-100 font-black text-xs uppercase px-2 py-0.5 rounded-md dark:bg-sky-950/50 dark:text-sky-400 dark:border-sky-900/50">
                    GET
                  </span>
                  <code className="text-sm font-bold text-zinc-900 dark:text-white">/api/orders</code>
                </div>
                <span className="text-xs text-zinc-500">Retrieves all orders for admin dashboard</span>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Queries the MongoDB orders collection. Returns all tickets sorted chronologically (newest first). Used heavily by the Kitchen dashboard to poll or load active operations.
              </p>
            </div>

            {/* PUT /api/orders/:id/status */}
            <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-5 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <span className="bg-amber-50 text-amber-700 border border-amber-150 font-black text-xs uppercase px-2 py-0.5 rounded-md dark:bg-amber-950/50 dark:text-amber-400 dark:border-amber-900/50">
                    PUT
                  </span>
                  <code className="text-sm font-bold text-zinc-900 dark:text-white">/api/orders/:id/status</code>
                </div>
                <span className="text-xs text-zinc-500">Updates ticket status</span>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Modifies the state machine phase of a ticket (e.g. <code>Preparing</code> or <code>Completed</code>). Validates current transition rules and updates the document status inside the MongoDB collection.
              </p>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};
