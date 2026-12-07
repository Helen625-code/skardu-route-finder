"""
A* Shortest-Path Algorithm (Written from Scratch using heapq + Haversine)

Guides Dijkstra's search toward the destination using a straight-line
geographic distance estimate (heuristic) so fewer nodes need to be explored.
"""

import heapq
import math

from dijkstra import reconstruct_path

EARTH_RADIUS_KM = 6371.0


def haversine_distance(loc_a, loc_b):
    """Calculate the straight-line distance in km between two GPS points.

    How the math works:
      - The Earth is nearly a sphere of radius R = 6371 km.
      - Given two points (lat1, lon1) and (lat2, lon2) in radians, the Haversine
        formula computes the central angle c between them along a great circle:
          a = sin^2((lat2 - lat1) / 2) + cos(lat1) * cos(lat2) * sin^2((lon2 - lon1) / 2)
          c = 2 * arcsin(sqrt(a))
          distance = R * c
      - Because a real mountain road is always at least as long as the straight-line
        distance between two places, h(n) never overestimates the true cost.
    """
    lat1 = math.radians(loc_a["lat"])
    lon1 = math.radians(loc_a["lon"])
    lat2 = math.radians(loc_b["lat"])
    lon2 = math.radians(loc_b["lon"])

    d_lat = lat2 - lat1
    d_lon = lon2 - lon1

    a = (
        math.sin(d_lat / 2.0) ** 2
        + math.cos(lat1) * math.cos(lat2) * (math.sin(d_lon / 2.0) ** 2)
    )
    c = 2.0 * math.asin(math.sqrt(a))
    return EARTH_RADIUS_KM * c


def astar(location_map, adj, start_id, goal_id):
    """Compute the shortest path from start_id to goal_id using A* search.

    How the math works:
      - For every node n, A* computes a priority score f(n) = g(n) + h(n), where:
          g(n) = exact road distance traveled from start_id to n so far
          h(n) = Haversine straight-line distance from n to goal_id
      - Unlike Dijkstra (which only looks at g(n)), A* prefers nodes that are both
        close to the start AND close to the goal.
      - Because h(n) is admissible (never overestimates) and consistent (satisfies the
        triangle inequality across every road), the first time goal_id is popped from
        the min-heap, we are guaranteed to have found the exact shortest path.

    Returns a dictionary with:
      - path: list of location IDs from start_id to goal_id
      - distance: total shortest road distance in km
      - nodes_explored: count of unique nodes popped and expanded
    """
    # Exact best known distance from start_id to each node: g(n)
    g_score = {node_id: math.inf for node_id in location_map}
    g_score[start_id] = 0.0

    previous = {}
    closed_set = set()

    goal_loc = location_map[goal_id]
    start_h = haversine_distance(location_map[start_id], goal_loc)

    # Min-heap entries are (f_score, g_score, node_id)
    priority_queue = [(start_h, 0.0, start_id)]
    nodes_explored = 0

    while priority_queue:
        _, current_g, u = heapq.heappop(priority_queue)

        # Skip stale entries for nodes that have already been expanded
        if u in closed_set:
            continue

        closed_set.add(u)
        nodes_explored += 1

        # Stop as soon as the goal is reached with an admissible & consistent heuristic
        if u == goal_id:
            break

        for neighbor, weight in adj[u]:
            if neighbor in closed_set:
                continue

            tentative_g = current_g + weight
            if tentative_g < g_score[neighbor]:
                g_score[neighbor] = tentative_g
                previous[neighbor] = u
                f_score = tentative_g + haversine_distance(location_map[neighbor], goal_loc)
                heapq.heappush(priority_queue, (f_score, tentative_g, neighbor))

    path = reconstruct_path(previous, start_id, goal_id, g_score[goal_id])
    return {
        "path": path,
        "distance": g_score[goal_id],
        "nodes_explored": nodes_explored,
    }
