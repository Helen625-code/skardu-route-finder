/**
 * Shortest-Path Algorithms (Written from Scratch)
 *
 * Implements:
 *   1. MinHeap (binary min-heap priority queue)
 *   2. Haversine straight-line distance heuristic
 *   3. Dijkstra's algorithm
 *   4. A* search algorithm
 */

/**
 * Binary Min-Heap Priority Queue ordered by item.priority (smallest first).
 */
class MinHeap {
  /**
   * Initializes an empty min-heap array.
   */
  constructor() {
    this.heap = [];
  }

  /**
   * Returns true if the heap contains no items.
   * @returns {boolean}
   */
  isEmpty() {
    return this.heap.length === 0;
  }

  /**
   * Inserts an item into the heap and restores the min-heap property.
   * @param {{ id: string, priority: number }} item - Node entry with priority score.
   */
  push(item) {
    this.heap.push(item);
    this.bubbleUp(this.heap.length - 1);
  }

  /**
   * Removes and returns the item with the smallest priority.
   * @returns {{ id: string, priority: number } | null}
   */
  pop() {
    if (this.isEmpty()) return null;
    const min = this.heap[0];
    const last = this.heap.pop();
    if (this.heap.length > 0) {
      this.heap[0] = last;
      this.sinkDown(0);
    }
    return min;
  }

  /**
   * Moves the element at the given index upward until heap order is restored.
   * @param {number} index - Starting index in the heap array.
   */
  bubbleUp(index) {
    let i = index;
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      if (this.heap[parent].priority <= this.heap[i].priority) break;
      const temp = this.heap[parent];
      this.heap[parent] = this.heap[i];
      this.heap[i] = temp;
      i = parent;
    }
  }

  /**
   * Moves the element at the given index downward until heap order is restored.
   * @param {number} index - Starting index in the heap array.
   */
  sinkDown(index) {
    let i = index;
    const length = this.heap.length;

    while (true) {
      let smallest = i;
      const left = 2 * i + 1;
      const right = 2 * i + 2;

      if (left < length && this.heap[left].priority < this.heap[smallest].priority) {
        smallest = left;
      }
      if (right < length && this.heap[right].priority < this.heap[smallest].priority) {
        smallest = right;
      }
      if (smallest === i) break;

      const temp = this.heap[i];
      this.heap[i] = this.heap[smallest];
      this.heap[smallest] = temp;
      i = smallest;
    }
  }
}

/**
 * Calculates the straight-line great-circle distance (in km) between two
 * geographic coordinates using the Haversine formula.
 * Used as an admissible heuristic h(n) for A*.
 * @param {{ lat: number, lon: number }} locA - First location.
 * @param {{ lat: number, lon: number }} locB - Second location.
 * @returns {number} Straight-line distance in kilometers.
 */
function haversineDistance(locA, locB) {
  const EARTH_RADIUS_KM = 6371;
  const toRadians = function (deg) {
    return (deg * Math.PI) / 180;
  };

  const dLat = toRadians(locB.lat - locA.lat);
  const dLon = toRadians(locB.lon - locA.lon);
  const lat1 = toRadians(locA.lat);
  const lat2 = toRadians(locB.lat);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);

  const c = 2 * Math.asin(Math.sqrt(a));
  return EARTH_RADIUS_KM * c;
}

/**
 * Reconstructs the ordered node path from startId to goalId using the parent map.
 * @param {Object<string, string>} prev - Map of node id to its predecessor id.
 * @param {string} startId - Starting location id.
 * @param {string} goalId - Target location id.
 * @param {number} totalDistance - Final computed distance to goalId.
 * @returns {Array<string>} Ordered list of location ids, or empty array if unreachable.
 */
function reconstructPath(prev, startId, goalId, totalDistance) {
  if (!Number.isFinite(totalDistance)) return [];

  const path = [];
  let current = goalId;
  while (current !== undefined) {
    path.unshift(current);
    if (current === startId) break;
    current = prev[current];
  }
  return path[0] === startId ? path : [];
}

