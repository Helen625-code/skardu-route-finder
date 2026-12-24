"""
Skardu Route Finder — Algorithm Verification, Benchmarking & Visualization

Runs all validation checks and benchmarks:
  1. Verifies heuristic admissibility on every road (distance_km >= haversine).
  2. Cross-checks Dijkstra, A*, and NetworkX across all pairs of locations.
  3. Computes average nodes explored over all pairs.
  4. Benchmarks 3 sample routes over 1000 iterations each.
  5. Exports results/comparison.csv and results/path_plot.png.
"""

import csv
import time
from pathlib import Path

import matplotlib.pyplot as plt
import networkx as nx

from astar import astar, haversine_distance
from dijkstra import dijkstra
from graph_data import LOCATIONS, ROADS, build_adjacency_list, build_location_map

# Visual node positions (matching the web UI layout for clean readability)
PLOT_POSITIONS = {
    "kachura":   (90,  465),
    "shangrila": (120, 355),
    "airport":   (245, 290),
    "desert":    (350, 440),
    "shigar":    (525, 490),
    "chunda":    (690, 450),
    "kharpocho": (465, 345),
    "dhq":       (375, 245),
    "bazaar":    (545, 265),
    "busstand":  (675, 310),
    "uob":       (830, 365),
    "mantokha":  (855, 205),
    "buddha":    (660, 170),
    "dam":       (495, 145),
    "sadpara":   (425, 65),
    "deosai":    (245, 75),
}

SAMPLE_ROUTES = [
    ("uob", "sadpara"),
    ("airport", "shigar"),
    ("kachura", "mantokha"),
]

BENCHMARK_RUNS = 1000
TOLERANCE = 1e-9


def build_networkx_graph(locations, roads):
    """Build a weighted undirected NetworkX graph from LOCATIONS and ROADS.

    Each edge stores its road distance under the attribute 'weight' so we can
    call networkx.shortest_path_length(..., weight='weight') as the reference baseline.
    """
    graph = nx.Graph()
    for loc in locations:
        graph.add_node(loc["id"], name=loc["name"], lat=loc["lat"], lon=loc["lon"])
    for road in roads:
        graph.add_edge(road["from"], road["to"], weight=road["distance_km"])
    return graph


def check_heuristic_admissibility(location_map, roads):
    """Verify that every road's distance_km >= straight-line Haversine distance.

    By the triangle inequality, if every single edge weight is at least as large
    as the straight-line distance between its endpoints, then the Haversine heuristic
    h(n) is both admissible and consistent across the entire graph.
    """
    violations = []
    for road in roads:
        u = road["from"]
        v = road["to"]
        road_dist = road["distance_km"]
        straight_dist = haversine_distance(location_map[u], location_map[v])
        if road_dist + TOLERANCE < straight_dist:
            violations.append((u, v, road_dist, straight_dist))

    print("=== 1. Heuristic Admissibility Check ===")
    if not violations:
        print(
            f"PASS: All {len(roads)} roads satisfy distance_km >= haversine "
            "(Haversine heuristic is admissible and consistent)."
        )
    else:
        for u, v, r_dist, h_dist in violations:
            print(f"FAIL: {u} <-> {v}: road={r_dist:.2f} km < haversine={h_dist:.2f} km")
        raise AssertionError("Heuristic admissibility check failed.")


def validate_all_pairs(locations, location_map, adj, nx_graph):
    """Run Dijkstra, A*, and NetworkX on every ordered pair (u, v) where u != v.

    Asserts all three produce the exact same shortest distance within 1e-9 km,
    and returns average nodes explored for Dijkstra and A*.
    """
    pairs_tested = 0
    total_dijkstra_explored = 0
    total_astar_explored = 0

    for src in locations:
        for dst in locations:
            if src["id"] == dst["id"]:
                continue

            pairs_tested += 1
            d_res = dijkstra(location_map, adj, src["id"], dst["id"])
            a_res = astar(location_map, adj, src["id"], dst["id"])
            nx_dist = nx.shortest_path_length(
                nx_graph, source=src["id"], target=dst["id"], weight="weight"
            )

            assert abs(d_res["distance"] - nx_dist) <= TOLERANCE, (
                f"Dijkstra mismatch on {src['id']} -> {dst['id']}: "
                f"{d_res['distance']} vs {nx_dist}"
            )
            assert abs(a_res["distance"] - nx_dist) <= TOLERANCE, (
                f"A* mismatch on {src['id']} -> {dst['id']}: "
                f"{a_res['distance']} vs {nx_dist}"
            )

            total_dijkstra_explored += d_res["nodes_explored"]
            total_astar_explored += a_res["nodes_explored"]

    avg_dijkstra = total_dijkstra_explored / pairs_tested
    avg_astar = total_astar_explored / pairs_tested
    reduction_pct = ((avg_dijkstra - avg_astar) / avg_dijkstra) * 100.0

    print("\n=== 2. All-Pairs Correctness Check (vs NetworkX) ===")
    print(f"Pairs tested: {pairs_tested} | Passed: {pairs_tested}/{pairs_tested} (tolerance {TOLERANCE})")

    print("\n=== 3. Average Nodes Explored (All Pairs) ===")
    print(f"Dijkstra average nodes explored: {avg_dijkstra:.2f}")
    print(f"A* average nodes explored:       {avg_astar:.2f}")
    print(f"Node exploration reduction:      {reduction_pct:.2f}%")

    return pairs_tested, avg_dijkstra, avg_astar


