"""
Dijkstra's Shortest-Path Algorithm (Written from Scratch using heapq)

Finds the shortest path between two nodes in a weighted graph with
non-negative edge weights.
"""

import heapq
import math


def reconstruct_path(previous, start_id, goal_id, total_distance):
    """Rebuild the shortest path from start_id to goal_id by walking backwards.

    Each entry previous[node] stores the node we came from on the best known
    route. If goal_id was never reached (distance is infinity), return [].
    """
    if math.isinf(total_distance):
        return []

    path = []
    current = goal_id
    while current is not None:
        path.append(current)
        if current == start_id:
            break
        current = previous.get(current)

    path.reverse()
    return path if path and path[0] == start_id else []


def dijkstra(location_map, adj, start_id, goal_id):
    """Compute the shortest path from start_id to goal_id using Dijkstra's algorithm.

    How the math works:
      - Let g(n) be the shortest known road distance from the start node to node n.
      - We start with g(start) = 0 and g(v) = infinity for every other node v.
      - At each step, the min-heap gives us the unvisited node u with the smallest
        g(u). Because all road distances are >= 0, u's distance is now final.
      - We then relax every neighbor v of u: if g(u) + weight(u, v) < g(v), we found
        a shorter route to v, so we update g(v) and push it into the heap.

    Returns a dictionary with:
      - path: list of location IDs from start_id to goal_id
      - distance: total shortest road distance in km
      - nodes_explored: count of unique nodes popped and finalized
    """
    # Best known distance from start_id to each node
    distances = {node_id: math.inf for node_id in location_map}
    distances[start_id] = 0.0

    # Parent pointers to rebuild the shortest path at the end
    previous = {}

    # Set of nodes whose shortest distance is permanently finalized
    visited = set()

    # Min-heap entries are (distance_so_far, node_id)
    priority_queue = [(0.0, start_id)]
    nodes_explored = 0

    while priority_queue:
        current_dist, u = heapq.heappop(priority_queue)

        # Ignore older, larger entries left in the heap for an already-finalized node
        if u in visited:
            continue

        visited.add(u)
        nodes_explored += 1

        # Stop early as soon as the destination is finalized
        if u == goal_id:
            break

        # Relax all outgoing roads from node u
        for neighbor, weight in adj[u]:
            if neighbor in visited:
                continue

            new_dist = current_dist + weight
            if new_dist < distances[neighbor]:
                distances[neighbor] = new_dist
                previous[neighbor] = u
                heapq.heappush(priority_queue, (new_dist, neighbor))

    path = reconstruct_path(previous, start_id, goal_id, distances[goal_id])
    return {
        "path": path,
        "distance": distances[goal_id],
        "nodes_explored": nodes_explored,
    }
