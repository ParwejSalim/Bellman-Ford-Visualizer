const canvas = document.getElementById("graphCanvas");
const ctx = canvas.getContext("2d");

canvas.width = 700;
canvas.height = 400;

ctx.font = "14px Arial";
ctx.textAlign = "center";

// ---------------- DATA ----------------
let nodes = [];
let edges = [];

let dist = [];
let steps = [];
let i = 0;
let running = false;

// ---------------- ADD EDGE ----------------
document.getElementById("addEdgeBtn").addEventListener("click", () => {
  const u = parseInt(document.getElementById("u").value);
  const v = parseInt(document.getElementById("v").value);
  const w = parseInt(document.getElementById("w").value);

  if (isNaN(u) || isNaN(v) || isNaN(w)) {
    alert("Invalid input");
    return;
  }

  edges.push({ u, v, w });
  document.getElementById("u").value = "";
  document.getElementById("v").value = "";
  document.getElementById("w").value = "";
  displayEdges();
});

// ---------------- DISPLAY EDGES ----------------
function displayEdges() {
  const list = document.getElementById("edgeList");
  list.innerHTML = "";

  edges.forEach((e) => {
    const div = document.createElement("div");
    div.innerText = `(${e.u} → ${e.v}, w=${e.w})`;
    list.appendChild(div);
  });
}

// ---------------- DRAW NODE ----------------
function drawNode(node) {
  ctx.beginPath();
  ctx.arc(node.x, node.y, 20, 0, Math.PI * 2);
  ctx.fillStyle = "#38bdf8";
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "black";
  ctx.fillText(node.id, node.x, node.y + 5);
}

// ---------------- DRAW GRAPH ----------------
function drawGraph(activeEdge = null) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // edges
  edges.forEach((e) => {
    const from = nodes[e.u];
    const to = nodes[e.v];

    if (!from || !to) return;

    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);

    if (activeEdge && activeEdge.u === e.u && activeEdge.v === e.v) {
      ctx.strokeStyle = "red";
      ctx.lineWidth = 3;
    } else {
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1;
    }

    ctx.stroke();

    ctx.fillStyle = "yellow";
    ctx.fillText(e.w, (from.x + to.x) / 2, (from.y + to.y) / 2);
  });

  // nodes
  nodes.forEach(drawNode);
}

// ---------------- CLICK TO ADD NODE ----------------
canvas.addEventListener("click", (e) => {
  const rect = canvas.getBoundingClientRect();

  nodes.push({
    id: nodes.length,
    x: e.clientX - rect.left,
    y: e.clientY - rect.top,
  });

  drawGraph();
});

// ---------------- BELLMAN FORD ----------------
function bellmanFord(source) {
  let V = nodes.length;

  dist = new Array(V).fill(Infinity);
  dist[source] = 0;

  steps = [];
  steps.push({ dist: [...dist], edge: null });

  for (let i = 0; i < V - 1; i++) {
    for (let e of edges) {
      if (dist[e.u] !== Infinity && dist[e.u] + e.w < dist[e.v]) {
        dist[e.v] = dist[e.u] + e.w;

        steps.push({
          dist: [...dist],
          edge: e,
        });
      }
    }
  }

  let hasNegativeCycle = false;
  for (let e of edges) {
    if (dist[e.u] !== Infinity && dist[e.u] + e.w < dist[e.v]) {
      hasNegativeCycle = true;

      steps.push({
        dist: [...dist],
        edge: e,
        cycle: true, // 🔴 mark cycle step
      });
    }
  }

  if (hasNegativeCycle) {
    alert("⚠ Negative Cycle Detected!");
  }

  return steps;
}

// ---------------- ANIMATION ----------------
function animate() {
  if (running) return;
  running = true;
  i = 0;

  function step() {
    if (i >= steps.length) {
      running = false;
      return;
    }

    drawGraph(steps[i].edge);
    updateDistances(steps[i].dist);

    i++;
    setTimeout(step, 900);
  }

  step();
}

// ---------------- DISTANCE UI ----------------
function updateDistances(dist) {
  document.getElementById("distances").innerHTML = dist
    .map((d, i) => `Node ${i}: ${d === Infinity ? "∞" : d}`)
    .join("<br>");
}

// ---------------- RUN BUTTON ----------------
document.getElementById("runBtn").addEventListener("click", () => {
  if (nodes.length === 0) return alert("Add nodes first!");

  bellmanFord(0);
  animate();
});