def benchmark_sample_routes(location_map, adj, nx_graph):
    """Time Dijkstra, A*, and NetworkX across 3 sample routes (1000 runs each).

    Returns a list of result dictionaries ready to write to CSV and print.
    """
    print(f"\n=== 4. Sample Route Benchmarks (Average of {BENCHMARK_RUNS} runs) ===")
    rows = []

    for start_id, goal_id in SAMPLE_ROUTES:
        route_label = f"{location_map[start_id]['name']} -> {location_map[goal_id]['name']}"

        # Run once to capture path, distance, and nodes explored
        d_res = dijkstra(location_map, adj, start_id, goal_id)
        a_res = astar(location_map, adj, start_id, goal_id)
        nx_dist = nx.shortest_path_length(
            nx_graph, source=start_id, target=goal_id, weight="weight"
        )

        # Time Dijkstra over BENCHMARK_RUNS iterations
        t0 = time.perf_counter()
        for _ in range(BENCHMARK_RUNS):
            dijkstra(location_map, adj, start_id, goal_id)
        d_avg_ms = ((time.perf_counter() - t0) / BENCHMARK_RUNS) * 1000.0

        # Time A* over BENCHMARK_RUNS iterations
        t0 = time.perf_counter()
        for _ in range(BENCHMARK_RUNS):
            astar(location_map, adj, start_id, goal_id)
        a_avg_ms = ((time.perf_counter() - t0) / BENCHMARK_RUNS) * 1000.0

        # Time NetworkX baseline over BENCHMARK_RUNS iterations
        t0 = time.perf_counter()
        for _ in range(BENCHMARK_RUNS):
            nx.shortest_path_length(nx_graph, source=start_id, target=goal_id, weight="weight")
        nx_avg_ms = ((time.perf_counter() - t0) / BENCHMARK_RUNS) * 1000.0

        path_names = " -> ".join(location_map[nid]["name"] for nid in d_res["path"])
        print(f"\nRoute: {route_label}")
        print(f"  Shortest Path ({d_res['distance']:.1f} km): {path_names}")
        print(
            f"  Dijkstra: dist={d_res['distance']:.1f} km | "
            f"explored={d_res['nodes_explored']} nodes | avg_time={d_avg_ms:.5f} ms"
        )
        print(
            f"  A*:       dist={a_res['distance']:.1f} km | "
            f"explored={a_res['nodes_explored']} nodes | avg_time={a_avg_ms:.5f} ms"
        )
        print(
            f"  NetworkX: dist={nx_dist:.1f} km | avg_time={nx_avg_ms:.5f} ms"
        )

        rows.append({
            "route": route_label,
            "algorithm": "Dijkstra",
            "distance_km": f"{d_res['distance']:.1f}",
            "nodes_explored": d_res["nodes_explored"],
            "avg_time_ms": f"{d_avg_ms:.5f}",
            "path": path_names,
        })
        rows.append({
            "route": route_label,
            "algorithm": "A*",
            "distance_km": f"{a_res['distance']:.1f}",
            "nodes_explored": a_res["nodes_explored"],
            "avg_time_ms": f"{a_avg_ms:.5f}",
            "path": path_names,
        })
        rows.append({
            "route": route_label,
            "algorithm": "NetworkX",
            "distance_km": f"{nx_dist:.1f}",
            "nodes_explored": "-",
            "avg_time_ms": f"{nx_avg_ms:.5f}",
            "path": path_names,
        })

    return rows


