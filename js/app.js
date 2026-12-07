/**
 * Skardu Route Finder UI Controller
 *
 * Connects the HTML controls, SVG graph visualization, result card,
 * and algorithm comparison table to graph-data.js and algorithms.js.
 */

// Hand-tuned SVG canvas positions (within 960x560 viewBox) and short labels
// so central Skardu locations remain readable without overlapping.
const SVG_NODE_LAYOUT = {
  kachura:   { short: "Kachura",       x: 90,  y: 95 },
  shangrila: { short: "Shangrila",     x: 120, y: 205 },
  airport:   { short: "Airport",       x: 245, y: 270 },
  desert:    { short: "Cold Desert",   x: 350, y: 120 },
  shigar:    { short: "Shigar Town",   x: 525, y: 70 },
  chunda:    { short: "Chunda",        x: 690, y: 110 },
  kharpocho: { short: "Kharpocho",     x: 465, y: 215 },
  dhq:       { short: "DHQ Hospital",  x: 375, y: 315 },
  bazaar:    { short: "Skardu Bazaar", x: 545, y: 295 },
  busstand:  { short: "Bus Stand",     x: 675, y: 250 },
  uob:       { short: "UoB Skardu",    x: 830, y: 195 },
  mantokha:  { short: "Mantokha",      x: 855, y: 355 },
  buddha:    { short: "Buddha Rock",   x: 660, y: 390 },
  dam:       { short: "Satpara Dam",   x: 495, y: 415 },
  sadpara:   { short: "Sadpara Lake",  x: 425, y: 495 },
  deosai:    { short: "Deosai Gate",   x: 245, y: 485 }
};

const SVG_NS = "http://www.w3.org/2000/svg";

// Application state
let selectedAlgorithm = "both";
let zoomLevel = 1;
let panX = 0;
let panY = 0;
let isDragging = false;
let dragStartX = 0;
let dragStartY = 0;

// Graph structures built once from LOCATIONS and ROADS
const LOCATION_MAP = buildLocationMap(LOCATIONS);
const ADJACENCY_LIST = buildAdjacencyList(LOCATIONS, ROADS);

/**
 * Returns the SVG coordinates and short display label for a location.
 * Falls back to a geographic projection if a new location is added without layout entry.
 * @param {Object} loc - Location object ({ id, name, lat, lon }).
 * @returns {{ short: string, x: number, y: number }}
 */
function getNodeVisual(loc) {
  if (SVG_NODE_LAYOUT[loc.id]) {
    return SVG_NODE_LAYOUT[loc.id];
  }
  const x = 80 + ((loc.lon - 75.4) / 0.45) * 800;
  const y = 500 - ((loc.lat - 35.15) / 0.35) * 440;
  return {
    short: loc.name,
    x: Math.max(60, Math.min(900, Math.round(x))),
    y: Math.max(50, Math.min(510, Math.round(y)))
  };
}

/**
 * Creates an SVG element with the provided attributes.
 * @param {string} tag - SVG tag name.
 * @param {Object<string, string|number>} attrs - Attribute key/value pairs.
 * @returns {SVGElement}
 */
function createSvgElement(tag, attrs) {
  const el = document.createElementNS(SVG_NS, tag);
  const keys = Object.keys(attrs);
  for (let i = 0; i < keys.length; i++) {
    el.setAttribute(keys[i], String(attrs[keys[i]]));
  }
  return el;
}

/**
 * Populates the From and To dropdown selects using LOCATIONS from graph-data.js.
 * Preserves default selections (University of Baltistan -> Sadpara Lake).
 */
function populateDropdowns() {
  const fromSelect = document.getElementById("from-select");
  const toSelect = document.getElementById("to-select");
  fromSelect.innerHTML = "";
  toSelect.innerHTML = "";

  for (let i = 0; i < LOCATIONS.length; i++) {
    const loc = LOCATIONS[i];

    const fromOption = document.createElement("option");
    fromOption.value = loc.id;
    fromOption.textContent = loc.name;
    if (loc.id === "uob") fromOption.selected = true;
    fromSelect.appendChild(fromOption);

    const toOption = document.createElement("option");
    toOption.value = loc.id;
    toOption.textContent = loc.name;
    if (loc.id === "sadpara") toOption.selected = true;
    toSelect.appendChild(toOption);
  }
}

