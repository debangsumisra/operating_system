/**
 * Diagnostic Knowledge Check Quiz Engine
 * Multi-topic OS exam questions with architectural diagnostics and instant feedback.
 */

const quizData = [
  {
    id: 1,
    topic: "Dual-Mode Architecture & Traps",
    question: "When a user-space application invokes a blocking system call like read(), what sequence of hardware and OS events occurs?",
    options: {
      A: "The CPU executes a software interrupt/trap instruction, switches the mode bit to 0 (Kernel Mode), switches to the process's kernel stack, and invokes the kernel system call dispatcher.",
      B: "The CPU halts execution until the disk controller finishes loading data directly into the user stack.",
      C: "The OS shuts down the MMU translation and executes in physical addressing mode.",
      D: "The kernel raises a hardware exception and immediately delivers a SIGSEGV signal to terminate the calling thread."
    },
    answer: "A",
    explanation: "Executing a system call triggers a trap (e.g., `syscall` or `int 0x80`). The CPU hardware switches privilege from Ring 3 (User) to Ring 0 (Kernel), loads the designated kernel stack pointer to prevent user stack exploits, and branches to `entry_SYSCALL_64` to index into the `sys_call_table`."
  },
  {
    id: 2,
    topic: "Deadlock & Resource Allocation",
    question: "Which of the following is an accurate statement regarding cycles in a Resource Allocation Graph (RAG)?",
    options: {
      A: "A cycle in a RAG always implies a deadlock, regardless of the number of resource instances.",
      B: "If every resource type in the RAG has only a single instance, the existence of a cycle is both a necessary and sufficient condition for a deadlock.",
      C: "Deadlock can occur in a system even if the RAG contains no directed cycles.",
      D: "The Banker's Algorithm uses cycle detection on the RAG to avoid deadlocks."
    },
    answer: "B",
    explanation: "If every resource has strictly 1 unit, a cycle represents a closed hold-and-wait dependency loop from which no process can escape, making a cycle necessary and sufficient for deadlock. If multi-instance resources exist, a cycle is only a necessary condition, not sufficient (as other unheld instances could break the loop)."
  },
  {
    id: 3,
    topic: "CPU Scheduling & Starvation",
    question: "Why is Shortest Remaining Time First (SRTF) theoretically optimal for minimizing Average Waiting Time, yet rarely implemented directly in pure form in general-purpose OS kernels?",
    options: {
      A: "It requires future knowledge of CPU burst lengths, which are generally impossible to know beforehand for arbitrary programs, and it is prone to starvation for long CPU-bound tasks.",
      B: "It does not support context switching or preemption.",
      C: "It degenerates into First-Come First-Served when priority aging is applied.",
      D: "It causes hardware cache thrashing by disabling TLB entries on every tick."
    },
    answer: "A",
    explanation: "SRTF requires precise advance knowledge of upcoming CPU burst times, which standard operating systems cannot know a priori. Furthermore, an infinite stream of short tasks will completely starve long CPU-bound processes. Modern OS kernels approximate this via feedback queues (MLFQ) and dynamic decay (CFS `vruntime`)."
  },
  {
    id: 4,
    topic: "Memory Management & Paging",
    question: "What is the primary motivation for implementing Multi-Level Page Tables in modern 64-bit architectures?",
    options: {
      A: "To accelerate TLB hit lookups by flattening hierarchical address spaces.",
      B: "To avoid allocating contiguous physical memory for vast regions of unused (sparse) virtual address space.",
      C: "To eliminate external fragmentation in physical RAM frames.",
      D: "To prevent the OS from ever encountering a Page Fault exception."
    },
    answer: "B",
    explanation: "A flat page table for a 64-bit or even 32-bit address space would require gigabytes or petabytes of memory per process. Hierarchical (multi-level) paging creates page table pages on demand; unmapped regions of the virtual address space simply have NULL entries in higher-level directories, saving immense amounts of physical RAM."
  }
];

let userAnswers = {};

function initQuiz() {
  renderQuiz();
}

