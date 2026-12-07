"""
Skardu Road Network Graph Data (Python Reference Dataset)

Models Skardu's road network as a weighted undirected graph G = (V, E, w):
  - V (Vertices / Nodes): 16 key locations in Skardu with GPS coordinates.
  - E (Edges): 28 undirected road connections between neighboring locations.
  - w (Weights): Approximate road distances in kilometers (distance_km).

All IDs, names, coordinates, and distances match js/graph-data.js.
"""

# 16 Skardu locations (nodes) with approximate GPS coordinates (lat, lon)
LOCATIONS = [
    {"id": "kachura",   "name": "Kachura Valley",          "lat": 35.448, "lon": 75.432},
    {"id": "shangrila", "name": "Shangrila Resort",        "lat": 35.426, "lon": 75.451},
    {"id": "airport",   "name": "Skardu Airport",          "lat": 35.335, "lon": 75.536},
    {"id": "desert",    "name": "Cold Desert",             "lat": 35.372, "lon": 75.605},
    {"id": "shigar",    "name": "Shigar Town",             "lat": 35.424, "lon": 75.736},
    {"id": "chunda",    "name": "Chunda Valley",           "lat": 35.358, "lon": 75.680},
    {"id": "kharpocho", "name": "Kharpocho Fort",          "lat": 35.303, "lon": 75.636},
    {"id": "dhq",       "name": "DHQ Hospital",            "lat": 35.295, "lon": 75.618},
    {"id": "bazaar",    "name": "Skardu Bazaar",           "lat": 35.298, "lon": 75.633},
    {"id": "busstand",  "name": "Skardu Bus Stand",        "lat": 35.302, "lon": 75.652},
    {"id": "uob",       "name": "University of Baltistan", "lat": 35.318, "lon": 75.694},
    {"id": "mantokha",  "name": "Mantokha Waterfall",      "lat": 35.195, "lon": 75.785},
    {"id": "buddha",    "name": "Buddha Rock",             "lat": 35.266, "lon": 75.643},
    {"id": "dam",       "name": "Satpara Dam",             "lat": 35.252, "lon": 75.624},
    {"id": "sadpara",   "name": "Sadpara Lake",            "lat": 35.228, "lon": 75.619},
    {"id": "deosai",    "name": "Deosai Gate",             "lat": 35.165, "lon": 75.565},
]

# 28 undirected road connections (edges) with approximate road distances in km
ROADS = [
    {"from": "kachura",   "to": "shangrila", "distance_km": 4.2},
    {"from": "kachura",   "to": "desert",    "distance_km": 19.5},
    {"from": "shangrila", to: "airport",   "distance_km": 14.5},
    {"from": "shangrila", to: "desert",    "distance_km": 18.2},
    {"from": "airport",   "to": "desert",    "distance_km": 12.0},
    {"from": "airport",   "to": "kharpocho", "distance_km": 11.4},
    {"from": "airport",   "to": "dhq",       "distance_km": 9.2},
    {"from": "desert",    "to": "shigar",    "distance_km": 15.8},
    {"from": "desert",    "to": "kharpocho", "distance_km": 9.6},
    {"from": "shigar",    "to": "chunda",    "distance_km": 11.5},
    {"from": "shigar",    "to": "kharpocho", "distance_km": 19.8},
    {"from": "chunda",    "to": "uob",       "distance_km": 8.1},
    {"from": "chunda",    "to": "busstand",  "distance_km": 9.4},
    {"from": "kharpocho", to: "bazaar",    "distance_km": 2.8},
    {"from": "kharpocho", to: "dhq",       "distance_km": 3.1},
    {"from": "dhq",       "to": "bazaar",    "distance_km": 2.4},
    {"from": "dhq",       "to": "dam",       "distance_km": 6.7},
    {"from": "bazaar",    "to": "busstand",  "distance_km": 3.2},
    {"from": "bazaar",    "to": "buddha",    "distance_km": 4.1},
    {"from": "bazaar",    "to": "dam",       "distance_km": 5.9},
    {"from": "busstand",  "to": "uob",       "distance_km": 4.8},
    {"from": "busstand",  "to": "buddha",    "distance_km": 5.6},
    {"from": "uob",       "to": "mantokha",  "distance_km": 18.5},
    {"from": "buddha",    "to": "mantokha",  "distance_km": 19.5},
    {"from": "buddha",    "to": "dam",       "distance_km": 4.3},
    {"from": "dam",       "to": "sadpara",   "distance_km": 3.4},
    {"from": "sadpara",   "to": "deosai",    "distance_km": 11.8},
    {"from": "dhq",       "to": "deosai",    "distance_km": 15.6},
]


def build_location_map(locations):
    """Create a dictionary mapping each location ID to its full location record.

    This lets algorithms look up node names and GPS coordinates in O(1) time.
    """
    return {loc["id"]: loc for loc in locations}


def build_adjacency_list(locations, roads):
    """Convert the lists of locations and roads into an undirected adjacency list.

    In graph theory, an adjacency list stores each vertex v along with a list of
    (neighbor, edge_weight) pairs. Because roads can be traveled in both directions,
    each road {from, to, distance_km} is added in both directions.
    """
    adj = {loc["id"]: [] for loc in locations}
    for road in roads:
        u = road["from"]
        v = road["to"]
        w = road["distance_km"]
        adj[u].append((v, w))
        adj[v].append((u, w))
    return adj