/**
 * Checks whether an undirected road (from, to) lies along the computed shortest path.
 * @param {string} u - First endpoint id.
 * @param {string} v - Second endpoint id.
 * @param {Array<string>} path - Ordered node ids of the shortest path.
 * @returns {boolean}
 */
function isEdgeOnPath(u, v, path) {
  for (let i = 0; i < path.length - 1; i++) {
    if ((path[i] === u && path[i + 1] === v) || (path[i] === v && path[i + 1] === u)) {
      return true;
    }
  }
  return false;
}

/**
 * Renders all roads, edge weight badges, and location nodes inside the SVG graph.
 * Highlights the shortest path in orange (#E76F51) with a draw animation.
 * @param {Array<string>} path - Ordered node ids of the shortest path.
 * @param {string|null} startId - Selected origin id.
 * @param {string|null} goalId - Selected destination id.
 */
function renderGraph(path, startId, goalId) {
  const edgesLayer = document.getElementById("edges-layer");
  const nodesLayer = document.getElementById("nodes-layer");
  edgesLayer.innerHTML = "";
  nodesLayer.innerHTML = "";

  const pathSet = new Set(path);

  // Draw all road edges and distance labels
  for (let i = 0; i < ROADS.length; i++) {
    const road = ROADS[i];
    const p1 = getNodeVisual(LOCATION_MAP[road.from]);
    const p2 = getNodeVisual(LOCATION_MAP[road.to]);
    const active = path.length > 0 && isEdgeOnPath(road.from, road.to, path);

    const lineAttrs = {
      x1: p1.x,
      y1: p1.y,
      x2: p2.x,
      y2: p2.y,
      stroke: active ? "#E76F51" : "#C2C7D0",
      "stroke-width": active ? "5.5" : "2.2",
      "stroke-linecap": "round"
    };
    if (active) {
      lineAttrs["class"] = "animate-path-draw";
    }
    edgesLayer.appendChild(createSvgElement("line", lineAttrs));

    const mx = (p1.x + p2.x) / 2;
    const my = (p1.y + p2.y) / 2;

    edgesLayer.appendChild(createSvgElement("rect", {
      x: mx - 18,
      y: my - 9,
      width: 36,
      height: 18,
      rx: 5,
      fill: active ? "#FFEDE9" : "#FFFFFF",
      stroke: active ? "#E76F51" : "#DEE3EC",
      "stroke-width": 1
    }));

    const weightText = createSvgElement("text", {
      x: mx,
      y: my + 3.5,
      "text-anchor": "middle",
      "font-family": "JetBrains Mono, monospace",
      "font-size": "10.5",
      "font-weight": active ? "600" : "500",
      fill: active ? "#83260E" : "#42474F"
    });
    weightText.textContent = road.distance_km.toFixed(1);
    edgesLayer.appendChild(weightText);
  }

  // Draw all location nodes and name labels
  for (let i = 0; i < LOCATIONS.length; i++) {
    const loc = LOCATIONS[i];
    const pos = getNodeVisual(loc);
    const isStart = loc.id === startId;
    const isGoal = loc.id === goalId;
    const onPath = pathSet.has(loc.id);

    let fill = "#1F4E79";
    let stroke = "#DEE3EC";
    if (isStart) {
      fill = "#2A9D8F";
      stroke = "#2A9D8F";
    } else if (isGoal || onPath) {
      fill = "#E76F51";
      stroke = "#E76F51";
    }

    if (isStart || isGoal || onPath) {
      nodesLayer.appendChild(createSvgElement("circle", {
        cx: pos.x,
        cy: pos.y,
        r: isStart || isGoal ? 18 : 14,
        fill: isStart ? "#2A9D8F" : "#E76F51",
        "fill-opacity": "0.22"
      }));
    }

    nodesLayer.appendChild(createSvgElement("circle", {
      cx: pos.x,
      cy: pos.y,
      r: isStart || isGoal ? 11 : 8.5,
      fill: fill,
      stroke: "#FFFFFF",
      "stroke-width": 2.5
    }));

    const labelW = pos.short.length * 6.8 + 14;
    const labelY = pos.y > 460 ? pos.y - 32 : pos.y + 15;

    nodesLayer.appendChild(createSvgElement("rect", {
      x: pos.x - labelW / 2,
      y: labelY,
      width: labelW,
      height: 21,
      rx: 6,
      fill: "#FFFFFF",
      stroke: stroke,
      "stroke-width": 1
    }));

    const labelText = createSvgElement("text", {
      x: pos.x,
      y: labelY + 14.5,
      "text-anchor": "middle",
      "font-family": "Inter, sans-serif",
      "font-size": "11.5",
      "font-weight": isStart || isGoal || onPath ? "600" : "500",
      fill: "#191C1E"
    });
    labelText.textContent = pos.short;
    nodesLayer.appendChild(labelText);
  }
}

