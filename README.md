<div align="center">

# 🏔️ Skardu Route Finder

**Shortest-path finder across Skardu comparing Dijkstra's algorithm and A\* search**

*Discrete Structures Term Project · University of Baltistan, Skardu*

[![Python 3](https://img.shields.io/badge/Python-3.10%2B-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla%20ES6-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![License: MIT](https://img.shields.io/badge/License-MIT-2A9D8F?style=for-the-badge)](LICENSE)
[![Graph Theory](https://img.shields.io/badge/Topic-Graph%20Theory-1F4E79?style=for-the-badge)](#-the-math)
[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-Live%20Demo-E76F51?style=for-the-badge&logo=github)](https://helen625-code.github.io/skardu-route-finder/)

<br />

<a href="https://helen625-code.github.io/skardu-route-finder/">
  <img src="https://img.shields.io/badge/🚀_Live_Demo-Open_Skardu_Route_Finder-E76F51?style=for-the-badge" alt="Live Demo" />
</a>

</div>

---

## 📑 Table of Contents

- [🧭 About the Project](#-about-the-project)
- [✨ Features](#-features)
- [🌐 Live Demo](#-live-demo)
- [📸 Screenshots](#-screenshots)
- [📐 The Math](#-the-math)
- [📊 Results](#-results)
- [▶️ How to Run](#️-how-to-run)
- [🗂️ Project Structure](#️-project-structure)
- [⚠️ Data Note](#️-data-note)
- [👥 Team](#-team)
- [📝 Declaration](#-declaration)
- [🙏 Acknowledgements & References](#-acknowledgements--references)
- [📄 License](#-license)

---

## 🧭 About the Project

**Skardu Route Finder** models 16 key landmarks across Skardu and 28 connecting roads as a weighted undirected graph $G = (V, E, w)$ to find the shortest driving route between any two locations.

The project has two matching parts:
1. **Python Reference Implementation (`src/`):** Implements Dijkstra's algorithm and A\* search from scratch using `heapq`, verifies correctness on all 240 location pairs against `networkx.shortest_path_length`, measures execution times over 1,000 runs, and generates `results/comparison.csv` and `results/path_plot.png`.
2. **Interactive Web Application (`index.html`, `about.html`, `js/`):** Runs the exact same Dijkstra (min-heap priority queue) and A\* (Haversine heuristic) logic directly in **vanilla JavaScript** in the browser—no frameworks or build step required—so it runs smoothly on GitHub Pages.

- **Course:** Discrete Structures
- **Instructor:** Dostdar Ali (Visiting Lecturer, Department of Mathematics)
- **Institution:** University of Baltistan, Skardu

---

## ✨ Features

- **16 Skardu Locations & 28 Undirected Roads:** Covers key landmarks from Kachura Valley and Shangrila Resort to Skardu Bazaar, University of Baltistan, Sadpara Lake, Deosai Gate, and Mantokha Waterfall.
- **Algorithms Written from Scratch:** Both Python (`heapq`) and JavaScript (`MinHeap` class) implementations of Dijkstra and A\* without external pathfinding libraries.
- **Interactive SVG Graph Visualization:** Highlights the shortest path in animated orange (`#E76F51`) with pan, zoom, swap, clear (empty state), loading spinner, and same-location validation error handling.
- **Side-by-Side Comparison:** Compares route distance, nodes explored, and runtime across Dijkstra, A\*, and NetworkX (in Python).
- **Automated Verification:** Python test script (`src/compare.py`) checks heuristic admissibility on every road and asserts exact distance agreement across all 240 ordered location pairs.

---

## 🌐 Live Demo

Open the hosted web app on GitHub Pages:

👉 **[https://helen625-code.github.io/skardu-route-finder/](https://helen625-code.github.io/skardu-route-finder/)**

*(Enable **Settings → Pages → Branch: `main` / `/ (root)` → Save** to publish.)*

---

## 📸 Screenshots

### Python Matplotlib Graph Plot (`results/path_plot.svg`)
![NetworkX and Matplotlib visualization highlighting University of Baltistan to Sadpara Lake](results/path_plot.svg)

### Website Screenshots (Local `docs/` — Upload PNGs via GitHub Web UI)
> **Note:** Real screenshots were captured locally in `docs/` (`home-route-result.png`, `comparison-table.png`, `about-page.png`), but could not be pushed via the text-only GitHub MCP tool. Upload `docs/` on GitHub.com and replace these placeholders with `![...](docs/...)`:

| View | Local File | Description |
| :--- | :--- | :--- |
| **Route Finder & SVG Graph** | `docs/home-route-result.png` | Hero banner, From/To selector, Optimal Route card (`17.3 km`, `4 stops`), and interactive SVG graph with orange shortest path |
| **Algorithm Comparison Table** | `docs/comparison-table.png` | Side-by-side Dijkstra (`9` nodes) vs A\* (`6` nodes, `Fewest Nodes` badge) metrics |
| **About & Method Page** | `docs/about-page.png` | Formal graph model $G=(V,E,w)$, Dijkstra & A\* cards, 5 team member cards, and declaration |

---

## 📐 The Math

### 1. Graph Model $G = (V, E, w)$
- **$V$ (Vertices / Nodes):** $|V| = 16$ locations in Skardu, each with geographic coordinates $(\text{lat}, \text{lon})$.
- **$E$ (Edges):** $|E| = 28$ undirected road segments connecting neighboring landmarks.
- **$w$ (Edge Weights):** Non-negative weights $w(u, v) > 0$ representing approximate road distances in kilometers ($\text{km}$).

### 2. Dijkstra's Algorithm — $O((V + E) \log V)$
Dijkstra's algorithm finds the shortest path from a starting node $s$ to every reachable node when all edge weights are non-negative:
- It maintains the best known road distance $g(n)$ from $s$ to each node $n$ (initially $g(s) = 0$ and $g(n) = \infty$ for all others).
- Using a **min-heap priority queue** ordered by $f(n) = g(n)$, it repeatedly pops the unvisited node $u$ with the smallest $g(u)$ and relaxes its neighbors: if $g(u) + w(u, v) < g(v)$, it updates $g(v)$ and pushes $v$ onto the heap.
- With a binary heap, each vertex is finalized at most once and each edge causes at most one heap push, giving time complexity **$O((V + E) \log V)$**.

### 3. A\* Search & the Haversine Heuristic
A\* improves on Dijkstra by ordering the min-heap with:

$$f(n) = g(n) + h(n)$$

where $g(n)$ is the exact road distance traveled so far from the start, and $h(n)$ is the **Haversine straight-line distance** (great-circle distance on a sphere of radius $R = 6371\text{ km}$) from node $n$ to the destination:

$$h(n) = 2R \arcsin\left(\sqrt{\sin^2\left(\frac{\Delta \text{lat}}{2}\right) + \cos(\text{lat}_1)\cos(\text{lat}_2)\sin^2\left(\frac{\Delta \text{lon}}{2}\right)}\right)$$

- **Admissible:** A real mountain road between two places is never shorter than the straight-line distance between them. Our verification script confirms $w(u, v) \ge \text{haversine}(u, v)$ on all 28 roads, so $h(n)$ **never overestimates** the true remaining road distance.
- **Consistent:** Because straight-line distance obeys the triangle inequality, $h(u) \le w(u, v) + h(v)$ for every road $(u, v)$. This guarantees that A\* finds the **exact same shortest path** as Dijkstra the first time it pops the goal, while exploring fewer nodes in the wrong direction.

---

## 📊 Results

All values below come directly from running `python src/compare.py` (`results/comparison.csv`):

- **Heuristic Admissibility Check:** Passed on all **28 / 28** roads (`distance_km >= haversine`).
- **All-Pairs Correctness Check:** **240 / 240** ordered pairs tested (`16 × 15`); Dijkstra, A\*, and `networkx.shortest_path_length` matched within `1e-09` km on every pair.
- **All-Pairs Average Nodes Explored:**
  - **Dijkstra:** `9.00` nodes
  - **A\*:** `4.80` nodes (**46.71% fewer nodes explored**)

### Sample Route Benchmarks (Average of 1,000 Runs Each)

| Route | Algorithm | Distance (km) | Nodes Explored | Avg Time (ms) | Shortest Path |
| :--- | :--- | :---: | :---: | :---: | :--- |
| University of Baltistan → Sadpara Lake | Dijkstra | 17.3 | 9 | 0.00818 | UoB → Skardu Bus Stand → Skardu Bazaar → Satpara Dam → Sadpara Lake |
| University of Baltistan → Sadpara Lake | **A\*** | **17.3** | **6** | 0.02082 | UoB → Skardu Bus Stand → Skardu Bazaar → Satpara Dam → Sadpara Lake |
| University of Baltistan → Sadpara Lake | NetworkX | 17.3 | - | 0.01744 | UoB → Skardu Bus Stand → Skardu Bazaar → Satpara Dam → Sadpara Lake |
| Skardu Airport → Shigar Town | Dijkstra | 27.8 | 15 | 0.01436 | Skardu Airport → Cold Desert → Shigar Town |
| Skardu Airport → Shigar Town | **A\*** | **27.8** | **5** | 0.01930 | Skardu Airport → Cold Desert → Shigar Town |
| Skardu Airport → Shigar Town | NetworkX | 27.8 | - | 0.02196 | Skardu Airport → Cold Desert → Shigar Town |
| Kachura Valley → Mantokha Waterfall | Dijkstra | 53.9 | 16 | 0.01163 | Kachura → Shangrila → Airport → DHQ Hospital → Skardu Bazaar → Buddha Rock → Mantokha |
| Kachura Valley → Mantokha Waterfall | **A\*** | **53.9** | **12** | 0.03458 | Kachura → Shangrila → Airport → DHQ Hospital → Skardu Bazaar → Buddha Rock → Mantokha |
| Kachura Valley → Mantokha Waterfall | NetworkX | 53.9 | - | 0.02119 | Kachura → Shangrila → Airport → DHQ Hospital → Skardu Bazaar → Buddha Rock → Mantokha |

> **Why is A\* slightly slower in raw milliseconds on 16 nodes despite exploring fewer nodes?**  
> On a very small 16-node graph, computing trigonometric Haversine calls in Python (`math.sin`, `math.cos`, `math.asin`) adds a tiny constant per-edge overhead compared to plain addition in Dijkstra. On larger road networks (hundreds or thousands of intersections), cutting node explorations by ~47%+ makes A\* faster in both node count and wall-clock time.

---

## ▶️ How to Run

### 1. Run the Python Verification & Benchmark Suite
```bash
# Install dependencies (NetworkX and Matplotlib)
pip install -r requirements.txt

# Run admissibility check, all-pairs validation, 1000x benchmarks, and plot generation
python src/compare.py
```
Outputs are written to `results/comparison.csv` and `results/path_plot.png`.

### 2. Run the Website Locally
No build step or server framework is needed. Either:
- Double-click `index.html` to open it directly in any modern browser, **or**
- Serve it with Python's built-in HTTP server:
  ```bash
  python -m http.server 8000
  ```
  Then open `http://localhost:8000` in your browser.

---

## 🗂️ Project Structure

```text
skardu-route-finder/
├── index.html              # Route Finder UI (Tailwind CSS + interactive SVG graph)
├── about.html              # About & Method page (model, algorithms, team, declaration)
├── requirements.txt        # Python dependencies (networkx, matplotlib)
├── LICENSE                 # MIT License
├── .gitignore              # Python & OS ignores
├── README.md               # Project documentation
├── js/
│   ├── graph-data.js       # 16 Skardu locations & 28 approximate road weights
│   ├── algorithms.js       # MinHeap, Haversine, Dijkstra, and A* in vanilla JS
│   └── app.js              # UI controller, SVG renderer, states & comparison table
├── src/
│   ├── graph_data.py       # Python reference dataset matching js/graph-data.js
│   ├── dijkstra.py         # Dijkstra from scratch using heapq
│   ├── astar.py            # A* from scratch using heapq + Haversine heuristic
│   └── compare.py          # Validation, 1000-run benchmarks, CSV & Matplotlib plot
├── results/
│   ├── comparison.csv      # Benchmark metrics and all-pairs summary
│   ├── path_plot.png       # High-resolution NetworkX/Matplotlib shortest-path plot (local)
│   └── path_plot.svg       # Vector NetworkX/Matplotlib shortest-path plot
├── docs/
│   ├── home-route-result.png
│   ├── comparison-table.png
│   └── about-page.png
└── report/
    ├── .gitkeep
    └── README.txt          # Placeholder note for the final PDF project report
```

---

## ⚠️ Data Note

> **Limitation:** The road distances (`distance_km`) and coordinates (`lat`, `lon`) in `js/graph-data.js` and `src/graph_data.py` are **approximate estimates** created for modeling and algorithm comparison, and **have not yet been verified against Google Maps**. They should be treated as placeholder road weights until verified against official road measurements.

---

## 👥 Team

| Name | Roll No | Role |
| :--- | :--- | :--- |
| **EMAN ZEHRA HELEN** (Group Leader) | `S25BSAI009` | Graph modeling, project coordination & core algorithm integration |
| **MASOOMA IBRAHIM** | `S25BSAI038` | Dijkstra implementation & all-pairs verification |
| **MASOOMA BATOOL** | `S25BSAI042` | A\* search & Haversine heuristic analysis |
| **HUMERA BATOOL** | `S25BSAI057` | Frontend UI, SVG graph rendering & interactivity |
| **UROOJ FATIMA** | `S25BSAI12` | Benchmarking, visualization, documentation & testing |

---

## 📝 Declaration

AI tools (Antigravity, Claude) were used for learning and code assistance, and all team members can explain the code.

---

## 🙏 Acknowledgements & References

- **Course & Instructor:** *Discrete Structures* — **Dostdar Ali**, Visiting Lecturer, Department of Mathematics, University of Baltistan, Skardu.
- **[NetworkX](https://networkx.org/):** Used in `src/compare.py` as the reference shortest-path baseline and graph layout backend.
- **[Matplotlib](https://matplotlib.org/):** Used to generate the high-resolution shortest-path network figure (`results/path_plot.png`).
- **Google Maps (Approximate Reference):** Used conceptually for Skardu landmark relationships (actual road distances remain approximate and unverified; see [Data Note](#️-data-note)).

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.  
Copyright © 2026 Skardu Route Finder Team.