def save_csv(rows, avg_dijkstra, avg_astar, output_csv_path):
    """Save sample route benchmark results and all-pairs summary to CSV."""
    output_csv_path.parent.mkdir(parents=True, exist_ok=True)
    fieldnames = ["route", "algorithm", "distance_km", "nodes_explored", "avg_time_ms", "path"]

    with output_csv_path.open("w", newline="", encoding="utf-8") as csv_file:
        writer = csv.DictWriter(csv_file, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(rows)
        writer.writerow({
            "route": "ALL PAIRS AVERAGE (240 pairs)",
            "algorithm": "Dijkstra",
            "distance_km": "-",
            "nodes_explored": f"{avg_dijkstra:.2f}",
            "avg_time_ms": "-",
            "path": "-",
        })
        writer.writerow({
            "route": "ALL PAIRS AVERAGE (240 pairs)",
            "algorithm": "A*",
            "distance_km": "-",
            "nodes_explored": f"{avg_astar:.2f}",
            "avg_time_ms": "-",
            "path": "-",
        })


def save_path_plot(nx_graph, location_map, sample_path, total_distance, output_png_path):
    """Draw the Skardu road network with NetworkX/Matplotlib and highlight one path in orange."""
    output_png_path.parent.mkdir(parents=True, exist_ok=True)

    path_edges = set()
    for i in range(len(sample_path) - 1):
        u, v = sample_path[i], sample_path[i + 1]
        path_edges.add((u, v))
        path_edges.add((v, u))

    path_nodes = set(sample_path)
    start_id = sample_path[0]
    goal_id = sample_path[-1]

    fig, ax = plt.subplots(figsize=(12, 7.2), dpi=300)
    fig.patch.set_facecolor("#F4F7FA")
    ax.set_facecolor("#F4F7FA")

    # Separate normal edges and shortest-path edges
    normal_edges = [(u, v) for (u, v) in nx_graph.edges() if (u, v) not in path_edges]
    active_edges = [(u, v) for (u, v) in nx_graph.edges() if (u, v) in path_edges]

    nx.draw_networkx_edges(
        nx_graph, PLOT_POSITIONS, edgelist=normal_edges,
        width=1.8, edge_color="#B8C2CC", ax=ax
    )
    nx.draw_networkx_edges(
        nx_graph, PLOT_POSITIONS, edgelist=active_edges,
        width=4.5, edge_color="#E76F51", ax=ax
    )

    # Edge distance labels
    edge_labels = {
        (u, v): f"{data['weight']:.1f}"
        for u, v, data in nx_graph.edges(data=True)
    }
    nx.draw_networkx_edge_labels(
        nx_graph, PLOT_POSITIONS, edge_labels=edge_labels,
        font_size=7.5, font_color="#42474F",
        bbox=dict(boxstyle="round,pad=0.18", facecolor="#FFFFFF", edgecolor="#DEE3EC", lw=0.7),
        ax=ax,
    )

    # Color nodes: Start (teal), Destination/Path (orange #E76F51), Other (deep blue)
    node_colors = []
    node_sizes = []
    for node_id in nx_graph.nodes():
        if node_id == start_id:
            node_colors.append("#2A9D8F")
            node_sizes.append(480)
        elif node_id == goal_id:
            node_colors.append("#E76F51")
            node_sizes.append(480)
        elif node_id in path_nodes:
            node_colors.append("#E76F51")
            node_sizes.append(360)
        else:
            node_colors.append("#1F4E79")
            node_sizes.append(320)

    nx.draw_networkx_nodes(
        nx_graph, PLOT_POSITIONS, node_color=node_colors,
        node_size=node_sizes, edgecolors="#FFFFFF", linewidths=2.0, ax=ax
    )

    # Place clean node labels slightly above or below each marker
    for node_id, (x, y) in PLOT_POSITIONS.items():
        y_offset = -22 if y > 90 else 18
        ax.text(
            x, y + y_offset, location_map[node_id]["name"],
            fontsize=8.5, fontweight="bold" if node_id in path_nodes else "normal",
            color="#12304F", ha="center", va="center",
            bbox=dict(boxstyle="round,pad=0.25", facecolor="#FFFFFF", edgecolor="#DEE3EC", lw=0.8),
        )

    ax.set_title(
        f"Skardu Road Network — Shortest Path: "
        f"{location_map[start_id]['name']} to {location_map[goal_id]['name']} "
        f"({total_distance:.1f} km)",
        fontsize=13, fontweight="bold", color="#12304F", pad=14,
    )
    ax.set_xlim(20, 940)
    ax.set_ylim(10, 540)
    ax.axis("off")

    plt.tight_layout()
    plt.savefig(output_png_path, dpi=300, bbox_inches="tight", facecolor=fig.get_facecolor())
    svg_path = output_png_path.with_suffix(".svg")
    previous_fonttype = plt.rcParams.get("svg.fonttype", "path")
    plt.rcParams["svg.fonttype"] = "none"
    plt.savefig(svg_path, format="svg", bbox_inches="tight", facecolor=fig.get_facecolor())
    plt.rcParams["svg.fonttype"] = previous_fonttype
    plt.close(fig)


def main():
    """Run all checks, benchmarks, CSV export, and high-res graph visualization."""
    project_root = Path(__file__).resolve().parent.parent
    results_dir = project_root / "results"

    location_map = build_location_map(LOCATIONS)
    adj = build_adjacency_list(LOCATIONS, ROADS)
    nx_graph = build_networkx_graph(LOCATIONS, ROADS)

    check_heuristic_admissibility(location_map, ROADS)
    _, avg_dijkstra, avg_astar = validate_all_pairs(LOCATIONS, location_map, adj, nx_graph)
    benchmark_rows = benchmark_sample_routes(location_map, adj, nx_graph)

    csv_path = results_dir / "comparison.csv"
    save_csv(benchmark_rows, avg_dijkstra, avg_astar, csv_path)

    # Highlight University of Baltistan -> Sadpara Lake on the exported graph plot
    sample_result = astar(location_map, adj, "uob", "sadpara")
    plot_path = results_dir / "path_plot.png"
    save_path_plot(nx_graph, location_map, sample_result["path"], sample_result["distance"], plot_path)

    print("\n=== 5. Saved Outputs ===")
    print(f"Saved CSV:  {csv_path}")
    print(f"Saved Plot: {plot_path}")


if __name__ == "__main__":
    main()
