/**
 * Deadlock, Chain Flow Detection & Resource Allocation Graph Engine
 * Uses Vis.js for interactive topology and Tarjan's DFS for circular chain detection.
 */

let ragNetwork = null;
let ragNodes = null;
let ragEdges = null;

// Banker's Algorithm default state
let bankersState = {
  processes: ['P0', 'P1', 'P2', 'P3', 'P4'],
  resources: ['A', 'B', 'C'],
  allocation: [
    [0, 1, 0],
    [2, 0, 0],
    [3, 0, 2],
    [2, 1, 1],
    [0, 0, 2]
  ],
  max: [
    [7, 5, 3],
    [3, 2, 2],
    [9, 0, 2],
    [2, 2, 2],
    [4, 3, 3]
  ],
  available: [3, 3, 2]
};

function initRAG() {
  const container = document.getElementById('rag-network-container');
  if (!container) return;

  // Initialize with Deadlock Cycle Preset
  loadRAGPreset('deadlock_cycle');
  populateEdgeDropdowns();
  renderBankersTables();
}

function loadRAGPreset(preset) {
  const container = document.getElementById('rag-network-container');
  if (!container) return;

  let nodesArray = [];
  let edgesArray = [];

  if (preset === 'deadlock_cycle') {
    // 2 Processes, 2 Resources in classic circular hold-and-wait
    nodesArray = [
      { id: 'P1', label: 'Process P1', shape: 'circle', color: { background: '#06b6d4', border: '#0891b2' }, font: { color: '#ffffff', face: 'Inter' } },
      { id: 'P2', label: 'Process P2', shape: 'circle', color: { background: '#06b6d4', border: '#0891b2' }, font: { color: '#ffffff', face: 'Inter' } },
      { id: 'R1', label: 'Resource R1\n(1 Unit)', shape: 'box', color: { background: '#6366f1', border: '#4f46e5' }, font: { color: '#ffffff', face: 'Inter' } },
      { id: 'R2', label: 'Resource R2\n(1 Unit)', shape: 'box', color: { background: '#6366f1', border: '#4f46e5' }, font: { color: '#ffffff', face: 'Inter' } }
    ];

    edgesArray = [
      // R1 is allocated to P1
      { id: 'e1', from: 'R1', to: 'P1', arrows: 'to', label: 'Assigned', color: { color: '#10b981' }, font: { color: '#6ee7b7', size: 11 } },
      // P1 requests R2
      { id: 'e2', from: 'P1', to: 'R2', arrows: 'to', label: 'Requests', color: { color: '#f59e0b' }, font: { color: '#fcd34d', size: 11 } },
      // R2 is allocated to P2
      { id: 'e3', from: 'R2', to: 'P2', arrows: 'to', label: 'Assigned', color: { color: '#10b981' }, font: { color: '#6ee7b7', size: 11 } },
      // P2 requests R1 (Creates Deadlock Cycle!)
      { id: 'e4', from: 'P2', to: 'R1', arrows: 'to', label: 'Requests', color: { color: '#f59e0b' }, font: { color: '#fcd34d', size: 11 } }
    ];
  } else if (preset === 'safe_rag') {
    // Acyclic flow
    nodesArray = [
      { id: 'P1', label: 'Process P1', shape: 'circle', color: { background: '#06b6d4', border: '#0891b2' }, font: { color: '#ffffff' } },
      { id: 'P2', label: 'Process P2', shape: 'circle', color: { background: '#06b6d4', border: '#0891b2' }, font: { color: '#ffffff' } },
      { id: 'P3', label: 'Process P3', shape: 'circle', color: { background: '#06b6d4', border: '#0891b2' }, font: { color: '#ffffff' } },
      { id: 'R1', label: 'Resource R1', shape: 'box', color: { background: '#6366f1', border: '#4f46e5' }, font: { color: '#ffffff' } },
      { id: 'R2', label: 'Resource R2', shape: 'box', color: { background: '#6366f1', border: '#4f46e5' }, font: { color: '#ffffff' } }
    ];

    edgesArray = [
      { id: 'e1', from: 'R1', to: 'P1', arrows: 'to', label: 'Assigned', color: { color: '#10b981' } },
      { id: 'e2', from: 'P1', to: 'R2', arrows: 'to', label: 'Requests', color: { color: '#f59e0b' } },
      { id: 'e3', from: 'R2', to: 'P2', arrows: 'to', label: 'Assigned', color: { color: '#10b981' } },
      { id: 'e4', from: 'P3', to: 'R1', arrows: 'to', label: 'Requests', color: { color: '#f59e0b' } }
    ];
  } else if (preset === 'bankers_3p3r') {
    // Focus down on Banker's view
    document.getElementById('bankers-section').scrollIntoView({ behavior: 'smooth' });
    runBankersAlgorithm();
    return;
  }

  ragNodes = new vis.DataSet(nodesArray);
  ragEdges = new vis.DataSet(edgesArray);

  const data = { nodes: ragNodes, edges: ragEdges };
  const options = {
    physics: {
      solver: 'forceAtlas2Based',
      forceAtlas2Based: {
        gravitationalConstant: -50,
        centralGravity: 0.01,
        springLength: 100,
        springConstant: 0.08
      }
    },
    interaction: { hover: true, zoomView: true, dragView: true },
    nodes: {
      borderWidth: 2,
      shadow: true,
      size: 25
    },
    edges: {
      width: 2,
      smooth: { type: 'curvedCW', roundness: 0.2 }
    }
  };

  if (ragNetwork) {
    ragNetwork.destroy();
  }
  ragNetwork = new vis.Network(container, data, options);
  resetDiagnosticBadge();
  populateEdgeDropdowns();
}

