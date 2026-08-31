/**
 * CPU Scheduler Simulator Engine for OS KernelLab
 * Handles FCFS, SJF, SRTF, Round Robin, and Priority (Preemptive & Non-Preemptive)
 */

let processes = [
  { pid: 'P1', color: '#06b6d4', arrivalTime: 0, burstTime: 5, priority: 2 },
  { pid: 'P2', color: '#6366f1', arrivalTime: 1, burstTime: 3, priority: 1 },
  { pid: 'P3', color: '#10b981', arrivalTime: 2, burstTime: 8, priority: 4 },
  { pid: 'P4', color: '#f59e0b', arrivalTime: 3, burstTime: 6, priority: 3 }
];

const colorPalette = [
  '#06b6d4', '#6366f1', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#14b8a6', '#f97316'
];

function initCPUScheduler() {
  renderProcessTable();
  runCPUSimulation();
}

function renderProcessTable() {
  const tbody = document.getElementById('process-table-body');
  if (!tbody) return;
  tbody.innerHTML = '';

  processes.forEach((p, index) => {
    const tr = document.createElement('tr');
    tr.className = 'hover:bg-slate-800/40 transition';
    tr.innerHTML = `
      <td class="p-2.5 font-bold font-mono text-slate-200">${p.pid}</td>
      <td class="p-2.5">
        <span class="inline-block w-4 h-4 rounded-full border border-slate-700 shadow-sm" style="background-color: ${p.color}"></span>
      </td>
      <td class="p-2.5">
        <input type="number" min="0" max="100" value="${p.arrivalTime}" onchange="updateProcessProp(${index}, 'arrivalTime', this.value)" class="w-16 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-slate-100 font-mono text-xs focus:border-cyan-500 focus:outline-none">
      </td>
      <td class="p-2.5">
        <input type="number" min="1" max="100" value="${p.burstTime}" onchange="updateProcessProp(${index}, 'burstTime', this.value)" class="w-16 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-slate-100 font-mono text-xs focus:border-cyan-500 focus:outline-none">
      </td>
      <td class="p-2.5">
        <input type="number" min="1" max="100" value="${p.priority}" onchange="updateProcessProp(${index}, 'priority', this.value)" class="w-16 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-slate-100 font-mono text-xs focus:border-cyan-500 focus:outline-none">
      </td>
      <td class="p-2.5 text-center">
        <button onclick="removeProcessRow(${index})" class="text-rose-400 hover:text-rose-300 p-1 rounded hover:bg-rose-950/40 transition" title="Remove process">
          <i data-lucide="trash-2" class="w-4 h-4"></i>
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  if (window.lucide) lucide.createIcons();
}

function updateProcessProp(index, prop, value) {
  const val = parseInt(value, 10);
  if (!isNaN(val) && val >= 0) {
    processes[index][prop] = val;
    runCPUSimulation();
  }
}

function addProcessRow() {
  const nextId = processes.length + 1;
  const color = colorPalette[processes.length % colorPalette.length];
  processes.push({
    pid: `P${nextId}`,
    color: color,
    arrivalTime: processes.length > 0 ? Math.max(...processes.map(p => p.arrivalTime)) + 1 : 0,
    burstTime: Math.floor(Math.random() * 6) + 2,
    priority: Math.floor(Math.random() * 4) + 1
  });
  renderProcessTable();
  runCPUSimulation();
}

function removeProcessRow(index) {
  if (processes.length <= 1) {
    alert('At least one process is required.');
    return;
  }
  processes.splice(index, 1);
  renderProcessTable();
  runCPUSimulation();
}

function loadCPUPreset(type) {
  if (type === 'standard') {
    processes = [
      { pid: 'P1', color: '#06b6d4', arrivalTime: 0, burstTime: 5, priority: 2 },
      { pid: 'P2', color: '#6366f1', arrivalTime: 1, burstTime: 3, priority: 1 },
      { pid: 'P3', color: '#10b981', arrivalTime: 2, burstTime: 8, priority: 4 },
      { pid: 'P4', color: '#f59e0b', arrivalTime: 3, burstTime: 6, priority: 3 }
    ];
    document.getElementById('cpu-algo').value = 'SRTF';
  } else if (type === 'preemptive') {
    processes = [
      { pid: 'P1', color: '#06b6d4', arrivalTime: 0, burstTime: 8, priority: 3 },
      { pid: 'P2', color: '#6366f1', arrivalTime: 1, burstTime: 4, priority: 1 },
      { pid: 'P3', color: '#10b981', arrivalTime: 2, burstTime: 9, priority: 4 },
      { pid: 'P4', color: '#f59e0b', arrivalTime: 3, burstTime: 2, priority: 2 }
    ];
    document.getElementById('cpu-algo').value = 'RR';
    document.getElementById('cpu-quantum').value = 2;
    document.getElementById('quantum-val').innerText = '2 ms';
  } else if (type === 'convoy') {
    processes = [
      { pid: 'P1', color: '#06b6d4', arrivalTime: 0, burstTime: 20, priority: 1 },
      { pid: 'P2', color: '#6366f1', arrivalTime: 1, burstTime: 2, priority: 2 },
      { pid: 'P3', color: '#10b981', arrivalTime: 2, burstTime: 2, priority: 3 },
      { pid: 'P4', color: '#f59e0b', arrivalTime: 3, burstTime: 1, priority: 4 }
    ];
    document.getElementById('cpu-algo').value = 'FCFS';
  }
  onAlgoChange();
  renderProcessTable();
  runCPUSimulation();
}

function onAlgoChange() {
  const algo = document.getElementById('cpu-algo').value;
  const quantumContainer = document.getElementById('quantum-container');
  if (algo === 'RR') {
    quantumContainer.classList.remove('opacity-40', 'pointer-events-none');
  } else {
    quantumContainer.classList.add('opacity-40', 'pointer-events-none');
  }
  runCPUSimulation();
}

function runCPUSimulation() {
  const algo = document.getElementById('cpu-algo').value;
  const quantum = parseInt(document.getElementById('cpu-quantum').value, 10) || 2;
  const cs = parseFloat(document.getElementById('cpu-cs').value) || 0;

  if (processes.length === 0) return;

  // Deep clone processes
  const procList = processes.map(p => ({
    ...p,
    remainingTime: p.burstTime,
    startTime: -1,
    completionTime: 0,
    waitingTime: 0,
    turnaroundTime: 0,
    responseTime: -1
  }));

  let scheduleResult;
  switch (algo) {
    case 'FCFS':
      scheduleResult = simulateFCFS(procList, cs);
      break;
    case 'SJF':
      scheduleResult = simulateSJF_NonPreemptive(procList, cs);
      break;
    case 'SRTF':
      scheduleResult = simulateSRTF_Preemptive(procList, cs);
      break;
    case 'RR':
      scheduleResult = simulateRR(procList, quantum, cs);
      break;
    case 'PRIO_NP':
      scheduleResult = simulatePriority_NonPreemptive(procList, cs);
      break;
    case 'PRIO_P':
      scheduleResult = simulatePriority_Preemptive(procList, cs);
      break;
    default:
      scheduleResult = simulateFCFS(procList, cs);
  }

  renderGanttChart(scheduleResult.gantt);
  renderMetricsSummary(scheduleResult.metrics, scheduleResult.completedProcesses);
  renderStateMatrix(scheduleResult.stateMatrix);
}

// -------------------------------------------------------------
// SCHEDULING ALGORITHMS IMPLEMENTATION
// -------------------------------------------------------------

function simulateFCFS(procs, cs) {
  procs.sort((a, b) => a.arrivalTime - b.arrivalTime);
  const gantt = [];
  const stateMatrix = [];
  let currentTime = 0;
  let completed = 0;
  const n = procs.length;

  while (completed < n) {
    // Find arrived processes
    const available = procs.filter(p => p.arrivalTime <= currentTime && p.remainingTime > 0);

    if (available.length === 0) {
      // CPU Idle
      const nextArrival = Math.min(...procs.filter(p => p.remainingTime > 0).map(p => p.arrivalTime));
      gantt.push({ type: 'idle', start: currentTime, end: nextArrival, duration: nextArrival - currentTime });
      stateMatrix.push({
        window: `${currentTime} -> ${nextArrival}`,
        event: 'No ready tasks',
        running: 'CPU IDLE',
        readyQueue: '[]',
        remaining: procs.map(p => `${p.pid}:${p.remainingTime}`).join(', '),
        mode: 'Kernel',
        action: 'HALT / Wait for next timer/arrival interrupt'
      });
      currentTime = nextArrival;
      continue;
    }

    const currentProc = available[0];
    if (currentProc.responseTime === -1) {
      currentProc.responseTime = currentTime - currentProc.arrivalTime;
    }
    currentProc.startTime = currentProc.startTime === -1 ? currentTime : currentProc.startTime;

    const start = currentTime;
    const end = currentTime + currentProc.burstTime;
    currentTime = end;
    currentProc.remainingTime = 0;
    currentProc.completionTime = end;
    currentProc.turnaroundTime = end - currentProc.arrivalTime;
    currentProc.waitingTime = currentProc.turnaroundTime - currentProc.burstTime;
    completed++;

    gantt.push({
      type: 'process',
      pid: currentProc.pid,
      color: currentProc.color,
      start: start,
      end: end,
      duration: end - start
    });

    stateMatrix.push({
      window: `${start} -> ${end}`,
      event: `Dispatch ${currentProc.pid}`,
      running: currentProc.pid,
      readyQueue: `[${available.slice(1).map(p => p.pid).join(', ')}]`,
      remaining: procs.map(p => `${p.pid}:${p.remainingTime}`).join(', '),
      mode: 'User',
      action: `${currentProc.pid} executes to completion; terminates via exit()`
    });

    // Context switch if more to run and cs > 0
    if (completed < n && cs > 0) {
      gantt.push({ type: 'cs', start: currentTime, end: currentTime + cs, duration: cs });
      currentTime += cs;
    }
  }

  return calculateMetrics(procs, gantt, stateMatrix);
}

function simulateSJF_NonPreemptive(procs, cs) {
  const gantt = [];
  const stateMatrix = [];
  let currentTime = 0;
  let completed = 0;
  const n = procs.length;

  while (completed < n) {
    const available = procs.filter(p => p.arrivalTime <= currentTime && p.remainingTime > 0);
    if (available.length === 0) {
      const nextArrival = Math.min(...procs.filter(p => p.remainingTime > 0).map(p => p.arrivalTime));
      gantt.push({ type: 'idle', start: currentTime, end: nextArrival, duration: nextArrival - currentTime });
      currentTime = nextArrival;
      continue;
    }

    // Pick shortest burst
    available.sort((a, b) => a.burstTime - b.burstTime || a.arrivalTime - b.arrivalTime);
    const currentProc = available[0];

    if (currentProc.responseTime === -1) {
      currentProc.responseTime = currentTime - currentProc.arrivalTime;
    }

    const start = currentTime;
    const end = currentTime + currentProc.burstTime;
    currentTime = end;
    currentProc.remainingTime = 0;
    currentProc.completionTime = end;
    currentProc.turnaroundTime = end - currentProc.arrivalTime;
    currentProc.waitingTime = currentProc.turnaroundTime - currentProc.burstTime;
    completed++;

    gantt.push({
      type: 'process',
      pid: currentProc.pid,
      color: currentProc.color,
      start: start,
      end: end,
      duration: end - start
    });

    stateMatrix.push({
      window: `${start} -> ${end}`,
      event: `Shortest Job ${currentProc.pid} Dispatched`,
      running: currentProc.pid,
      readyQueue: `[${available.slice(1).map(p => p.pid).join(', ')}]`,
      remaining: procs.map(p => `${p.pid}:${p.remainingTime}`).join(', '),
      mode: 'User',
      action: `${currentProc.pid} executes entire burst without preemption`
    });

    if (completed < n && cs > 0) {
      gantt.push({ type: 'cs', start: currentTime, end: currentTime + cs, duration: cs });
      currentTime += cs;
    }
  }

  return calculateMetrics(procs, gantt, stateMatrix);
}

function simulateSRTF_Preemptive(procs, cs) {
  const gantt = [];
  const stateMatrix = [];
  let currentTime = 0;
  let completed = 0;
  const n = procs.length;
  let prevPid = null;

  while (completed < n) {
    const available = procs.filter(p => p.arrivalTime <= currentTime && p.remainingTime > 0);
    if (available.length === 0) {
      const nextArrival = Math.min(...procs.filter(p => p.remainingTime > 0).map(p => p.arrivalTime));
      gantt.push({ type: 'idle', start: currentTime, end: nextArrival, duration: nextArrival - currentTime });
      currentTime = nextArrival;
      continue;
    }

    // Pick smallest remaining time
    available.sort((a, b) => a.remainingTime - b.remainingTime || a.arrivalTime - b.arrivalTime);
    const currentProc = available[0];

    if (currentProc.responseTime === -1) {
      currentProc.responseTime = currentTime - currentProc.arrivalTime;
    }

    // Calculate time until next arrival that could preempt
    const futureArrivals = procs.filter(p => p.arrivalTime > currentTime && p.remainingTime > 0);
    let step = currentProc.remainingTime;
    if (futureArrivals.length > 0) {
      const nextArrTime = Math.min(...futureArrivals.map(p => p.arrivalTime));
      step = Math.min(step, nextArrTime - currentTime);
    }
    if (step <= 0) step = 1;

    // Check if context switch needed
    if (prevPid && prevPid !== currentProc.pid && cs > 0) {
      gantt.push({ type: 'cs', start: currentTime, end: currentTime + cs, duration: cs });
      currentTime += cs;
    }

    const start = currentTime;
    const end = currentTime + step;
    currentProc.remainingTime -= step;
    currentTime = end;

    gantt.push({
      type: 'process',
      pid: currentProc.pid,
      color: currentProc.color,
      start: start,
      end: end,
      duration: end - start
    });

    stateMatrix.push({
      window: `${start} -> ${end}`,
      event: currentProc.remainingTime === 0 ? `${currentProc.pid} Completion` : `Preemptive Step (${currentProc.pid})`,
      running: currentProc.pid,
      readyQueue: `[${available.slice(1).map(p => p.pid).join(', ')}]`,
      remaining: procs.map(p => `${p.pid}:${p.remainingTime}`).join(', '),
      mode: 'User',
      action: currentProc.remainingTime === 0 ? 'Process finished -> exit()' : 'Run step -> Check for shorter arriving task'
    });

    if (currentProc.remainingTime === 0) {
      currentProc.completionTime = end;
      currentProc.turnaroundTime = end - currentProc.arrivalTime;
      currentProc.waitingTime = currentProc.turnaroundTime - currentProc.burstTime;
      completed++;
    }

    prevPid = currentProc.pid;
  }

  // Merge consecutive gantt blocks of same process
  const mergedGantt = mergeGanttBlocks(gantt);
  return calculateMetrics(procs, mergedGantt, stateMatrix);
}

function simulateRR(procs, quantum, cs) {
  const gantt = [];
  const stateMatrix = [];
  let currentTime = 0;
  let completed = 0;
  const n = procs.length;
  const readyQueue = [];
  const arrivedSet = new Set();

  procs.sort((a, b) => a.arrivalTime - b.arrivalTime);

  // Check initial arrivals at T=0
  procs.forEach(p => {
    if (p.arrivalTime <= currentTime && !arrivedSet.has(p.pid)) {
      readyQueue.push(p);
      arrivedSet.add(p.pid);
    }
  });

  while (completed < n) {
    if (readyQueue.length === 0) {
      const unarrived = procs.filter(p => !arrivedSet.has(p.pid));
      if (unarrived.length > 0) {
        const nextTime = Math.min(...unarrived.map(p => p.arrivalTime));
        gantt.push({ type: 'idle', start: currentTime, end: nextTime, duration: nextTime - currentTime });
        currentTime = nextTime;
        procs.forEach(p => {
          if (p.arrivalTime <= currentTime && !arrivedSet.has(p.pid)) {
            readyQueue.push(p);
            arrivedSet.add(p.pid);
          }
        });
      }
      continue;
    }

    const currentProc = readyQueue.shift();
    if (currentProc.responseTime === -1) {
      currentProc.responseTime = currentTime - currentProc.arrivalTime;
    }

    const execTime = Math.min(quantum, currentProc.remainingTime);
    const start = currentTime;
    const end = currentTime + execTime;
    currentProc.remainingTime -= execTime;
    currentTime = end;

    gantt.push({
      type: 'process',
      pid: currentProc.pid,
      color: currentProc.color,
      start: start,
      end: end,
      duration: end - start
    });

    // Check newly arrived processes during this quantum
    procs.forEach(p => {
      if (p.arrivalTime <= currentTime && !arrivedSet.has(p.pid)) {
        readyQueue.push(p);
        arrivedSet.add(p.pid);
      }
    });

    stateMatrix.push({
      window: `${start} -> ${end}`,
      event: currentProc.remainingTime === 0 ? `${currentProc.pid} Exit` : `Quantum (${quantum}ms) Expired`,
      running: currentProc.pid,
      readyQueue: `[${readyQueue.map(p => p.pid).join(', ')}]`,
      remaining: procs.map(p => `${p.pid}:${p.remainingTime}`).join(', '),
      mode: currentProc.remainingTime === 0 ? 'Kernel' : 'User/Timer Trap',
      action: currentProc.remainingTime === 0 ? `${currentProc.pid} terminated` : `${currentProc.pid} moved to tail of queue`
    });

    if (currentProc.remainingTime > 0) {
      readyQueue.push(currentProc);
    } else {
      currentProc.completionTime = end;
      currentProc.turnaroundTime = end - currentProc.arrivalTime;
      currentProc.waitingTime = currentProc.turnaroundTime - currentProc.burstTime;
      completed++;
    }

    if (completed < n && cs > 0) {
      gantt.push({ type: 'cs', start: currentTime, end: currentTime + cs, duration: cs });
      currentTime += cs;
    }
  }

  return calculateMetrics(procs, mergeGanttBlocks(gantt), stateMatrix);
}

function simulatePriority_NonPreemptive(procs, cs) {
  const gantt = [];
  const stateMatrix = [];
  let currentTime = 0;
  let completed = 0;
  const n = procs.length;

  while (completed < n) {
    const available = procs.filter(p => p.arrivalTime <= currentTime && p.remainingTime > 0);
    if (available.length === 0) {
      const nextArrival = Math.min(...procs.filter(p => p.remainingTime > 0).map(p => p.arrivalTime));
      gantt.push({ type: 'idle', start: currentTime, end: nextArrival, duration: nextArrival - currentTime });
      currentTime = nextArrival;
      continue;
    }

    // Lower number = higher priority
    available.sort((a, b) => a.priority - b.priority || a.arrivalTime - b.arrivalTime);
    const currentProc = available[0];

    if (currentProc.responseTime === -1) {
      currentProc.responseTime = currentTime - currentProc.arrivalTime;
    }

    const start = currentTime;
    const end = currentTime + currentProc.burstTime;
    currentTime = end;
    currentProc.remainingTime = 0;
    currentProc.completionTime = end;
    currentProc.turnaroundTime = end - currentProc.arrivalTime;
    currentProc.waitingTime = currentProc.turnaroundTime - currentProc.burstTime;
    completed++;

    gantt.push({
      type: 'process',
      pid: currentProc.pid,
      color: currentProc.color,
      start: start,
      end: end,
      duration: end - start
    });

    stateMatrix.push({
      window: `${start} -> ${end}`,
      event: `Priority ${currentProc.priority} (${currentProc.pid}) Dispatched`,
      running: currentProc.pid,
      readyQueue: `[${available.slice(1).map(p => p.pid).join(', ')}]`,
      remaining: procs.map(p => `${p.pid}:${p.remainingTime}`).join(', '),
      mode: 'User',
      action: `${currentProc.pid} executes without interruption`
    });

    if (completed < n && cs > 0) {
      gantt.push({ type: 'cs', start: currentTime, end: currentTime + cs, duration: cs });
      currentTime += cs;
    }
  }

  return calculateMetrics(procs, gantt, stateMatrix);
}

function simulatePriority_Preemptive(procs, cs) {
  const gantt = [];
  const stateMatrix = [];
  let currentTime = 0;
  let completed = 0;
  const n = procs.length;
  let prevPid = null;

  while (completed < n) {
    const available = procs.filter(p => p.arrivalTime <= currentTime && p.remainingTime > 0);
    if (available.length === 0) {
      const nextArrival = Math.min(...procs.filter(p => p.remainingTime > 0).map(p => p.arrivalTime));
      gantt.push({ type: 'idle', start: currentTime, end: nextArrival, duration: nextArrival - currentTime });
      currentTime = nextArrival;
      continue;
    }

    available.sort((a, b) => a.priority - b.priority || a.arrivalTime - b.arrivalTime);
    const currentProc = available[0];

    if (currentProc.responseTime === -1) {
      currentProc.responseTime = currentTime - currentProc.arrivalTime;
    }

    const futureArrivals = procs.filter(p => p.arrivalTime > currentTime && p.remainingTime > 0);
    let step = currentProc.remainingTime;
    if (futureArrivals.length > 0) {
      const nextArrTime = Math.min(...futureArrivals.map(p => p.arrivalTime));
      step = Math.min(step, nextArrTime - currentTime);
    }
    if (step <= 0) step = 1;

    if (prevPid && prevPid !== currentProc.pid && cs > 0) {
      gantt.push({ type: 'cs', start: currentTime, end: currentTime + cs, duration: cs });
      currentTime += cs;
    }

    const start = currentTime;
    const end = currentTime + step;
    currentProc.remainingTime -= step;
    currentTime = end;

    gantt.push({
      type: 'process',
      pid: currentProc.pid,
      color: currentProc.color,
      start: start,
      end: end,
      duration: end - start
    });

    stateMatrix.push({
      window: `${start} -> ${end}`,
      event: `Priority Preemption check (${currentProc.pid})`,
      running: currentProc.pid,
      readyQueue: `[${available.slice(1).map(p => p.pid).join(', ')}]`,
      remaining: procs.map(p => `${p.pid}:${p.remainingTime}`).join(', '),
      mode: 'User',
      action: currentProc.remainingTime === 0 ? `${currentProc.pid} completed` : 'Executing highest priority ready thread'
    });

    if (currentProc.remainingTime === 0) {
      currentProc.completionTime = end;
      currentProc.turnaroundTime = end - currentProc.arrivalTime;
      currentProc.waitingTime = currentProc.turnaroundTime - currentProc.burstTime;
      completed++;
    }

    prevPid = currentProc.pid;
  }

  return calculateMetrics(procs, mergeGanttBlocks(gantt), stateMatrix);
}

function mergeGanttBlocks(gantt) {
  if (gantt.length === 0) return [];
  const merged = [gantt[0]];
  for (let i = 1; i < gantt.length; i++) {
    const prev = merged[merged.length - 1];
    const curr = gantt[i];
    if (prev.type === 'process' && curr.type === 'process' && prev.pid === curr.pid) {
      prev.end = curr.end;
      prev.duration += curr.duration;
    } else {
      merged.push(curr);
    }
  }
  return merged;
}

function calculateMetrics(procs, gantt, stateMatrix) {
  const n = procs.length;
  const totalTAT = procs.reduce((sum, p) => sum + p.turnaroundTime, 0);
  const totalWT = procs.reduce((sum, p) => sum + p.waitingTime, 0);
  const totalRT = procs.reduce((sum, p) => sum + p.responseTime, 0);
  const totalBurst = procs.reduce((sum, p) => sum + p.burstTime, 0);
  const totalTime = gantt.length > 0 ? gantt[gantt.length - 1].end : 1;

  const cpuUtil = totalTime > 0 ? ((totalBurst / totalTime) * 100).toFixed(1) : 0;
  const throughput = totalTime > 0 ? (n / totalTime).toFixed(3) : 0;

  return {
    metrics: {
      avgTAT: (totalTAT / n).toFixed(2),
      avgWT: (totalWT / n).toFixed(2),
      avgRT: (totalRT / n).toFixed(2),
      cpuUtil: `${cpuUtil}%`,
      throughput: `${throughput} proc/ms`,
      totalTime: totalTime
    },
    completedProcesses: procs,
    gantt: gantt,
    stateMatrix: stateMatrix
  };
}

// -------------------------------------------------------------
// UI RENDERING HELPERS
// -------------------------------------------------------------

function renderGanttChart(gantt) {
  const container = document.getElementById('gantt-chart-container');
  if (!container) return;

  if (gantt.length === 0) {
    container.innerHTML = '<div class="text-xs text-slate-500 text-center py-4">No simulation data to display.</div>';
    return;
  }

  const totalTime = gantt[gantt.length - 1].end;

  let html = '<div class="flex items-center w-full h-12 rounded-lg overflow-hidden border border-slate-800 shadow-inner bg-slate-900">';
  gantt.forEach(block => {
    const widthPct = Math.max(((block.duration / totalTime) * 100), 2.5);
    if (block.type === 'process') {
      html += `
        <div class="gantt-bar-segment h-full flex flex-col items-center justify-center text-xs font-bold text-white font-mono border-r border-slate-950/40 relative group" style="width: ${widthPct}%; background-color: ${block.color}">
          <span>${block.pid}</span>
          <span class="text-[9px] opacity-80">${block.duration}ms</span>
          <div class="absolute bottom-full mb-1 hidden group-hover:flex flex-col items-center bg-slate-950 text-slate-200 text-[10px] px-2 py-1 rounded shadow-lg border border-slate-700 whitespace-nowrap z-30 font-mono">
            <span>Process: ${block.pid}</span>
            <span>Range: ${block.start}ms -> ${block.end}ms</span>
            <span>Duration: ${block.duration}ms</span>
          </div>
        </div>
      `;
    } else if (block.type === 'cs') {
      html += `
        <div class="gantt-bar-segment h-full flex items-center justify-center bg-amber-600/80 text-amber-100 text-[9px] font-mono border-r border-slate-950 relative group" style="width: ${widthPct}%">
          <span>CS</span>
          <div class="absolute bottom-full mb-1 hidden group-hover:flex flex-col items-center bg-slate-950 text-amber-300 text-[10px] px-2 py-1 rounded shadow-lg border border-slate-700 whitespace-nowrap z-30 font-mono">
            <span>Context Switch Overhead</span>
            <span>${block.start}ms -> ${block.end}ms (${block.duration}ms)</span>
          </div>
        </div>
      `;
    } else {
      html += `
        <div class="gantt-bar-segment h-full flex items-center justify-center bg-slate-800 text-slate-400 text-[10px] font-mono border-r border-slate-950" style="width: ${widthPct}%">
          <span>IDLE</span>
        </div>
      `;
    }
  });
  html += '</div>';

  // Timeline Time Axis Markers
  html += '<div class="flex items-center w-full justify-between mt-2 px-1 text-[10px] font-mono text-slate-400">';
  html += `<span>T = 0 ms</span>`;
  const midPoints = [Math.floor(totalTime * 0.25), Math.floor(totalTime * 0.5), Math.floor(totalTime * 0.75)];
  midPoints.forEach(t => {
    html += `<span>T = ${t} ms</span>`;
  });
  html += `<span>T = ${totalTime} ms</span>`;
  html += '</div>';

  container.innerHTML = html;
}

function renderMetricsSummary(metrics, completedProcs) {
  const container = document.getElementById('cpu-metrics-summary');
  if (!container) return;

  container.innerHTML = `
    <div class="p-3.5 bg-slate-950 rounded-xl border border-slate-800/80">
      <span class="text-[10px] text-slate-400 font-mono block">AVG TURNAROUND TIME</span>
      <span class="text-lg font-bold text-cyan-400 font-mono">${metrics.avgTAT} <span class="text-xs text-slate-500 font-normal">ms</span></span>
    </div>
    <div class="p-3.5 bg-slate-950 rounded-xl border border-slate-800/80">
      <span class="text-[10px] text-slate-400 font-mono block">AVG WAITING TIME</span>
      <span class="text-lg font-bold text-indigo-400 font-mono">${metrics.avgWT} <span class="text-xs text-slate-500 font-normal">ms</span></span>
    </div>
    <div class="p-3.5 bg-slate-950 rounded-xl border border-slate-800/80">
      <span class="text-[10px] text-slate-400 font-mono block">AVG RESPONSE TIME</span>
      <span class="text-lg font-bold text-emerald-400 font-mono">${metrics.avgRT} <span class="text-xs text-slate-500 font-normal">ms</span></span>
    </div>
    <div class="p-3.5 bg-slate-950 rounded-xl border border-slate-800/80">
      <span class="text-[10px] text-slate-400 font-mono block">CPU UTILIZATION</span>
      <span class="text-lg font-bold text-amber-400 font-mono">${metrics.cpuUtil}</span>
    </div>
  `;
}

function renderStateMatrix(matrix) {
  const tbody = document.getElementById('cpu-state-matrix-body');
  if (!tbody) return;
  tbody.innerHTML = '';

  matrix.forEach((row, i) => {
    const tr = document.createElement('tr');
    tr.className = i % 2 === 0 ? 'bg-slate-900/40 hover:bg-slate-800/60' : 'bg-slate-950/40 hover:bg-slate-800/60';
    tr.innerHTML = `
      <td class="p-3 text-cyan-400 font-bold">${row.window}</td>
      <td class="p-3 text-slate-200">${row.event}</td>
      <td class="p-3 font-bold text-indigo-300">${row.running}</td>
      <td class="p-3 text-slate-400">${row.readyQueue}</td>
      <td class="p-3 text-amber-300/80 text-[11px]">${row.remaining}</td>
      <td class="p-3">
        <span class="px-2 py-0.5 rounded text-[10px] ${row.mode.includes('Kernel') ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'} font-bold">
          ${row.mode}
        </span>
      </td>
      <td class="p-3 text-slate-300 text-xs">${row.action}</td>
    `;
    tbody.appendChild(tr);
  });
}

window.addEventListener('DOMContentLoaded', () => {
  initCPUScheduler();
});
