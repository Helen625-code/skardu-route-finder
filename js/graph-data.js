/**
 * Skardu Road Network Graph Data
 *
 * Contains ~16 key locations in Skardu (nodes) and connecting roads (edges).
 * Format:
 *   LOCATIONS: { id, name, lat, lon }
 *   ROADS:     { from, to, distance_km }
 *
 * NOTE: Every distance_km value below is an APPROXIMATE road distance.
 *       Please verify and update each distance_km from Google Maps later.
 */

// 16 Skardu locations (nodes) with approximate GPS coordinates (lat, lon)
const LOCATIONS = [
  { id: "kachura",   name: "Kachura Valley",          lat: 35.448, lon: 75.432 },
  { id: "shangrila", name: "Shangrila Resort",        lat: 35.426, lon: 75.451 },
  { id: "airport",   name: "Skardu Airport",          lat: 35.335, lon: 75.536 },
  { id: "desert",    name: "Cold Desert",             lat: 35.372, lon: 75.605 },
  { id: "shigar",    name: "Shigar Town",             lat: 35.424, lon: 75.736 },
  { id: "chunda",    name: "Chunda Valley",           lat: 35.358, lon: 75.680 },
  { id: "kharpocho", name: "Kharpocho Fort",          lat: 35.303, lon: 75.636 },
  { id: "dhq",       name: "DHQ Hospital",            lat: 35.295, lon: 75.618 },
  { id: "bazaar",    name: "Skardu Bazaar",           lat: 35.298, lon: 75.633 },
  { id: "busstand",  name: "Skardu Bus Stand",        lat: 35.302, lon: 75.652 },
  { id: "uob",       name: "University of Baltistan", lat: 35.318, lon: 75.694 },
  { id: "mantokha",  name: "Mantokha Waterfall",      lat: 35.195, lon: 75.785 },
  { id: "buddha",    name: "Buddha Rock",             lat: 35.266, lon: 75.643 },
  { id: "dam",       name: "Satpara Dam",             lat: 35.252, lon: 75.624 },
  { id: "sadpara",   name: "Sadpara Lake",            lat: 35.228, lon: 75.619 },
  { id: "deosai",    name: "Deosai Gate",             lat: 35.165, lon: 75.565 }
];

// Undirected road connections (edges) between Skardu locations
// IMPORTANT: All distance_km values are approximate and must be verified on Google Maps.
const ROADS = [
  { from: "kachura",   to: "shangrila", distance_km: 4.2 },  // Approximate value - verify on Google Maps
  { from: "kachura",   to: "desert",    distance_km: 19.5 }, // Approximate value - verify on Google Maps
  { from: "shangrila", to: "airport",   distance_km: 14.5 }, // Approximate value - verify on Google Maps
  { from: "shangrila", to: "desert",    distance_km: 18.2 }, // Approximate value - verify on Google Maps
  { from: "airport",   to: "desert",    distance_km: 12.0 }, // Approximate value - verify on Google Maps
  { from: "airport",   to: "kharpocho", distance_km: 11.4 }, // Approximate value - verify on Google Maps
  { from: "airport",   to: "dhq",       distance_km: 9.2 },  // Approximate value - verify on Google Maps
  { from: "desert",    to: "shigar",    distance_km: 15.8 }, // Approximate value - verify on Google Maps
  { from: "desert",    to: "kharpocho", distance_km: 9.6 },  // Approximate value - verify on Google Maps
  { from: "shigar",    to: "chunda",    distance_km: 11.5 }, // Approximate value - verify on Google Maps
  { from: "shigar",    to: "kharpocho", distance_km: 19.8 }, // Approximate value - verify on Google Maps
  { from: "chunda",    to: "uob",       distance_km: 8.1 },  // Approximate value - verify on Google Maps
  { from: "chunda",    to: "busstand",  distance_km: 9.4 },  // Approximate value - verify on Google Maps
  { from: "kharpocho", to: "bazaar",    distance_km: 2.8 },  // Approximate value - verify on Google Maps
  { from: "kharpocho", to: "dhq",       distance_km: 3.1 },  // Approximate value - verify on Google Maps
  { from: "dhq",       to: "bazaar",    distance_km: 2.4 },  // Approximate value - verify on Google Maps
  { from: "dhq",       to: "dam",       distance_km: 6.7 },  // Approximate value - verify on Google Maps
  { from: "bazaar",    to: "busstand",  distance_km: 3.2 },  // Approximate value - verify on Google Maps
  { from: "bazaar",    to: "buddha",    distance_km: 4.1 },  // Approximate value - verify on Google Maps
  { from: "bazaar",    to: "dam",       distance_km: 5.9 },  // Approximate value - verify on Google Maps
  { from: "busstand",  to: "uob",       distance_km: 4.8 },  // Approximate value - verify on Google Maps
  { from: "busstand",  to: "buddha",    distance_km: 5.6 },  // Approximate value - verify on Google Maps
  { from: "uob",       to: "mantokha",  distance_km: 18.5 }, // Approximate value - verify on Google Maps
  { from: "buddha",    to: "mantokha",  distance_km: 19.5 }, // Approximate value - verify on Google Maps
  { from: "buddha",    to: "dam",       distance_km: 4.3 },  // Approximate value - verify on Google Maps
  { from: "dam",       to: "sadpara",   distance_km: 3.4 },  // Approximate value - verify on Google Maps
  { from: "sadpara",   to: "deosai",    distance_km: 11.8 }, // Approximate value - verify on Google Maps
  { from: "dhq",       to: "deosai",    distance_km: 15.6 }  // Approximate value - verify on Google Maps
];

/**
 * Builds a lookup object mapping each location id to its location object.
 * @param {Array<Object>} locations - Array of location objects.
 * @returns {Object<string, Object>} Map of location id to location details.
 */
function buildLocationMap(locations) {
  const map = {};
  for (let i = 0; i < locations.length; i++) {
    map[locations[i].id] = locations[i];
  }
  return map;
}

/**
 * Builds an undirected adjacency list from locations and roads.
 * @param {Array<Object>} locations - Array of location objects.
 * @param {Array<Object>} roads - Array of road objects ({ from, to, distance_km }).
 * @returns {Object<string, Array<{ to: string, weight: number }>>} Adjacency list.
 */
function buildAdjacencyList(locations, roads) {
  const adj = {};
  for (let i = 0; i < locations.length; i++) {
    adj[locations[i].id] = [];
  }
  for (let i = 0; i < roads.length; i++) {
    const road = roads[i];
    if (adj[road.from] && adj[road.to]) {
      adj[road.from].push({ to: road.to, weight: road.distance_km });
      adj[road.to].push({ to: road.from, weight: road.distance_km });
    }
  }
  return adj;
}
