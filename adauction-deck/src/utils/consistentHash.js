// Simple string hash function for demo purposes
function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash) % 360; // Map to 0-359 degrees on a ring
}

export default class ConsistentHash {
  constructor(replicas = 3) {
    this.replicas = replicas;
    this.ring = []; // Array of { hash, serverName }
    this.servers = new Set();
  }

  addServer(name) {
    if (this.servers.has(name)) return;
    this.servers.add(name);

    for (let i = 0; i < this.replicas; i++) {
      const vNodeName = `${name}-replica-${i}`;
      const hash = hashString(vNodeName);
      this.ring.push({ hash, serverName: name });
    }
    
    // Keep ring sorted by hash
    this.ring.sort((a, b) => a.hash - b.hash);
  }

  removeServer(name) {
    if (!this.servers.has(name)) return;
    this.servers.delete(name);
    
    this.ring = this.ring.filter(node => node.serverName !== name);
  }

  getServer(key) {
    if (this.ring.length === 0) return null;
    
    const hash = hashString(key);
    
    // Find first server with hash >= key's hash
    for (let i = 0; i < this.ring.length; i++) {
      if (this.ring[i].hash >= hash) {
        return this.ring[i].serverName;
      }
    }
    
    // Wrap around to first server
    return this.ring[0].serverName;
  }
  
  // Helper to get raw ring data for visualization
  getRing() {
    return this.ring;
  }
}
