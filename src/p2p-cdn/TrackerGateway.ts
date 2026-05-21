/**
 * P2P CDN VIDEO STREAMING TRACKER GATEWAY (NestJS/TypeScript)
 * 
 * Purpose: This represents the high-efficiency tracking server responsible for maintaining 
 * the in-memory state of active peers and their corresponding HLS chunk ownership maps.
 * 
 * Optimized for low latency, low memory overhead, and lightning-fast segment matching.
 */

// Custom interface mimics to satisfy NestJS structure compilation
export interface SignalingPayload {
  target: string;
  sdp?: any;
  candidate?: any;
}

export interface AnnounceChunksPayload {
  streamId: string;
  chunkHashes: string[];
}

export interface FindPeersPayload {
  streamId: string;
  chunkHash: string;
}

// Representing clean, copy-paste ready NestJS gateway structure in pure TypeScript
export class P2PTrackerGateway {
  // In-memory high-performance databases (can be transitioned to Redis in production)
  private chunkToPeersMap: Map<string, Set<string>> = new Map();
  private peerToChunksMap: Map<string, Set<string>> = new Map();
  private peerMetadata: Map<string, { rtt: number; region: string }> = new Map();

  /**
   * HANDLES PEER CONNECTION
   */
  async handleConnection(clientId: string, clientRegion?: string) {
    this.peerToChunksMap.set(clientId, new Set());
    
    const regions = ['US-EAST', 'US-WEST', 'EU-WEST', 'AP-EAST'];
    this.peerMetadata.set(clientId, {
      rtt: Math.floor(10 + Math.random() * 80),
      region: clientRegion || regions[Math.floor(Math.random() * regions.length)],
    });
  }

  /**
   * HANDLES PEER DISCONNECT (Critical for preventing memory leaks)
   */
  async handleDisconnect(clientId: string): Promise<string[]> {
    const ownedChunks = this.peerToChunksMap.get(clientId);
    const affectedChunks: string[] = [];

    if (ownedChunks) {
      for (const chunkHash of ownedChunks) {
        const peerSet = this.chunkToPeersMap.get(chunkHash);
        if (peerSet) {
          peerSet.delete(clientId);
          affectedChunks.push(chunkHash);
          if (peerSet.size === 0) {
            this.chunkToPeersMap.delete(chunkHash);
          }
        }
      }
    }

    this.peerToChunksMap.delete(clientId);
    this.peerMetadata.delete(clientId);
    return affectedChunks;
  }

  /**
   * CHUNK SEEDING ANNOUNCEMENT
   * Fired when a peer successfully downloads a segment (.ts) and registers as a seed.
   */
  handleAnnounceChunks(clientId: string, payload: AnnounceChunksPayload) {
    const { chunkHashes } = payload;
    if (!Array.isArray(chunkHashes)) return { status: 'error', message: 'Invalid payload' };

    const peerChunksSet = this.peerToChunksMap.get(clientId) || new Set();

    chunkHashes.forEach((hash) => {
      if (!this.chunkToPeersMap.has(hash)) {
        this.chunkToPeersMap.set(hash, new Set());
      }
      this.chunkToPeersMap.get(hash)!.add(clientId);
      peerChunksSet.add(hash);
    });

    this.peerToChunksMap.set(clientId, peerChunksSet);
    return { status: 'ok', announcedCount: chunkHashes.length };
  }

  /**
   * MATCHING ALGORITHM FOR PEER DISCOVERY
   * Finds the top 5 closest/best active peers holding a specific chunk.
   */
  handleFindPeers(clientId: string, payload: FindPeersPayload) {
    const { chunkHash } = payload;
    const requestingPeerMeta = this.peerMetadata.get(clientId);

    if (!chunkHash) {
      return { peers: [] };
    }

    const peersWithChunk = this.chunkToPeersMap.get(chunkHash);
    if (!peersWithChunk || peersWithChunk.size === 0) {
      return { peers: [] };
    }

    // Filter out the requesting peer itself
    const candidateIds = Array.from(peersWithChunk).filter(id => id !== clientId);

    // Sort candidates using matching proximity (RTT & Region alignment)
    const sortedPeers = candidateIds
      .map(peerId => {
        const meta = this.peerMetadata.get(peerId);
        let score = 1000;

        if (meta && requestingPeerMeta) {
          if (meta.region === requestingPeerMeta.region) {
            score -= 400;
          }
          score += Math.abs(meta.rtt - requestingPeerMeta.rtt);
        }
        
        return { peerId, score, rtt: meta?.rtt || 50, region: meta?.region || 'UNKNOWN' };
      })
      .sort((a, b) => a.score - b.score)
      .slice(0, 5);

    return { peers: sortedPeers };
  }

  // Debug utilities for real-time visualization of the tracker internals
  getTrackerStateSnapshot() {
    const chunkState: { chunkHash: string; peers: string[] }[] = [];
    this.chunkToPeersMap.forEach((peers, chunkHash) => {
      chunkState.push({ chunkHash, peers: Array.from(peers) });
    });

    const peerState: { peerId: string; chunksCount: number; region: string; rtt: number }[] = [];
    this.peerToChunksMap.forEach((chunks, peerId) => {
      const meta = this.peerMetadata.get(peerId);
      peerState.push({
        peerId,
        chunksCount: chunks.size,
        region: meta?.region || 'UNKNOWN',
        rtt: meta?.rtt || 0
      });
    });

    return { chunkState, peerState };
  }
}