/**
 * Finds the shortest path between startId and goalId using Dijkstra's algorithm
 * backed by a MinHeap priority queue.
 * @param {Object<string, Object>} locationMap - Map of location id to location object.
 * @param {Object<string, Array<{ to: string, weight: number }>>} adj - Adjacency list.
 * @param {string} startId - Origin location id.
 * @param {string} goalId - Destination location id.
 * @returns {{ path: Array<string>, distance: number, nodesExplored: number, timeMs: number }}
 */
function runDijkstra(locationMap, adj, startId, goalId) {
  const startTime = performance.now();

  const distances = {};
  const previous = {};
  const visited = new Set();
  const pq = new MinHeap();

  const nodeIds = Object.keys(locationMap);
  for (let i = 0; i < nodeIds.length; i++) {
    distances[nodeIds[i]] = Infinity;
  }
  distances[startId] = 0;
  pq.push({ id: startId, priority: 0 });

  let nodesExplored = 0;

  while (!pq.isEmpty()) {
    const current = pq.pop();
    const u = current.id;

    // Skip stale entries that were already finalized with a shorter distance
    if (visited.has(u)) continue;
    visited.add(u);
    nodesExplored++;

    if (u === goalId) break;

    const neighbors = adj[u] || [];
    for (let i = 0; i < neighbors.length; i++) {
      const edge = neighbors[i];
      if (visited.has(edge.to)) continue;

      const candidateDist = distances[u] + edge.weight;
      if (candidateDist < distances[edge.to]) {
        distances[edge.to] = candidateDist;
        previous[edge.to] = u;
        pq.push({ id: edge.to, priority: candidateDist });
      }
    }
  }

  const elapsedMs = performance.now() - startTime;
  const path = reconstructPath(previous, startId, goalId, distances[goalId]);

  return {
    path: path,
    distance: distances[goalId],
    nodesExplored: nodesExplored,
    timeMs: elapsedMs
  };
}

/**
 * Finds the shortest path between startId and goalId using the A* algorithm
 * with a MinHeap priority queue and Haversine straight-line heuristic.
 * @param {Object<string, Object>} locationMap - Map of location id to location object.
 * @param {Object<string, Array<{ to: string, weight: number }>>} adj - Adjacency list.
 * @param {string} startId - Origin location id.
 * @param {string} goalId - Destination location id.
 * @returns {{ path: Array<string>, distance: number, nodesExplored: number, timeMs: number }}
 */
function runAStar(locationMap, adj, startId, goalId) {
  const startTime = performance.now();

  const gScore = {};
  const previous = {};
  const closedSet = new Set();
  const pq = new MinHeap();

  const nodeIds = Object.keys(locationMap);
  for (let i = 0; i < nodeIds.length; i++) {
    gScore[nodeIds[i]] = Infinity;
  }
  gScore[startId] = 0;

  const goalLocation = locationMap[goalId];
  pq.push({
    id: startId,
    priority: haversineDistance(locationMap[startId], goalLocation)
  });

  let nodesExplored = 0;

  while (!pq.isEmpty()) {
    const current = pq.pop();
    const u = current.id;

    // Skip stale entries already expanded
    if (closedSet.has(u)) continue;
    closedSet.add(u);
    nodesExplored++;

    if (u === goalId) break;

    const neighbors = adj[u] || [];
    for (let i = 0; i < neighbors.length; i++) {
      const edge = neighbors[i];
      if (closedSet.has(edge.to)) continue;

      const tentativeG = gScore[u] + edge.weight;
      if (tentativeG < gScore[edge.to]) {
        gScore[edge.to] = tentativeG;
        previous[edge.to] = u;
        const fScore = tentativeG + haversineDistance(locationMap[edge.to], goalLocation);
        pq.push({ id: edge.to, priority: fScore });
      }
    }
  }

  const elapsedMs = performance.now() - startTime;
  const path = reconstructPath(previous, startId, goalId, gScore[goalId]);

  return {
    path: path,
    distance: gScore[goalId],
    nodesExplored: nodesExplored,
    timeMs: elapsedMs
  };
}
