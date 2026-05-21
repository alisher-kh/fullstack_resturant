import React, { useState, useEffect, useRef } from 'react';
import { P2PTrackerGateway } from '../p2p-cdn/TrackerGateway';
import { P2PEngineCoordinator, P2PFragmentLoader, ICE_SERVERS_CONFIG, P2PMetrics } from '../p2p-cdn/P2PEngine';
import { Database, Shield, Zap, Activity, Server, Play, Users } from 'lucide-react';

export const P2PCDNDashboard: React.FC = () => {
  // Instantiate persistent tracker mock instance
  const trackerRef = useRef<P2PTrackerGateway | null>(null);
  const [engine, setEngine] = useState<P2PEngineCoordinator | null>(null);
  
  // Local UI State
  const [logs, setLogs] = useState<string[]>([]);
  const [metrics, setMetrics] = useState<P2PMetrics>({
    bytesFromHTTP: 0,
    bytesFromP2P: 0,
    p2pSuccessCount: 0,
    httpSuccessCount: 0,
    activePeersCount: 0,
    bandwidthSavedPercent: 0,
  });

  const [trackerState, setTrackerState] = useState<any>({ chunkState: [], peerState: [] });
  const [selectedSegment, setSelectedSegment] = useState<string>('segment_001.ts');
  const [isP2PActive, setIsP2PActive] = useState<boolean>(true);

  // Initialize Decentralized CDN Cluster Sim
  useEffect(() => {
    // 1. Initialize Backend Tracker Gateways
    const tracker = new P2PTrackerGateway();
    trackerRef.current = tracker;

    // 2. Initialize Seed Pool (Pre-populate active mock peers around the globe seeding various segments)
    const seedPeers = [
      { id: 'peer_london_seed', region: 'EU-WEST', chunks: ['segment_001.ts', 'segment_002.ts', 'segment_003.ts'] },
      { id: 'peer_tokyo_seed', region: 'AP-EAST', chunks: ['segment_002.ts', 'segment_004.ts'] },
      { id: 'peer_nyc_seed', region: 'US-EAST', chunks: ['segment_001.ts', 'segment_003.ts', 'segment_005.ts'] },
      { id: 'peer_la_seed', region: 'US-WEST', chunks: ['segment_004.ts', 'segment_005.ts'] }
    ];

    seedPeers.forEach(peer => {
      tracker.handleConnection(peer.id, peer.region);
      tracker.handleAnnounceChunks(peer.id, {
        streamId: 'master_hls_stream',
        chunkHashes: peer.chunks,
      });
    });

    // 3. Initialize our client Coordinator
    const p2pCoordinator = new P2PEngineCoordinator(tracker);
    setEngine(p2pCoordinator);
    
    // Wire logs & metrics
    p2pCoordinator.onLog((msg) => {
      setLogs(prev => [msg, ...prev].slice(0, 50));
    });

    p2pCoordinator.onMetricsChange((m) => {
      setMetrics(m);
    });

    p2pCoordinator.logEvent('🚀 Decentralized Peer-to-Peer CDN Coordinator initialized.');
    p2pCoordinator.logEvent('🔗 WebSocket link connected with NestJS Tracker Server Gateway.');
    p2pCoordinator.logEvent('🌐 NAT traversal initialized using Google STUN clusters.');

    // Fetch tracker state
    setTrackerState(tracker.getTrackerStateSnapshot());
    p2pCoordinator.setActivePeersCount(seedPeers.length);

    return () => {
      p2pCoordinator.destroy();
    };
  }, []);

  // Update tracker view on demand
  const refreshTrackerState = () => {
    if (trackerRef.current) {
      setTrackerState(trackerRef.current.getTrackerStateSnapshot());
    }
  };

  const handleSimulateDownload = () => {
    if (!engine) return;

    // Configure the simulated fragment context
    const context = {
      url: `https://origin-cdn.bistromern.io/hls/master/${selectedSegment}`,
    };

    // Instantiate loader
    const loader = new P2PFragmentLoader();
    
    // Temporarily overwrite P2P active status based on checkbox
    engine.isP2PEnabled = isP2PActive;

    // Trigger simulation
    loader.load(
      context,
      {},
      {
        onSuccess: (_response: any, _stats: any, _context: any) => {
          refreshTrackerState();
        },
      }
    );
  };

  const handleAddLiveSeeder = () => {
    if (!trackerRef.current || !engine) return;
    const randomId = `peer_live_${Math.floor(1000 + Math.random() * 9000)}`;
    const regions = ['US-EAST', 'US-WEST', 'EU-WEST', 'AP-EAST'];
    const randomRegion = regions[Math.floor(Math.random() * regions.length)];
    const randomChunks = [selectedSegment];

    trackerRef.current.handleConnection(randomId, randomRegion);
    trackerRef.current.handleAnnounceChunks(randomId, {
      streamId: 'master_hls_stream',
      chunkHashes: randomChunks,
    });

    engine.logEvent(`🌱 Registered external peer node [${randomId.substring(0, 8)}] in ${randomRegion} seeding [${selectedSegment}]`);
    engine.setActivePeersCount(metrics.activePeersCount + 1);
    refreshTrackerState();
  };

  const handleToggleP2P = (val: boolean) => {
    setIsP2PActive(val);
    if (engine) {
      engine.isP2PEnabled = val;
      engine.logEvent(`⚙️ Peer-to-Peer download channel state updated: ${val ? 'ENABLED' : 'DISABLED'}`);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn text-xs sm:text-sm">
      {/* CDN Title Banner */}
      <div className="rounded-3xl bg-zinc-900 text-white p-6 shadow-xl relative overflow-hidden border border-zinc-800">
        <div className="absolute inset-0 bg-gradient-to-br from-amber-600/30 to-zinc-950 opacity-95 z-0" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,_var(--tw-gradient-stops))] from-amber-500/10 via-transparent to-transparent opacity-80" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-400 font-bold border border-amber-500/20 mb-3 uppercase tracking-wider text-[10px]">
              <Zap className="h-3 w-3 animate-pulse" /> Edge Delivery Network
            </span>
            <h1 className="text-2xl font-black tracking-tight sm:text-3xl text-zinc-100">
              Decentralized Peer-to-Peer CDN Architecture
            </h1>
            <p className="text-zinc-400 text-xs mt-1.5 max-w-2xl leading-relaxed">
              Drastically reduce central cloud/CDN server egress charges. This interactive testbed showcases WebRTC-driven multi-peer segment tracking, chunk seeding announces, and automatic HTTP-origin fallbacks.
            </p>
          </div>

          <div className="flex gap-2 self-start md:self-center bg-zinc-950/40 p-1.5 rounded-xl border border-white/5">
            <span className="flex items-center gap-1 px-3 py-1 bg-emerald-500/10 text-emerald-400 font-bold rounded-lg border border-emerald-500/20 text-xs">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" /> Tracker: Online
            </span>
          </div>
        </div>
      </div>

      {/* Analytics dashboard cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-white border border-zinc-150 rounded-2xl p-5 shadow-2xs dark:bg-zinc-950 dark:border-zinc-850">
          <div className="flex justify-between items-center text-zinc-400 font-bold uppercase text-[10px] tracking-wide">
            <span>Bandwidth Saved</span>
            <Zap className="h-4 w-4 text-amber-500" />
          </div>
          <p className="text-2xl font-black text-zinc-950 dark:text-amber-400 mt-2">
            {metrics.bandwidthSavedPercent}%
          </p>
          <p className="text-[10px] text-zinc-400 font-medium mt-1">Egress bandwidth loaded via WebRTC</p>
        </div>

        <div className="bg-white border border-zinc-150 rounded-2xl p-5 shadow-2xs dark:bg-zinc-950 dark:border-zinc-850">
          <div className="flex justify-between items-center text-zinc-400 font-bold uppercase text-[10px] tracking-wide">
            <span>WebRTC (P2P) Data</span>
            <Users className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="text-2xl font-black text-zinc-950 dark:text-emerald-400 mt-2">
            {(metrics.bytesFromP2P / (1024 * 1024)).toFixed(1)} MB
          </p>
          <p className="text-[10px] text-zinc-400 font-medium mt-1">Total payload routed between browsers</p>
        </div>

        <div className="bg-white border border-zinc-150 rounded-2xl p-5 shadow-2xs dark:bg-zinc-950 dark:border-zinc-850">
          <div className="flex justify-between items-center text-zinc-400 font-bold uppercase text-[10px] tracking-wide">
            <span>HTTP Origin (S3) Egress</span>
            <Server className="h-4 w-4 text-rose-500" />
          </div>
          <p className="text-2xl font-black text-zinc-950 dark:text-rose-400 mt-2">
            {(metrics.bytesFromHTTP / (1024 * 1024)).toFixed(1)} MB
          </p>
          <p className="text-[10px] text-zinc-400 font-medium mt-1">Failsafe egress fetched from central cloud</p>
        </div>

        <div className="bg-white border border-zinc-150 rounded-2xl p-5 shadow-2xs dark:bg-zinc-950 dark:border-zinc-850">
          <div className="flex justify-between items-center text-zinc-400 font-bold uppercase text-[10px] tracking-wide">
            <span>Swarm Node Count</span>
            <Activity className="h-4 w-4 text-sky-500" />
          </div>
          <p className="text-2xl font-black text-zinc-950 dark:text-sky-400 mt-2">
            {metrics.activePeersCount} peers
          </p>
          <p className="text-[10px] text-zinc-400 font-medium mt-1">Active seeding clients in the pool</p>
        </div>

      </div>

      {/* Main Sandbox Interactive Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Mock Video Player UI & Handshake Settings */}
        <div className="lg:col-span-1 space-y-6">
          
          <div className="bg-white border border-zinc-150 rounded-2xl p-5 shadow-2xs dark:bg-zinc-950 dark:border-zinc-850 space-y-5">
            <h2 className="font-extrabold text-base text-zinc-950 dark:text-white flex items-center gap-2">
              <Play className="h-4 w-4 text-amber-600 dark:text-amber-500" />
              Interactive HLS Stream Testbed
            </h2>

            {/* Simulated HLS Video Player Screen */}
            <div className="aspect-video w-full rounded-xl bg-zinc-900 border border-zinc-850 relative overflow-hidden flex flex-col justify-between p-4">
              <div className="absolute inset-0 bg-radial-gradient from-zinc-800 to-zinc-950 opacity-60 z-0" />
              
              {/* Top Meta info */}
              <div className="relative z-10 flex justify-between items-center">
                <span className="rounded bg-black/60 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white">
                  live_stream_2026.m3u8
                </span>
                <span className="flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-500/30 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-emerald-400">
                  <span className="h-1.5 w-1.5 bg-emerald-400 rounded-full animate-ping" /> P2P Intercept: ON
                </span>
              </div>

              {/* Central play button / download animation overlay */}
              <div className="relative z-10 flex flex-col items-center justify-center space-y-2 py-6">
                <div className="h-12 w-12 rounded-full bg-amber-600/90 text-white flex items-center justify-center hover:bg-amber-500 hover:scale-105 cursor-pointer shadow-lg transition-all">
                  <Play className="h-5 w-5 fill-white" />
                </div>
                <span className="text-[10px] font-bold tracking-wide text-zinc-300">
                  HLS.js Pipeline: Custom Fragment Intercept Ready
                </span>
              </div>

              {/* Bottom control simulation bar */}
              <div className="relative z-10 flex justify-between items-center text-[10px] text-zinc-400">
                <span>00:14 / 04:30</span>
                <span>Buffer: ~30s</span>
              </div>
            </div>

            {/* Test Controller Panel */}
            <div className="space-y-4 pt-3 border-t border-zinc-150 dark:border-zinc-850">
              
              {/* Select fragment chunk */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide">HLS Chunks / TS Segments</label>
                <select
                  value={selectedSegment}
                  onChange={(e) => setSelectedSegment(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50/50 py-2.5 px-3.5 text-xs font-bold outline-hidden transition-all focus:border-amber-500 focus:bg-white focus:ring-4 focus:ring-amber-500/15 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white dark:focus:bg-zinc-950"
                >
                  <option value="segment_001.ts">segment_001.ts (NYC & London have it)</option>
                  <option value="segment_002.ts">segment_002.ts (London & Tokyo have it)</option>
                  <option value="segment_003.ts">segment_003.ts (NYC & London have it)</option>
                  <option value="segment_004.ts">segment_004.ts (Tokyo & LA have it)</option>
                  <option value="segment_005.ts">segment_005.ts (NYC & LA have it)</option>
                  <option value="segment_006.ts">segment_006.ts (NEW segment - No peer owns! Falls back to HTTP!)</option>
                </select>
              </div>

              {/* Peer channel control checklist */}
              <div className="space-y-2 pt-2">
                <label className="flex items-center gap-2 text-xs font-semibold text-zinc-700 dark:text-zinc-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isP2PActive}
                    onChange={(e) => handleToggleP2P(e.target.checked)}
                    className="rounded border-zinc-300 text-amber-600 focus:ring-amber-550 h-4 w-4"
                  />
                  Enable WebRTC P2P Channel
                </label>
                
                <p className="text-[11px] text-zinc-400 leading-relaxed">
                  💡 Turn WebRTC OFF to simulate absolute fallback to origin HTTP servers, mimicking high-congestion network environments or firewall failures.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  onClick={handleSimulateDownload}
                  className="rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-black py-2.5 px-4 shadow-sm hover:shadow-md transition-all active:scale-98"
                >
                  Fetch Segment
                </button>
                <button
                  onClick={handleAddLiveSeeder}
                  className="rounded-xl border border-zinc-200 py-2.5 px-4 font-bold text-zinc-700 hover:bg-zinc-50 transition-colors dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
                >
                  Add Live Seeder
                </button>
              </div>

            </div>

          </div>

        </div>

        {/* Right Side: Tracker State & Dev Console */}
        <div className="lg:col-span-2 space-y-6">
          
          <div className="bg-white border border-zinc-150 rounded-2xl p-5 shadow-2xs dark:bg-zinc-950 dark:border-zinc-850 space-y-5">
            <h2 className="font-extrabold text-base text-zinc-950 dark:text-white flex items-center gap-2">
              <Database className="h-4 w-4 text-emerald-500" />
              NestJS Tracker Server State Registry
            </h2>

            {/* In-Memory Peer Map */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              <div className="border border-zinc-150 rounded-xl p-4 dark:border-zinc-850">
                <span className="text-[10px] font-bold text-zinc-400 uppercase block mb-2">db.chunkToPeersMap</span>
                {trackerState.chunkState.length === 0 ? (
                  <p className="text-zinc-400 text-xs italic">No active seed maps reported.</p>
                ) : (
                  <div className="space-y-1.5 max-h-40 overflow-y-auto scrollbar-thin">
                    {trackerState.chunkState.map((entry: any) => (
                      <div key={entry.chunkHash} className="flex justify-between items-center text-xs">
                        <code className="text-zinc-900 font-bold dark:text-amber-400">{entry.chunkHash}</code>
                        <span className="text-[10px] text-zinc-500 bg-zinc-100 px-1.5 py-0.5 rounded-md dark:bg-zinc-900">
                          {entry.peers.length} seeders
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="border border-zinc-150 rounded-xl p-4 dark:border-zinc-850">
                <span className="text-[10px] font-bold text-zinc-400 uppercase block mb-2">db.peerMetadataMap</span>
                {trackerState.peerState.length === 0 ? (
                  <p className="text-zinc-400 text-xs italic">No clients registered inside active pool.</p>
                ) : (
                  <div className="space-y-1.5 max-h-40 overflow-y-auto scrollbar-thin">
                    {trackerState.peerState.map((entry: any) => (
                      <div key={entry.peerId} className="flex justify-between items-center text-xs">
                        <span className="font-bold text-zinc-800 dark:text-zinc-200">
                          {entry.peerId.substring(0, 8)}... ({entry.region})
                        </span>
                        <span className="text-[10px] text-zinc-500 bg-zinc-100 px-1.5 py-0.5 rounded-md dark:bg-zinc-900 font-mono">
                          {entry.rtt}ms RTT • {entry.chunksCount} chunks
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          </div>

          {/* Developer Log Console & STUN/TURN Display */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* STUN/TURN Configurations */}
            <div className="md:col-span-1 bg-white border border-zinc-150 rounded-2xl p-5 shadow-2xs dark:bg-zinc-950 dark:border-zinc-850 space-y-4 flex flex-col justify-between">
              <div>
                <h3 className="font-extrabold text-xs text-zinc-950 dark:text-white uppercase flex items-center gap-1">
                  <Shield className="h-3.5 w-3.5 text-sky-500" />
                  STUN/TURN Configuration
                </h3>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-2 leading-relaxed">
                  Decentralized WebRTC connections require a STUN/TURN server to cross symmetric and cone NAT firewalls. Google's public STUN pools are pre-registered on candidate channels.
                </p>
              </div>

              <div className="bg-zinc-50 dark:bg-zinc-900/50 p-2.5 rounded-xl border border-zinc-150 dark:border-zinc-850 text-[10px] font-mono text-zinc-600 dark:text-zinc-400 overflow-x-auto">
                <code className="text-zinc-400">iceServers:</code>
                <pre className="max-h-28 overflow-y-auto mt-1 leading-relaxed">
                  {JSON.stringify(ICE_SERVERS_CONFIG.iceServers, null, 2)}
                </pre>
              </div>
            </div>

            {/* P2P Logging Console */}
            <div className="md:col-span-2 bg-zinc-950 text-zinc-100 rounded-2xl p-5 shadow-inner flex flex-col overflow-hidden h-64 border border-zinc-850 font-mono">
              <div className="flex justify-between items-center border-b border-zinc-850 pb-2 mb-3">
                <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wide">WebRTC Signaling Dev Log Terminal</span>
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              </div>

              <div className="flex-1 overflow-y-auto space-y-1.5 text-[11px] text-zinc-300 scrollbar-thin">
                {logs.length === 0 ? (
                  <p className="text-zinc-600 italic">Console idle. Trigger a fragment download to inspect handshakes.</p>
                ) : (
                  logs.map((log, idx) => (
                    <div key={idx} className="leading-relaxed border-b border-zinc-900/40 pb-1.5 last:border-0 last:pb-0">
                      {log}
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