/**
 * Applies the current pan and zoom transform to the SVG graph group.
 */
function applyTransform() {
  const group = document.getElementById("pan-zoom-group");
  group.setAttribute("transform", `translate(${panX}, ${panY}) scale(${zoomLevel})`);
}

/**
 * Renders the empty state in the result card, clears the comparison table,
 * hides any error banner, and draws the unhighlighted graph.
 */
function showEmptyState() {
  document.getElementById("error-banner").classList.add("hidden");
  document.getElementById("result-active").classList.add("hidden");
  document.getElementById("result-empty").classList.remove("hidden");
  document.getElementById("comparison-tbody").innerHTML = `
    <tr>
      <td colspan="4" class="px-gutter-md md:px-gutter-lg py-4 text-center font-body text-body-md text-light-on-surface-variant">
        Select origin and destination locations and click Find Route to compare algorithm metrics.
      </td>
    </tr>
  `;
  renderGraph([], null, null);
}

/**
 * Displays the validation error state when origin and destination are identical.
 * @param {string} sameId - The duplicated location id.
 */
function showErrorState(sameId) {
  document.getElementById("error-banner").classList.remove("hidden");
  document.getElementById("result-active").classList.add("hidden");
  document.getElementById("result-empty").classList.remove("hidden");
  document.getElementById("comparison-tbody").innerHTML = `
    <tr>
      <td colspan="4" class="px-gutter-md md:px-gutter-lg py-4 text-center font-body text-body-md text-tertiary-30">
        Please select two different locations to run Dijkstra and A*.
      </td>
    </tr>
  `;
  renderGraph([], sameId, null);
}

/**
 * Toggles the loading spinner and disabled state on the Find Route button.
 * @param {boolean} isLoading - True to show loading state, false to restore idle state.
 */
function setLoadingState(isLoading) {
  const icon = document.getElementById("btn-icon");
  const spinner = document.getElementById("btn-spinner");
  const label = document.getElementById("btn-label");
  const btn = document.getElementById("find-route-btn");

  if (isLoading) {
    icon.classList.add("hidden");
    spinner.classList.remove("hidden");
    label.textContent = "Calculating...";
    btn.disabled = true;
  } else {
    spinner.classList.add("hidden");
    icon.classList.remove("hidden");
    label.textContent = "Find Route";
    btn.disabled = false;
  }
}

/**
 * Populates the Optimal Route result card with step badges, distance, and stops.
 * @param {{ path: Array<string>, distance: number }} result - Shortest-path result.
 */
