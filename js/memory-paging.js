/**
 * Virtual Memory, Paging, TLB & Page Replacement Simulator
 */

// Simulated Page Table Mapping: VPN -> PFN
const simulatedPageTable = {
  0: 7,
  1: 2,
  2: 9,
  3: 12, // Page 3 -> Frame 12 (0x0C)
  4: 15,
  5: 1,
  6: 8
};

// Simulated Fast TLB Cache
const simulatedTLB = new Set([1, 3]); // Pages 1 and 3 are cached in TLB

function translateAddressFromInput() {
  const inputEl = document.getElementById('mem-virtual-addr');
  if (!inputEl) return;

  let rawVal = inputEl.value.trim();
  let vAddr = 0;

  if (rawVal.startsWith('0x') || rawVal.startsWith('0X')) {
    vAddr = parseInt(rawVal, 16);
  } else {
    vAddr = parseInt(rawVal, 10);
  }

  if (isNaN(vAddr) || vAddr < 0) {
    alert('Please enter a valid hexadecimal or decimal address (e.g., 0x00003F4A or 16202).');
    return;
  }

  const PAGE_SIZE = 4096; // 4 KB (12 bits)
  const offset = vAddr % PAGE_SIZE;
  const vpn = Math.floor(vAddr / PAGE_SIZE);

  // Update Split Display
  document.getElementById('mem-vpn').innerText = `0x${vpn.toString(16).toUpperCase().padStart(5, '0')} (Page ${vpn})`;
  document.getElementById('mem-offset').innerText = `0x${offset.toString(16).toUpperCase().padStart(3, '0')} (${offset})`;

  // Lookup in TLB and Page Table
  const isTLBHit = simulatedTLB.has(vpn);
  const frame = simulatedPageTable[vpn] !== undefined ? simulatedPageTable[vpn] : (vpn * 2 + 3) % 64;
  const pAddr = (frame * PAGE_SIZE) + offset;

  // Update Badge
  const tlbBadge = document.getElementById('tlb-badge');
  if (isTLBHit) {
    tlbBadge.className = 'px-2.5 py-1 rounded text-xs font-mono font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30';
    tlbBadge.innerText = 'TLB HIT (+1 ns latency)';
  } else {
    tlbBadge.className = 'px-2.5 py-1 rounded text-xs font-mono font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30';
    tlbBadge.innerText = 'TLB MISS -> Page Table Walk (+100 ns)';
  }

  // Update 3-Stage Boxes
  document.getElementById('mmu-step-va').innerText = `0x${vAddr.toString(16).toUpperCase().padStart(8, '0')}`;
  document.getElementById('mmu-step-pfn').innerText = `Frame # ${frame} (PFN 0x${frame.toString(16).toUpperCase().padStart(2, '0')})`;
  document.getElementById('mmu-step-pa').innerText = `0x${pAddr.toString(16).toUpperCase().padStart(8, '0')}`;
}

// -------------------------------------------------------------
// PAGE REPLACEMENT SIMULATION ENGINE
// -------------------------------------------------------------

function runPageReplacement(algo) {
  const refString = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3];
  const numFrames = 3;

  let frames = [];
  let pageFaults = 0;
  const history = []; // stores frame state per step and hit/miss

  if (algo === 'FIFO') {
    const queue = [];
    refString.forEach(page => {
      let isHit = frames.includes(page);
      if (!isHit) {
        pageFaults++;
        if (frames.length < numFrames) {
          frames.push(page);
          queue.push(page);
        } else {
          const victim = queue.shift();
          const victimIdx = frames.indexOf(victim);
          frames[victimIdx] = page;
          queue.push(page);
        }
      }
      history.push({ page, frames: [...frames], isHit });
    });
  } else if (algo === 'LRU') {
    const lastUsed = new Map();
    refString.forEach((page, time) => {
      let isHit = frames.includes(page);
      if (!isHit) {
        pageFaults++;
        if (frames.length < numFrames) {
          frames.push(page);
        } else {
          // Find least recently used
          let lruPage = frames[0];
          let minTime = Infinity;
          frames.forEach(f => {
            const t = lastUsed.get(f) !== undefined ? lastUsed.get(f) : -1;
            if (t < minTime) {
              minTime = t;
              lruPage = f;
            }
          });
          const victimIdx = frames.indexOf(lruPage);
          frames[victimIdx] = page;
        }
      }
      lastUsed.set(page, time);
      history.push({ page, frames: [...frames], isHit });
    });
  } else if (algo === 'OPT') {
    refString.forEach((page, idx) => {
      let isHit = frames.includes(page);
      if (!isHit) {
        pageFaults++;
        if (frames.length < numFrames) {
          frames.push(page);
        } else {
          // Find page not used for longest time in future
          let farthest = -1;
          let victimPage = frames[0];
          frames.forEach(f => {
            const nextIdx = refString.slice(idx + 1).indexOf(f);
            if (nextIdx === -1) {
              farthest = Infinity;
              victimPage = f;
            } else if (nextIdx > farthest && farthest !== Infinity) {
              farthest = nextIdx;
              victimPage = f;
            }
          });
          const victimIdx = frames.indexOf(victimPage);
          frames[victimIdx] = page;
        }
      }
      history.push({ page, frames: [...frames], isHit });
    });
  }

  renderPageRepTable(algo, refString, numFrames, history, pageFaults);
}

function renderPageRepTable(algo, refString, numFrames, history, pageFaults) {
  const container = document.getElementById('page-rep-table-container');
  if (!container) return;

  let html = `<div class="mb-2 text-xs font-mono flex items-center justify-between">
    <span class="text-cyan-400 font-bold">${algo} Algorithm (3 Frames)</span>
    <span class="text-rose-400 font-bold">Total Page Faults: ${pageFaults} / ${refString.length} (Miss Rate: ${((pageFaults / refString.length) * 100).toFixed(0)}%)</span>
  </div>`;

  html += `<table class="w-full text-center border-collapse text-xs font-mono">
    <thead>
      <tr class="bg-slate-900 text-slate-400 border-b border-slate-800">
        <th class="p-2 text-left">Ref Page</th>
        ${refString.map(p => `<th class="p-2 text-slate-200 font-bold">${p}</th>`).join('')}
      </tr>
    </thead>
    <tbody class="divide-y divide-slate-850">`;

  for (let f = 0; f < numFrames; f++) {
    html += `<tr><td class="p-2 text-left text-slate-500 font-bold">Frame ${f}</td>`;
    history.forEach(h => {
      const pageVal = h.frames[f] !== undefined ? h.frames[f] : '-';
      html += `<td class="p-2 ${h.frames[f] !== undefined ? 'text-slate-200' : 'text-slate-700'}">${pageVal}</td>`;
    });
    html += `</tr>`;
  }

  // Hit/Miss Row
  html += `<tr class="bg-slate-900/60 font-bold"><td class="p-2 text-left text-slate-400">Result</td>`;
  history.forEach(h => {
    if (h.isHit) {
      html += `<td class="p-2 text-emerald-400 font-bold">HIT</td>`;
    } else {
      html += `<td class="p-2 text-rose-400 font-bold">MISS</td>`;
    }
  });
  html += `</tr></tbody></table>`;

  container.innerHTML = html;
}

window.addEventListener('DOMContentLoaded', () => {
  translateAddressFromInput();
  runPageReplacement('LRU');
});
