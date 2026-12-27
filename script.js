const RATES = {
  ZAR: { symbol: "R", rate: 1 },
  USD: { symbol: "$", rate: 0.055 },
  GBP: { symbol: "£", rate: 0.043 }
};

const CODE_SAMPLES = {
  html: {
    name: "index.html",
    code: `<section class="catalogue" data-brand="4evercharmed">\n  <header><h1>Prices where buyers look.</h1></header>\n  <ul id="grid" data-filter="all"></ul>\n</section>`,
    tag: "4EVERCHARMED",
    title: "Prices right where people look.",
    desc: "No heavy builder scripts sitting on top of your photos when someone opens the link on mobile data."
  },
  css: {
    name: "style.css",
    code: `.catalogue {\n  background: #0D1110;\n  color: #F3F2EE;\n  border-top: 1px solid rgba(243,242,238,.14);\n  transition: border-color .25s cubic-bezier(.22,1,.36,1);\n}`,
    tag: "TYPE & HAIRLINES",
    title: "Readable outside, not just in Figma.",
    desc: "Fluid clamp() sizing and dark contrast so product names stay legible in daylight."
  },
  js: {
    name: "script.js",
    code: `grid.addEventListener("click", (e) => {\n  const item = e.target.closest("[data-sku]");\n  if (!item) return;\n  openOrderDrawer(item.dataset.sku);\n});`,
    tag: "VANILLA JS",
    title: "Fast filters, no extra plugins.",
    desc: "A few lines of delegated JS handle variants, currencies, and WhatsApp briefs."
  }
};

let curr = "ZAR";
const extras = new Map();
let activeFile = "html";
let typeTimer = null;

const fmt = (zar, suffix = "") => {
  const r = RATES[curr];
  return `${r.symbol}${Math.round(Number(zar) * r.rate).toLocaleString("en-ZA")}${suffix}`;
};

function typeSnippet(key) {
  activeFile = key;
  const sample = CODE_SAMPLES[key];
  const block = document.getElementById("codeStream");
  const filename = document.getElementById("codeFilename");
  const stage = document.getElementById("renderStage");

  filename.textContent = sample.name;
  stage.innerHTML = `
    <span class="mono" style="color: var(--sage);">${sample.tag}</span>
    <h3 class="serif">${sample.title}</h3>
    <p>${sample.desc}</p>
    <div class="render-foot mono"><span>JS: 4.2KB</span><span>CLS: 0.00</span></div>
  `;

  if (typeTimer) clearInterval(typeTimer);
  const full = sample.code;
  let i = 0;
  block.textContent = "";

  typeTimer = setInterval(() => {
    i += 3;
    block.textContent = full.slice(0, i);
    if (i >= full.length) {
      clearInterval(typeTimer);
      typeTimer = null;
    }
  }, 14);
}

document.querySelectorAll(".code-tabs button[data-file]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".code-tabs button[data-file]").forEach((b) => b.classList.toggle("is-on", b === btn));
    typeSnippet(btn.dataset.file);
  });
});

document.getElementById("replayCodeBtn").addEventListener("click", () => typeSnippet(activeFile));

document.querySelectorAll(".review-row").forEach((row) => {
  const activate = () => {
    document.querySelectorAll(".review-row").forEach((r) => r.classList.toggle("is-active", r === row));
    const status = document.getElementById("reviewStatus");
    if (status && row.dataset.detail) status.textContent = row.dataset.detail;
  };
  row.addEventListener("mouseenter", activate);
  row.addEventListener("click", activate);
});

function buildMessage() {
  const name = document.getElementById("bName").value.trim() || "there";
  const brand = document.getElementById("bBrand").value.trim();
  const pkg = document.getElementById("bPkg").value;
  const notes = document.getElementById("bNotes").value.trim();
  const extraList = Array.from(extras.keys());
  return [
    `Hey Aura Web Studio, I'm ${name}${brand ? ` (${brand})` : ""}.`,
    `Looking at: ${pkg}`,
    extraList.length ? `Add-ons: ${extraList.join(", ")}` : null,
    notes ? `Notes: ${notes}` : null
  ].filter(Boolean).join("\n");
}

function syncPrices() {
  document.querySelectorAll(".rate-price[data-zar]").forEach((el) => {
    el.textContent = fmt(el.dataset.zar);
  });
  document.querySelectorAll(".extra-btn[data-zar]").forEach((btn) => {
    const suffix = btn.dataset.suffix || "";
    btn.textContent = `+ ${btn.dataset.extra} (${fmt(btn.dataset.zar, suffix)})`;
  });
  syncBrief();
}

function syncBrief() {
  const sel = document.getElementById("bPkg");
  const opt = sel.options[sel.selectedIndex];
  const pkgZar = Number(opt.dataset.zar || 0);
  let extraZar = 0;
  const extraNames = [];
  extras.forEach((zar, name) => {
    extraZar += zar;
    extraNames.push(name);
  });

  document.querySelectorAll(".rate-row").forEach((row) => {
    row.classList.toggle("is-picked", row.dataset.pkg === opt.value);
  });

  const totalLabel = extraNames.length
    ? `Est. ${fmt(pkgZar + extraZar)} + ${extraNames.join(", ")}`
    : `Est. ${fmt(pkgZar)}`;
  document.getElementById("bTotal").textContent = totalLabel;
  document.getElementById("briefPreview").textContent = buildMessage();
}

document.querySelectorAll(".curr button").forEach((btn) => {
  btn.addEventListener("click", () => {
    curr = btn.dataset.curr;
    document.querySelectorAll(".curr button").forEach((b) => b.classList.toggle("is-on", b === btn));
    syncPrices();
  });
});

