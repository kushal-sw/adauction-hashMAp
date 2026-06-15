// A simple min-heap array approach for Dijkstra's
export function dijkstra(graph, startNode, targetNode) {
  const distances = {};
  const prev = {};
  const unvisited = new Set();

  // Initialize
  for (const node in graph) {
    distances[node] = Infinity;
    prev[node] = null;
    unvisited.add(node);
  }
  distances[startNode] = 0;

  while (unvisited.size > 0) {
    // Extract min (simplified for small graphs)
    let currNode = null;
    let minDistance = Infinity;
    
    for (const node of unvisited) {
      if (distances[node] < minDistance) {
        minDistance = distances[node];
        currNode = node;
      }
    }

    if (currNode === null) break; // unreachable
    if (currNode === targetNode) break; // Found shortest path

    unvisited.delete(currNode);

    // Relax edges
    const neighbors = graph[currNode] || [];
    for (const [neighbor, weight] of neighbors) {
      if (unvisited.has(neighbor)) {
        const alt = distances[currNode] + weight;
        if (alt < distances[neighbor]) {
          distances[neighbor] = alt;
          prev[neighbor] = currNode;
        }
      }
    }
  }

  // Reconstruct path
  const path = [];
  let current = targetNode;
  
  if (prev[current] !== null || current === startNode) {
    while (current !== null) {
      path.unshift(current);
      current = prev[current];
    }
  }

  return {
    path,
    totalCost: distances[targetNode] !== Infinity ? distances[targetNode] : null
  };
}