function resetRAG() {
  loadRAGPreset('deadlock_cycle');
}

function populateEdgeDropdowns() {
  const fromSelect = document.getElementById('edge-from');
  const toSelect = document.getElementById('edge-to');
  if (!fromSelect || !toSelect || !ragNodes) return;

  fromSelect.innerHTML = '';
  toSelect.innerHTML = '';

  const nodes = ragNodes.get();
  nodes.forEach(n => {
    fromSelect.innerHTML += `<option value="${n.id}">${n.id} (${n.label.split('\n')[0]})</option>`;
    toSelect.innerHTML += `<option value="${n.id}">${n.id} (${n.label.split('\n')[0]})</option>`;
  });
}

function addEdgeFromUI() {
  const from = document.getElementById('edge-from').value;
  const to = document.getElementById('edge-to').value;
  if (!from || !to || from === to) {
    alert('Please select two distinct nodes.');
    return;
  }

  const isAssignment = from.startsWith('R');
  const label = isAssignment ? 'Assigned' : 'Requests';
  const color = isAssignment ? '#10b981' : '#f59e0b';

  ragEdges.add({
    id: `e_${Date.now()}`,
    from: from,
    to: to,
    arrows: 'to',
    label: label,
    color: { color: color }
  });

  resetDiagnosticBadge();
}

function resetDiagnosticBadge() {
  const badge = document.getElementById('deadlock-badge');
  const title = document.getElementById('deadlock-title');
  const desc = document.getElementById('deadlock-desc');
  const chainPath = document.getElementById('deadlock-chain-path');
  const container = document.getElementById('deadlock-status-box');

  if (!badge) return;
  badge.className = 'px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-slate-800 text-slate-400';
  badge.innerText = 'READY';
  title.innerText = 'Awaiting Graph Analysis';
  title.className = 'text-sm font-bold text-slate-200';
  desc.innerText = 'Click "Run Chain Flow Detection" to run Tarjan\'s DFS algorithm to discover circular hold-and-wait dependencies.';
  chainPath.classList.add('hidden');
  container.classList.remove('deadlock-detected-glow', 'border-rose-500/80');
}

/**
 * Tarjan's / DFS Directed Cycle Detection Algorithm
 */
