/**
 * Process Lifecycle & PCB State Engine
 * Visualizes 5-State model transitions, PCB updates, and hardware registers.
 */

let currentProcessState = 'RUNNING'; // 'NEW', 'READY', 'RUNNING', 'WAITING', 'TERMINATED'

const stateConfig = {
  NEW: {
    nodeId: 'state-node-new',
    taskState: 'TASK_NEW (Unallocated)',
    rip: '0x0000000000000000',
    rsp: '0x0000000000000000',
    ring: 'Kernel Initialization (Ring 0)',
    log: 'sys_clone() allocated new task_struct in kernel slab cache. Memory space assigned.'
  },
  READY: {
    nodeId: 'state-node-ready',
    taskState: 'TASK_RUNNABLE (Ready Queue)',
    rip: '0x00007fff8a201b40',
    rsp: '0x00007ffffffee090',
    ring: 'Descheduled (Awaiting Core)',
    log: 'Task inserted into CFS Red-Black Tree ready queue with calculated vruntime.'
  },
  RUNNING: {
    nodeId: 'state-node-running',
    taskState: 'TASK_RUNNING (Active on Core 0)',
    rip: '0x00007fff8a201f80',
    rsp: '0x00007ffffffee060',
    ring: 'Ring 3 (User Space Execution)',
    log: 'Context restored: CR3 loaded, user registers restored, sysret executed. Executing instructions on CPU Core 0.'
  },
  WAITING: {
    nodeId: 'state-node-waiting',
    taskState: 'TASK_INTERRUPTIBLE (Blocked on Device)',
    rip: '0x00007fff8a201e10',
    rsp: '0x00007ffffffee010',
    ring: 'Kernel Wait Queue (Ring 0 Trap)',
    log: 'Blocking system call invoked (e.g. sys_read). Task removed from runqueue and appended to device wait_queue_head.'
  },
  TERMINATED: {
    nodeId: 'state-node-terminated',
    taskState: 'EXIT_ZOMBIE (Awaiting Parent Reap)',
    rip: '0x0000000000000000',
    rsp: '0x0000000000000000',
    ring: 'Deallocated (Zombie)',
    log: 'do_exit() called: Page tables and open FDs freed. task_struct preserved with exit code 0 until parent waitpid().'
  }
};

function triggerLifecycleEvent(event) {
  let nextState = currentProcessState;

  switch (event) {
    case 'admit':
      if (currentProcessState === 'NEW' || currentProcessState === 'TERMINATED') {
        nextState = 'READY';
      } else {
        nextState = 'NEW';
      }
      break;
    case 'dispatch':
      if (currentProcessState === 'READY' || currentProcessState === 'NEW') {
        nextState = 'RUNNING';
      } else {
        logLifecycle('Cannot dispatch: Task must be in READY or NEW state.');
        return;
      }
      break;
    case 'preempt':
      if (currentProcessState === 'RUNNING') {
        nextState = 'READY';
      } else {
        logLifecycle('Cannot preempt: Task is not currently RUNNING.');
        return;
      }
      break;
    case 'io_wait':
      if (currentProcessState === 'RUNNING') {
        nextState = 'WAITING';
      } else {
        logLifecycle('Cannot issue I/O wait: Task is not RUNNING on CPU.');
        return;
      }
      break;
    case 'io_done':
      if (currentProcessState === 'WAITING') {
        nextState = 'READY';
      } else {
        logLifecycle('Cannot complete I/O: Task is not in WAITING state.');
        return;
      }
      break;
    case 'exit':
      nextState = 'TERMINATED';
      break;
  }

  setProcessState(nextState);
}

function setProcessState(state) {
  currentProcessState = state;
  const cfg = stateConfig[state];

  // Update State Boxes Highlight
  document.querySelectorAll('.state-box').forEach(el => {
    el.classList.remove('active-node', 'border-emerald-500', 'bg-emerald-950/40', 'shadow-lg', 'shadow-emerald-500/20');
  });

  const activeBox = document.getElementById(cfg.nodeId);
  if (activeBox) {
    activeBox.classList.add('active-node', 'border-emerald-500', 'bg-emerald-950/40', 'shadow-lg', 'shadow-emerald-500/20');
  }

  // Update Header Indicator
  const indicator = document.getElementById('active-state-indicator');
  if (indicator) {
    indicator.innerText = `CURRENT STATE: ${state}`;
    if (state === 'RUNNING') indicator.className = 'px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30';
    else if (state === 'READY') indicator.className = 'px-3 py-1 rounded-full text-xs font-mono font-bold bg-cyan-500/20 text-cyan-400 border border-cyan-500/30';
    else if (state === 'WAITING') indicator.className = 'px-3 py-1 rounded-full text-xs font-mono font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30';
    else if (state === 'TERMINATED') indicator.className = 'px-3 py-1 rounded-full text-xs font-mono font-bold bg-rose-500/20 text-rose-400 border border-rose-500/30';
    else indicator.className = 'px-3 py-1 rounded-full text-xs font-mono font-bold bg-slate-800 text-slate-300';
  }

  // Update PCB
  const stateEl = document.getElementById('pcb-state');
  const ripEl = document.getElementById('pcb-rip');
  const rspEl = document.getElementById('pcb-rsp');
  const ringEl = document.getElementById('pcb-ring');

  if (stateEl) stateEl.innerText = cfg.taskState;
  if (ripEl) ripEl.innerText = cfg.rip;
  if (rspEl) rspEl.innerText = cfg.rsp;
  if (ringEl) ringEl.innerText = cfg.ring;

  logLifecycle(cfg.log);
}

function logLifecycle(msg) {
  const logEl = document.getElementById('lifecycle-log');
  if (logEl) {
    const timestamp = new Date().toLocaleTimeString();
    logEl.innerHTML = `<div><span class="text-cyan-400 font-mono">[${timestamp}]</span> ${msg}</div>` + logEl.innerHTML;
  }
}

window.addEventListener('DOMContentLoaded', () => {
  setProcessState('RUNNING');
});