document.querySelectorAll(".filters button").forEach((btn) => {
  btn.addEventListener("click", () => {
    const cat = btn.dataset.filter;
    document.querySelectorAll(".filters button").forEach((b) => b.classList.toggle("is-on", b === btn));
    let firstVisible = null;
    document.querySelectorAll(".index-row").forEach((row) => {
      const show = cat === "all" || row.dataset.cat === cat;
      row.classList.toggle("is-hidden", !show);
      if (show && !firstVisible) firstVisible = row;
    });
    if (firstVisible) {
      document.querySelectorAll(".index-row").forEach((r) => r.classList.remove("is-active"));
      firstVisible.classList.add("is-active");
      document.getElementById("workMeta").textContent = firstVisible.dataset.meta;
      document.getElementById("workNote").textContent = firstVisible.dataset.note;
    }
  });
});

document.querySelectorAll(".rate-row").forEach((row) => {
  const pick = () => {
    document.getElementById("bPkg").value = row.dataset.pkg;
    syncBrief();
    document.getElementById("brief").scrollIntoView({ behavior: "smooth" });
  };
  row.addEventListener("click", pick);
  row.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      pick();
    }
  });
});

document.querySelectorAll(".extra-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const name = btn.dataset.extra;
    const zar = Number(btn.dataset.zar || 0);
    if (extras.has(name)) {
      extras.delete(name);
      btn.classList.remove("is-on");
    } else {
      extras.set(name, zar);
      btn.classList.add("is-on");
    }
    syncBrief();
  });
});

document.querySelectorAll(".index-row").forEach((row) => {
  row.addEventListener("mouseenter", () => {
    document.querySelectorAll(".index-row").forEach((r) => r.classList.remove("is-active"));
    row.classList.add("is-active");
    document.getElementById("workMeta").textContent = row.dataset.meta;
    document.getElementById("workNote").textContent = row.dataset.note;
  });
});

["bName", "bBrand", "bPkg", "bNotes"].forEach((id) => {
  document.getElementById(id).addEventListener("input", syncBrief);
  document.getElementById(id).addEventListener("change", syncBrief);
});

async function copyText(text, btn, doneLabel) {
  try {
    await navigator.clipboard.writeText(text);
    const old = btn.textContent;
    btn.textContent = doneLabel;
    setTimeout(() => (btn.textContent = old), 1400);
  } catch (_) {}
}

document.getElementById("copyEmailBtn").addEventListener("click", (e) => {
  copyText("studio@aurawebstudio.co.za", e.currentTarget, "Copied");
});

document.getElementById("copyBtn").addEventListener("click", (e) => {
  copyText(buildMessage(), e.currentTarget, "Copied");
});

document.getElementById("briefForm").addEventListener("submit", (e) => {
  e.preventDefault();
  window.open(`https://wa.me/?text=${encodeURIComponent(buildMessage())}`, "_blank", "noopener");
});

/* Pointer glow, 3D tilt, shimmer, and magnetic pull */
const finePointer = window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches;
if (finePointer) {
  window.addEventListener("mousemove", (e) => {
    document.body.style.setProperty("--mx", `${e.clientX}px`);
    document.body.style.setProperty("--my", `${e.clientY + window.scrollY}px`);
    document.body.style.setProperty("--cx", `${e.clientX}px`);
    document.body.style.setProperty("--cy", `${e.clientY}px`);
  }, { passive: true });

  document.querySelectorAll(".tilt-card").forEach((card) => {
    const maxTilt = card.classList.contains("rate-row") || card.classList.contains("review-row") ? 2.2 : 4.2;
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      card.style.setProperty("--rx", `${((0.5 - py) * maxTilt).toFixed(2)}deg`);
      card.style.setProperty("--ry", `${((px - 0.5) * maxTilt).toFixed(2)}deg`);
      card.style.setProperty("--sx", `${(px * 100).toFixed(1)}%`);
      card.style.setProperty("--sy", `${(py * 100).toFixed(1)}%`);
    });
    card.addEventListener("mouseleave", () => {
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
    });
  });

  document.querySelectorAll(".magnetic").forEach((el) => {
    el.addEventListener("mousemove", (e) => {
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) * 0.14;
      const dy = (e.clientY - (r.top + r.height / 2)) * 0.14;
      el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    });
    el.addEventListener("mouseleave", () => {
      el.style.transform = "";
    });
  });
}

/* Scroll reveal & subtle masthead parallax */
const reveals = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });
  reveals.forEach((el) => io.observe(el));
} else {
  reveals.forEach((el) => el.classList.add("is-in"));
}

const bar = document.getElementById("hairlineProgress");
const mastH1 = document.querySelector(".mast h1");
window.addEventListener("scroll", () => {
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  bar.style.width = `${max > 0 ? Math.min(100, (y / max) * 100) : 0}%`;
  if (mastH1 && finePointer) {
    mastH1.style.setProperty("--py-drift", `${Math.min(28, y * 0.08).toFixed(1)}px`);
  }
}, { passive: true });

function tickClock() {
  const el = document.getElementById("clock");
  if (!el) return;
  try {
    const t = new Intl.DateTimeFormat("en-ZA", {
      timeZone: "Africa/Johannesburg",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    }).format(new Date());
    el.textContent = `CPT ${t}`;
  } catch (_) {}
}
tickClock();
setInterval(tickClock, 30000);

syncPrices();
typeSnippet("html");