function detectDeadlockCycle() {
  if (!ragNodes || !ragEdges) return;

  const nodes = ragNodes.get();
  const edges = ragEdges.get();

  // Build Adjacency List
  const adj = {};
  nodes.forEach(n => adj[n.id] = []);
  edges.forEach(e => {
    if (adj[e.from]) {
      adj[e.from].push({ to: e.to, edgeId: e.id });
    }
  });

  const visited = {};
  const recStack = {};
  const parentEdge = {};
  let cycleFound = null;

  function dfs(u, path) {
    visited[u] = true;
    recStack[u] = true;
    path.push(u);

    for (let neighbor of (adj[u] || [])) {
      const v = neighbor.to;
      if (!visited[v]) {
        parentEdge[v] = neighbor.edgeId;
        const res = dfs(v, [...path]);
        if (res) return res;
      } else if (recStack[v]) {
        // Cycle detected!
        const cycleStartIndex = path.indexOf(v);
        const cyclePath = path.slice(cycleStartIndex);
        cyclePath.push(v); // close loop
        return cyclePath;
      }
    }

    recStack[u] = false;
    return null;
  }

  for (let n of nodes) {
    if (!visited[n.id]) {
      cycleFound = dfs(n.id, []);
      if (cycleFound) break;
    }
  }

  const badge = document.getElementById('deadlock-badge');
  const title = document.getElementById('deadlock-title');
  const desc = document.getElementById('deadlock-desc');
  const chainPath = document.getElementById('deadlock-chain-path');
  const statusBox = document.getElementById('deadlock-status-box');

  if (cycleFound) {
    // Highlight nodes and edges in red
    const cycleEdges = [];
    for (let i = 0; i < cycleFound.length - 1; i++) {
      const u = cycleFound[i];
      const v = cycleFound[i + 1];
      const matchingEdge = edges.find(e => e.from === u && e.to === v);
      if (matchingEdge) {
        cycleEdges.push(matchingEdge.id);
      }
    }

    // Update Vis.js Node/Edge Colors
    ragNodes.forEach(n => {
      if (cycleFound.includes(n.id)) {
        ragNodes.update({ id: n.id, color: { background: '#f43f5e', border: '#e11d48' }, font: { color: '#ffffff' } });
      }
    });

    ragEdges.forEach(e => {
      if (cycleEdges.includes(e.id)) {
        ragEdges.update({ id: e.id, color: { color: '#f43f5e', highlight: '#f43f5e' }, width: 4 });
      }
    });

    badge.className = 'px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-rose-500/20 text-rose-400 border border-rose-500/40';
    badge.innerText = 'DEADLOCK DETECTED';
    title.innerText = 'Circular Wait Dependency Cycle Found!';
    title.className = 'text-sm font-bold text-rose-400';
    desc.innerText = 'The system contains single-unit resources trapped in a closed dependency cycle. All 4 Coffman conditions are fulfilled: Mutual Exclusion, Hold & Wait, No Preemption, and Circular Wait.';
    
    chainPath.classList.remove('hidden');
    chainPath.innerHTML = `<strong>Cycle Chain:</strong> ${cycleFound.join(' ➔ ')}`;
    statusBox.classList.add('deadlock-detected-glow', 'border-rose-500/80');

  } else {
    // No cycle found
    badge.className = 'px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/40';
    badge.innerText = 'ACYCLIC / SAFE';
    title.innerText = 'No Circular Wait Detected';
    title.className = 'text-sm font-bold text-emerald-400';
    desc.innerText = 'The Resource Allocation Graph is a Directed Acyclic Graph (DAG). No circular dependencies exist; all processes can proceed to completion.';
    chainPath.classList.add('hidden');
    statusBox.classList.remove('deadlock-detected-glow', 'border-rose-500/80');
  }
}

// -------------------------------------------------------------
// BANKER'S ALGORITHM SAFE SEQUENCE SOLVER
// -------------------------------------------------------------

function renderBankersTables() {
  const allocContainer = document.getElementById('banker-alloc-matrix');
  const maxContainer = document.getElementById('banker-max-matrix');
  const needContainer = document.getElementById('banker-need-matrix');
  if (!allocContainer || !maxContainer || !needContainer) return;

  const { processes, resources, allocation, max, available } = bankersState;

  // Render Allocation
  let allocHtml = '<table class="w-full text-center border-collapse"><thead><tr class="text-slate-400 border-b border-slate-800"><th>PID</th>';
  resources.forEach(r => allocHtml += `<th>${r}</th>`);
  allocHtml += '</tr></thead><tbody>';
  processes.forEach((p, i) => {
    allocHtml += `<tr class="border-b border-slate-900"><td class="font-bold text-cyan-400 py-1">${p}</td>`;
    allocation[i].forEach(v => allocHtml += `<td class="text-slate-300">${v}</td>`);
    allocHtml += '</tr>';
  });
  allocHtml += '</tbody></table>';
  allocContainer.innerHTML = allocHtml;

  // Render Max
  let maxHtml = '<table class="w-full text-center border-collapse"><thead><tr class="text-slate-400 border-b border-slate-800"><th>PID</th>';
  resources.forEach(r => maxHtml += `<th>${r}</th>`);
  maxHtml += '</tr></thead><tbody>';
  processes.forEach((p, i) => {
    maxHtml += `<tr class="border-b border-slate-900"><td class="font-bold text-indigo-400 py-1">${p}</td>`;
    max[i].forEach(v => maxHtml += `<td class="text-slate-300">${v}</td>`);
    maxHtml += '</tr>';
  });
  maxHtml += '</tbody></table>';
  maxContainer.innerHTML = maxHtml;

  // Compute and Render Need ($N = M - A$)
  let needHtml = '<table class="w-full text-center border-collapse"><thead><tr class="text-slate-400 border-b border-slate-800"><th>PID</th>';
  resources.forEach(r => needHtml += `<th>${r}</th>`);
  needHtml += '</tr></thead><tbody>';
  processes.forEach((p, i) => {
    needHtml += `<tr class="border-b border-slate-900"><td class="font-bold text-purple-400 py-1">${p}</td>`;
    for (let j = 0; j < resources.length; j++) {
      const needVal = max[i][j] - allocation[i][j];
      needHtml += `<td class="text-slate-200">${needVal}</td>`;
    }
    needHtml += '</tr>';
  });
  needHtml += '</tbody></table>';
  needHtml += `<div class="mt-2 text-emerald-400 font-bold">Available Vector (V): [${available.join(', ')}]</div>`;
  needContainer.innerHTML = needHtml;
}