function renderResultCard(result) {
  const stepsEl = document.getElementById("route-steps");
  stepsEl.innerHTML = "";

  for (let i = 0; i < result.path.length; i++) {
    const nodeId = result.path[i];
    const isStart = i === 0;
    const isEnd = i === result.path.length - 1;

    const chip = document.createElement("span");
    chip.className = isStart
      ? "inline-flex items-center px-gutter-sm py-1 rounded-sm bg-secondary-95 text-secondary-30 font-label text-label-md"
      : isEnd
      ? "inline-flex items-center px-gutter-sm py-1 rounded-sm bg-tertiary-95 text-tertiary-30 font-label text-label-md"
      : "inline-flex items-center px-gutter-sm py-1 rounded-sm bg-primary-95 text-light-on-primary-container font-label text-label-md";
    chip.textContent = LOCATION_MAP[nodeId].name;
    stepsEl.appendChild(chip);

    if (i < result.path.length - 1) {
      const arrow = document.createElement("span");
      arrow.className = "text-tertiary-30 font-label text-label-lg";
      arrow.setAttribute("aria-hidden", "true");
      arrow.textContent = "→";
      stepsEl.appendChild(arrow);
    }
  }

  document.getElementById("total-distance").textContent = result.distance.toFixed(1);
  document.getElementById("total-stops").textContent = Math.max(0, result.path.length - 1);
}

/**
 * Renders the algorithm comparison table rows using actual measured metrics.
 * @param {Array<{ name: string, result: Object, isWinner: boolean }>} rows - Rows to display.
 */
function renderComparisonTable(rows) {
  const tbody = document.getElementById("comparison-tbody");
  tbody.innerHTML = rows.map(function (row) {
    const rowClass = row.isWinner
      ? "bg-success-bg/40 transition-colors duration-state-change"
      : "hover:bg-light-surface-variant/50 transition-colors duration-state-change";
    const badgeHtml = row.isWinner
      ? '<span data-design-text-token="label-md" class="inline-flex items-center px-gutter-sm py-0.5 rounded-full bg-success-bg text-success-text font-label text-label-md">Fewest Nodes</span>'
      : "";
    const nodesColorClass = row.isWinner ? "text-success-text" : "text-light-on-surface";

    return `
      <tr class="${rowClass}">
        <td class="px-gutter-md md:px-gutter-lg py-3 font-label text-label-lg text-light-on-surface">
          <div class="flex flex-wrap items-center gap-gutter-xs">
            <span data-design-text-token="label-lg">${row.name}</span>
            ${badgeHtml}
          </div>
        </td>
        <td class="px-gutter-md md:px-gutter-lg py-3 font-mono text-mono-md tabular-nums text-right text-light-on-surface">
          <span data-design-text-token="mono-md">${row.result.distance.toFixed(1)}</span>
        </td>
        <td class="px-gutter-md md:px-gutter-lg py-3 font-mono text-mono-md tabular-nums text-right ${nodesColorClass}">
          <span data-design-text-token="mono-md">${row.result.nodesExplored}</span>
        </td>
        <td class="px-gutter-md md:px-gutter-lg py-3 font-mono text-mono-md tabular-nums text-right text-light-on-surface">
          <span data-design-text-token="mono-md">${row.result.timeMs.toFixed(3)}</span>
        </td>
      </tr>
    `;
  }).join("");
}

/**
 * Runs the selected pathfinding algorithm(s) for the current From/To selection
 * and updates the SVG graph, result card, and comparison table.
 */
function calculateAndRenderRoute() {
  const fromId = document.getElementById("from-select").value;
  const toId = document.getElementById("to-select").value;

  if (fromId === toId) {
    showErrorState(fromId);
    return;
  }

  document.getElementById("error-banner").classList.add("hidden");
  document.getElementById("result-empty").classList.add("hidden");
  document.getElementById("result-active").classList.remove("hidden");

  let activeResult;
  const tableRows = [];

  if (selectedAlgorithm === "dijkstra") {
    const dijkstraResult = runDijkstra(LOCATION_MAP, ADJACENCY_LIST, fromId, toId);
    activeResult = dijkstraResult;
    tableRows.push({ name: "Dijkstra", result: dijkstraResult, isWinner: false });
  } else if (selectedAlgorithm === "astar") {
    const astarResult = runAStar(LOCATION_MAP, ADJACENCY_LIST, fromId, toId);
    activeResult = astarResult;
    tableRows.push({ name: "A*", result: astarResult, isWinner: false });
  } else {
    const dijkstraResult = runDijkstra(LOCATION_MAP, ADJACENCY_LIST, fromId, toId);
    const astarResult = runAStar(LOCATION_MAP, ADJACENCY_LIST, fromId, toId);
    activeResult = astarResult;

    const astarWins = astarResult.nodesExplored <= dijkstraResult.nodesExplored;
    tableRows.push({ name: "Dijkstra", result: dijkstraResult, isWinner: !astarWins });
    tableRows.push({ name: "A*", result: astarResult, isWinner: astarWins });
  }

  renderGraph(activeResult.path, fromId, toId);
  renderResultCard(activeResult);
  renderComparisonTable(tableRows);
}

