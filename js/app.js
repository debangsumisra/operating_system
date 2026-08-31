/**
 * OS KernelLab Application Controller & Flowchart Gallery Manager
 */

// Initialize Mermaid.js with high-contrast colorful dark theme
mermaid.initialize({
  startOnLoad: false,
  theme: 'dark',
  themeVariables: {
    darkMode: true,
    background: '#090d16',
    primaryColor: '#06b6d4',
    primaryTextColor: '#f8fafc',
    primaryBorderColor: '#0891b2',
    lineColor: '#94a3b8',
    secondaryColor: '#6366f1',
    tertiaryColor: '#10b981',
    noteBkgColor: '#1e293b',
    noteTextColor: '#f1f5f9',
    noteBorderColor: '#475569'
  }
});

const flowchartGallery = {
  syscall: {
    title: "1. Dual-Mode System Call Trap (Ring 3 -> Ring 0)",
    mermaid: `sequenceDiagram
    autonumber
    actor App as User Program (Ring 3)
    participant LibC as C Library (glibc)
    participant HW as CPU / MMU Hardware
    participant Trap as Kernel Trap Entry
    participant Sys as sys_call_table & VFS

    App->>LibC: write(fd, buf, count)
    LibC->>LibC: Set %rax = 1 (sys_write), populate %rdi, %rsi, %rdx
    LibC->>HW: Execute "syscall" / Trap Instruction
    Note over HW: Hardware Switches to Ring 0 (Kernel) & swaps RSP to Kernel Stack
    HW->>Trap: Jump to IA32_LSTAR (entry_SYSCALL_64)
    Trap->>Trap: Push user registers to pt_regs
    Trap->>Sys: Bounds check & call sys_call_table[1]
    Sys->>Sys: Execute driver / VFS write routine
    Sys-->>Trap: Return byte count in %rax
    Trap->>HW: Restore registers & execute "sysretq"
    Note over HW: Hardware switches back to Ring 3 (User)
    HW-->>LibC: Resume application execution
    LibC-->>App: Return count to caller`,
    notes: "<strong>Hardware Protection Boundary:</strong> The CPU mode bit guarantees that unprivileged user code cannot write directly to physical peripheral registers or page table base registers (CR3). Every hardware interaction must transit the trap interface."
  },
  process_states: {
    title: "2. 7-State Process Lifecycle (with Virtual Memory Swapping)",
    mermaid: `stateDiagram-v2
    [*] --> NEW: sys_clone()
    NEW --> READY: Admitted to RAM
    READY --> RUNNING: Scheduler Dispatch
    RUNNING --> READY: Timer Preempt / Yield
    RUNNING --> WAITING: Blocking I/O / Sleep
    WAITING --> READY: I/O Complete Interrupt
    RUNNING --> TERMINATED: exit() / SIGKILL

    WAITING --> WAITING_SUSPENDED: Memory Pressure (Swapped to Swap Disk)
    WAITING_SUSPENDED --> READY_SUSPENDED: I/O Finished on Disk
    READY --> READY_SUSPENDED: Swapped Out of Physical RAM
    READY_SUSPENDED --> READY: Swapped In to RAM

    TERMINATED --> [*]: Parent waitpid() Cleanup`,
    notes: "<strong>Swapping & Medium-Term Scheduling:</strong> When physical RAM is exhausted, the OS Medium-Term Scheduler suspends blocked processes and swaps their address spaces to backing store (swap partition), generating the 7-State Process Model."
  },
  cfs_rbtree: {
    title: "3. Linux CFS Red-Black Tree Scheduling Loop",
    mermaid: `graph TD
    subgraph CFS_Tree ["CFS Runqueue (Self-Balancing Red-Black Tree)"]
        RootNode["Task P3 (vruntime = 140ms)"]
        LeftNode["Task P1 (vruntime = 90ms) - LEFTMOST"]
        RightNode["Task P4 (vruntime = 210ms)"]
        RootNode --> LeftNode
        RootNode --> RightNode
    end

    LeftNode -->|"1. schedule() picks leftmost node"| Core["CPU Core 0"]
    Core -->|"2. Process executes for time delta"| Decay["vruntime += delta * (NICE_0_LOAD / weight)"]
    Decay -->|"3. Reinsert into RB-Tree based on new vruntime"| CFS_Tree`,
    notes: "<strong>Virtual Runtime Fairness:</strong> Linux CFS maintains perfect fairness by tracking `vruntime`. High-priority tasks (low nice value) have greater weights, causing their `vruntime` to increase slowly, which keeps them toward the left of the tree for longer allocations."
  },
  semaphore_sync: {
    title: "4. Counting Semaphore Wait / Signal Mechanics",
    mermaid: `flowchart TD
    subgraph WaitOp ["sem_wait(S) / P(S)"]
        W1["Enter sem_wait()"] --> W2["Atomic Decrement: S.value = S.value - 1"]
        W2 --> W3{"Is S.value < 0?"}
        W3 -- "Yes" --> W4["Add calling thread to S.wait_queue<br/>Call sleep() -> State = BLOCKED"]
        W3 -- "No" --> W5["Enter Critical Section"]
    end

    subgraph SignalOp ["sem_post(S) / V(S)"]
        S1["Enter sem_post()"] --> S2["Atomic Increment: S.value = S.value + 1"]
        S2 --> S3{"Is S.value <= 0?"}
        S3 -- "Yes" --> S4["Remove Thread P from S.wait_queue<br/>Call wakeup(P) -> State = READY"]
        S3 -- "No" --> S5["Return / Continue"]
    end`,
    notes: "<strong>Race-Free Synchronization:</strong> Semaphore operations are executed atomically using hardware primitives like `LOCK CMPXCHG` or kernel spinlocks, preventing lost wakeups and guaranteeing mutual exclusion."
  },
  vfs_inode: {
    title: "5. Linux VFS File Descriptor to Inode Resolution",
    mermaid: `graph LR
    subgraph UserProc ["User Process (task_struct)"]
        FDTable["files_struct -> fd_array[]<br/>FD 0: stdin<br/>FD 1: stdout<br/>FD 3: target_file.txt"]
    end

    subgraph KernelVFS ["Virtual File System (VFS) Layer"]
        FileStruct["struct file<br/>• File offset (f_pos)<br/>• Access flags (O_RDWR)<br/>• struct dentry *f_dentry"]
        DentryStruct["struct dentry<br/>• File name: 'target_file.txt'<br/>• Directory Cache (dcache)<br/>• struct inode *d_inode"]
        InodeStruct["struct inode<br/>• Inode number: 409823<br/>• File permissions & size<br/>• Direct / Indirect Block Pointers"]
    end

    FDTable -->|"Index FD 3"| FileStruct
    FileStruct -->|"f_dentry"| DentryStruct
    DentryStruct -->|"d_inode"| InodeStruct
    InodeStruct -->|"Disk Block Extents"| Storage["Physical Storage Blocks (Ext4 / NVMe)"]`,
    notes: "<strong>VFS Abstraction:</strong> File descriptors are local process table indexes that point to global VFS `struct file` objects, decoupling user applications from physical disk layouts."
  }
};