function runBankersAlgorithm() {
  const { processes, resources, allocation, max, available } = bankersState;
  const numP = processes.length;
  const numR = resources.length;

  const need = [];
  for (let i = 0; i < numP; i++) {
    need[i] = [];
    for (let j = 0; j < numR; j++) {
      need[i][j] = max[i][j] - allocation[i][j];
    }
  }

  const work = [...available];
  const finish = new Array(numP).fill(false);
  const safeSequence = [];
  const traceLogs = [];

  let count = 0;
  while (count < numP) {
    let found = false;
    for (let p = 0; p < numP; p++) {
      if (!finish[p]) {
        // Check if Need_p <= Work
        let canAllocate = true;
        for (let r = 0; r < numR; r++) {
          if (need[p][r] > work[r]) {
            canAllocate = false;
            break;
          }
        }

        if (canAllocate) {
          // Work = Work + Allocation_p
          for (let r = 0; r < numR; r++) {
            work[r] += allocation[p][r];
          }
          safeSequence.push(processes[p]);
          finish[p] = true;
          found = true;
          count++;
          traceLogs.push(`Step ${count}: Process ${processes[p]} satisfies (Need [${need[p]}] <= Work). Resources reclaimed -> New Work = [${work.join(', ')}]`);
        }
      }
    }

    if (!found) {
      break; // Unsafe state / Deadlock
    }
  }

  const resultBanner = document.getElementById('banker-result-banner');
  resultBanner.classList.remove('hidden');

  if (count === numP) {
    resultBanner.className = 'p-4 rounded-xl border border-emerald-500/40 bg-emerald-950/30 space-y-2';
    resultBanner.innerHTML = `
      <div class="flex items-center space-x-2">
        <span class="px-2 py-0.5 rounded text-xs font-mono font-bold bg-emerald-500/20 text-emerald-400">SYSTEM IN SAFE STATE</span>
        <span class="text-sm font-bold text-white">Safe Sequence Verified</span>
      </div>
      <div class="text-sm font-mono text-cyan-300 font-bold bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
        &lang; ${safeSequence.join(' ➔ ')} &rang;
      </div>
      <div class="text-xs text-slate-400 space-y-1 pt-1 font-mono">
        ${traceLogs.map(l => `<div>• ${l}</div>`).join('')}
      </div>
    `;
    if (window.confetti) {
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.8 } });
    }
  } else {
    resultBanner.className = 'p-4 rounded-xl border border-rose-500/40 bg-rose-950/30 space-y-2';
    resultBanner.innerHTML = `
      <div class="flex items-center space-x-2">
        <span class="px-2 py-0.5 rounded text-xs font-mono font-bold bg-rose-500/20 text-rose-400">UNSAFE STATE</span>
        <span class="text-sm font-bold text-white">Deadlock Avoidance Check Failed</span>
      </div>
      <p class="text-xs text-slate-300">
        Available resources cannot satisfy the remaining claims of unfinished processes (${processes.filter((_, idx) => !finish[idx]).join(', ')}).
      </p>
    `;
  }
}

window.addEventListener('DOMContentLoaded', () => {
  initRAG();
});