function renderQuiz() {
  const container = document.getElementById('quiz-container');
  if (!container) return;

  container.innerHTML = '';

  quizData.forEach((q, idx) => {
    const isAnswered = userAnswers[q.id] !== undefined;
    const selected = userAnswers[q.id];
    const isCorrect = selected === q.answer;

    const qCard = document.createElement('div');
    qCard.className = 'bg-slate-900/80 p-6 rounded-2xl border border-slate-800 space-y-4';

    let optionsHtml = '<div class="space-y-2">';
    for (const [optKey, optVal] of Object.entries(q.options)) {
      let optClass = 'bg-slate-950 hover:bg-slate-800 text-slate-200 border-slate-800';
      if (isAnswered) {
        if (optKey === q.answer) {
          optClass = 'bg-emerald-950/60 border-emerald-500 text-emerald-300 font-semibold';
        } else if (optKey === selected && !isCorrect) {
          optClass = 'bg-rose-950/60 border-rose-500 text-rose-300 font-semibold';
        } else {
          optClass = 'bg-slate-950/40 opacity-50 border-slate-800 text-slate-400';
        }
      }

      optionsHtml += `
        <button onclick="handleOptionSelect(${q.id}, '${optKey}')" ${isAnswered ? 'disabled' : ''} class="w-full text-left p-3 rounded-xl border text-xs font-mono transition flex items-start space-x-3 ${optClass}">
          <span class="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-bold">${optKey}</span>
          <span class="leading-relaxed font-sans">${optVal}</span>
        </button>
      `;
    }
    optionsHtml += '</div>';

    let diagHtml = '';
    if (isAnswered) {
      diagHtml = `
        <div class="mt-4 p-4 rounded-xl border ${isCorrect ? 'border-emerald-500/40 bg-emerald-950/20' : 'border-rose-500/40 bg-rose-950/20'} space-y-2">
          <div class="flex items-center space-x-2">
            <span class="px-2 py-0.5 rounded text-[11px] font-mono font-bold ${isCorrect ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}">
              ${isCorrect ? 'CORRECT' : 'INCORRECT'}
            </span>
            <span class="text-xs font-bold text-slate-200">Correct Answer: Option ${q.answer}</span>
          </div>
          <p class="text-xs text-slate-300 leading-relaxed">${q.explanation}</p>
        </div>
      `;
    }

    qCard.innerHTML = `
      <div class="flex items-center justify-between border-b border-slate-800 pb-3">
        <span class="px-2.5 py-0.5 rounded text-[11px] font-mono font-bold bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
          QUESTION 0${idx + 1} • ${q.topic}
        </span>
      </div>
      <p class="text-sm font-semibold text-white leading-relaxed">${q.question}</p>
      ${optionsHtml}
      ${diagHtml}
    `;

    container.appendChild(qCard);
  });

  updateQuizScore();
}

function handleOptionSelect(qId, selectedOpt) {
  userAnswers[qId] = selectedOpt;
  renderQuiz();

  const total = quizData.length;
  const answered = Object.keys(userAnswers).length;
  const correct = Object.entries(userAnswers).filter(([id, ans]) => {
    const q = quizData.find(item => item.id === parseInt(id, 10));
    return q && q.answer === ans;
  }).length;

  if (answered === total && correct === total && window.confetti) {
    confetti({ particleCount: 100, spread: 80, origin: { y: 0.6 } });
  }
}

function updateQuizScore() {
  const scoreDisplay = document.getElementById('quiz-score-display');
  if (!scoreDisplay) return;

  const total = quizData.length;
  const correct = Object.entries(userAnswers).filter(([id, ans]) => {
    const q = quizData.find(item => item.id === parseInt(id, 10));
    return q && q.answer === ans;
  }).length;

  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
  scoreDisplay.innerText = `${correct} / ${total} (${pct}%)`;
}

function resetQuiz() {
  userAnswers = {};
  renderQuiz();
}

window.addEventListener('DOMContentLoaded', () => {
  initQuiz();
});