/**
 * Attaches click handlers to the algorithm segmented control buttons.
 */
function setupAlgorithmSelector() {
  const buttons = document.querySelectorAll(".algo-seg");
  buttons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      selectedAlgorithm = this.getAttribute("data-algo");
      buttons.forEach(function (other) {
        other.classList.remove("bg-light-surface-container-lowest", "text-deep-navy", "shadow-sm");
        other.classList.add("text-light-on-surface-variant");
      });
      this.classList.add("bg-light-surface-container-lowest", "text-deep-navy", "shadow-sm");
      this.classList.remove("text-light-on-surface-variant");
      calculateAndRenderRoute();
    });
  });
}

/**
 * Attaches zoom button and mouse-drag pan handlers for the SVG viewport.
 */
function setupZoomAndPan() {
  document.getElementById("zoom-in-btn").addEventListener("click", function () {
    zoomLevel = Math.min(2.2, +(zoomLevel + 0.2).toFixed(2));
    applyTransform();
  });

  document.getElementById("zoom-out-btn").addEventListener("click", function () {
    zoomLevel = Math.max(0.7, +(zoomLevel - 0.2).toFixed(2));
    applyTransform();
  });

  document.getElementById("zoom-reset-btn").addEventListener("click", function () {
    zoomLevel = 1;
    panX = 0;
    panY = 0;
    applyTransform();
  });

  const viewport = document.getElementById("graph-viewport");
  viewport.addEventListener("mousedown", function (e) {
    isDragging = true;
    dragStartX = e.clientX - panX;
    dragStartY = e.clientY - panY;
  });

  window.addEventListener("mousemove", function (e) {
    if (!isDragging) return;
    panX = e.clientX - dragStartX;
    panY = e.clientY - dragStartY;
    applyTransform();
  });

  window.addEventListener("mouseup", function () {
    isDragging = false;
  });
}

/**
 * Attaches the mobile hamburger menu toggle handler.
 */
function setupMobileMenu() {
  const menuBtn = document.getElementById("mobile-menu-btn");
  if (!menuBtn) return;

  menuBtn.addEventListener("click", function () {
    const menu = document.getElementById("mobile-menu");
    const icon = document.getElementById("mobile-menu-icon");
    const isHidden = menu.classList.contains("hidden");
    menu.classList.toggle("hidden");
    menu.classList.toggle("flex");
    this.setAttribute("aria-expanded", String(isHidden));
    icon.textContent = isHidden ? "close" : "menu";
  });
}

/**
 * Initializes dropdowns, event listeners, and the initial route calculation on page load.
 */
function initApp() {
  populateDropdowns();
  setupMobileMenu();
  setupAlgorithmSelector();
  setupZoomAndPan();

  // Swap From and To locations
  document.getElementById("swap-btn").addEventListener("click", function () {
    const fromEl = document.getElementById("from-select");
    const toEl = document.getElementById("to-select");
    const temp = fromEl.value;
    fromEl.value = toEl.value;
    toEl.value = temp;
    calculateAndRenderRoute();
  });

  // Clear button shows the Empty State
  document.getElementById("reset-btn").addEventListener("click", showEmptyState);

  // Find Route button shows brief loading state before rendering valid route
  document.getElementById("route-form").addEventListener("submit", function (e) {
    e.preventDefault();
    const fromId = document.getElementById("from-select").value;
    const toId = document.getElementById("to-select").value;

    if (fromId === toId) {
      showErrorState(fromId);
      return;
    }

    setLoadingState(true);
    setTimeout(function () {
      setLoadingState(false);
      calculateAndRenderRoute();
    }, 280);
  });

  // Initial route display on load
  calculateAndRenderRoute();
}

document.addEventListener("DOMContentLoaded", initApp);