# 🖥️ OS KernelLab: Interactive OS Principles & Visualizer

An interactive, visual Operating System principles tutor and simulation lab based on standard curricula (**Silberschatz, Tanenbaum, OSTEP**).

---

## 🚀 Key Modules & Features

### 1. ⏱️ Interactive CPU Scheduling & Gantt Visualizer
- **Algorithms**: FCFS, SJF (Non-preemptive), SRTF (Preemptive Shortest Remaining Time First), Round Robin (custom time quantum & context switch overhead), Priority (Preemptive & Non-preemptive).
- **Dynamic Gantt Chart**: Color-coded execution timeline with hover tooltips and time markers.
- **Computed Metrics**: Average Turnaround Time ($T_{TAT}$), Average Waiting Time ($T_W$), Average Response Time ($T_R$), CPU Utilization %, and Throughput.
- **State Transition Matrix**: Live execution trace with event triggers, ready queue states, remaining bursts, and CPU privilege modes.

### 2. 🔀 Deadlock, Chain Flow Detection & Resource Allocation Graphs (RAG)
- **Interactive Graph Canvas**: Dynamic Vis.js network visualization representing Processes ($P_i$) and Resources ($R_j$) with assignment and request edges.
- **Tarjan's DFS Cycle Detection**: Discover circular hold-and-wait dependency chains with animated glowing alerts and exact cycle path diagnosis ($P_1 \to R_1 \to P_2 \to R_2 \to P_1$).
- **Banker's Algorithm Solver**: Safe state evaluation with Allocation, Max, Need ($N = M - A$), and Available vector traces.

### 3. 🔄 Process Lifecycle & PCB Inspector
- **5-State Process Machine**: Real-time simulation of `NEW`, `READY`, `RUNNING`, `WAITING`, and `TERMINATED` states.
- **Task Struct & Hardware Registers**: Live inspector tracking simulated `RIP`, `RSP`, `CR3` page table pointer, PID, and User (Ring 3) vs Kernel (Ring 0) execution.

### 4. 🧠 Virtual Memory, Multi-Level Paging & TLB Translation
- **Address Translation Calculator**: Split 32/64-bit virtual addresses into Virtual Page Number (VPN) and 12-bit Page Offset ($d$).
- **TLB Hit/Miss Evaluation**: Hardware penalty simulation (+1 ns vs +100 ns page table walk).
- **Page Replacement Simulator**: Step-by-step frame allocation trace comparing **FIFO**, **LRU**, and **Optimal (OPT)** with page fault rates.

### 5. 📊 Curated Colorful Flowcharts (Mermaid.js)
- Dual-Mode System Call Trap (`Ring 3 -> Ring 0 -> Ring 3`).
- 7-State Process Lifecycle with Swapping & Backing Store.
- Linux CFS Scheduler Red-Black Tree Runqueue.
- Counting Semaphore Wait / Signal Synchronization.
- Linux VFS File Descriptor to Inode Resolution.

### 6. 📝 Diagnostic Knowledge Check & Quiz Center
- Multi-topic scenario questions with instant feedback, scoring, and expandable technical diagnostics.

---

## 🛠️ Project Structure

```
operating_system/
├── index.html                  # Single-page visualizer application
├── README.md                   # Project documentation
├── css/
│   └── style.css               # Dark theme, glow animations, and custom scrollbars
└── js/
    ├── app.js                  # App controller & Mermaid flowchart gallery
    ├── cpu-scheduler.js        # CPU scheduling & Gantt chart engine
    ├── deadlock-rag.js         # RAG topology, cycle detection & Banker's algorithm
    ├── process-lifecycle.js    # 5-State model and PCB register inspector
    ├── memory-paging.js        # Address translation & page replacement algorithms
    └── quizzes.js              # Diagnostic quiz engine
```

---

## 💻 Running Locally

### Option 1: Direct File
Simply open `index.html` in any modern web browser.

### Option 2: Local HTTP Server
```bash
python -m http.server 8000
```
Then visit `http://localhost:8000`.

---

## 📜 License
MIT License. Built for Computer Science students and Operating Systems educators.