function switchTab(tabId) {
  // Update Nav Buttons
  document.querySelectorAll('.nav-tab').forEach(btn => {
    btn.classList.remove('active', 'text-cyan-400', 'bg-slate-700/70', 'shadow-sm');
    btn.classList.add('text-slate-400');
  });

  const activeBtn = document.getElementById(`nav-cpu`); // fallback
  const targetBtn = document.getElementById(`nav-${tabId}`);
  if (targetBtn) {
    targetBtn.classList.add('active', 'text-cyan-400', 'bg-slate-700/70', 'shadow-sm');
    targetBtn.classList.remove('text-slate-400');
  }

  // Update Tab Contents
  document.querySelectorAll('.tab-content').forEach(section => {
    section.classList.add('hidden');
  });

  const activeSection = document.getElementById(`tab-${tabId}`);
  if (activeSection) {
    activeSection.classList.remove('hidden');
  }

  // Trigger special initializers if needed
  if (tabId === 'flowcharts') {
    renderSelectedFlowchart();
  } else if (tabId === 'deadlock' && typeof ragNetwork !== 'undefined' && ragNetwork) {
    setTimeout(() => ragNetwork.fit(), 100);
  }

  if (window.lucide) {
    lucide.createIcons();
  }
}

async function renderSelectedFlowchart() {
  const picker = document.getElementById('flowchart-picker');
  const target = document.getElementById('mermaid-target');
  const titleEl = document.getElementById('flowchart-title');
  const notesEl = document.getElementById('flowchart-notes');
  if (!picker || !target) return;

  const key = picker.value;
  const item = flowchartGallery[key] || flowchartGallery.syscall;

  titleEl.innerHTML = `<i data-lucide="git-branch" class="w-5 h-5 text-cyan-400"></i><span>${item.title}</span>`;
  notesEl.innerHTML = item.notes;

  target.removeAttribute('data-processed');
  target.innerHTML = item.mermaid;

  try {
    await mermaid.run({ nodes: [target] });
  } catch (err) {
    console.error('Mermaid render error:', err);
  }

  if (window.lucide) lucide.createIcons();
}

window.addEventListener('DOMContentLoaded', () => {
  if (window.lucide) lucide.createIcons();
});
