const RATES = {
  ZAR: { symbol: "R", rate: 1 },
  USD: { symbol: "$", rate: 0.055 },
  GBP: { symbol: "£", rate: 0.043 }
};

let currency = "ZAR";
const selectedAddons = new Map();

function formatMoney(zarAmount, suffix = "") {
  const cfg = RATES[currency];
  const converted = Math.round(Number(zarAmount) * cfg.rate);
  return `${cfg.symbol}${converted.toLocaleString("en-ZA")}${suffix}`;
}

function updatePrices() {
  document.querySelectorAll("[data-zar]").forEach((el) => {
    const zar = Number(el.dataset.zar);
    if (!zar) return;
    const suffix = el.dataset.suffix || "";
    if (el.tagName === "OPTION") {
      el.textContent = `${el.value} — ${formatMoney(zar, suffix)}`;
    } else {
      el.textContent = formatMoney(zar, suffix);
    }
  });
  updateSummary();
}

function updateSummary() {
  const select = document.getElementById("packageSelect");
  const opt = select.options[select.selectedIndex];
  const pkgName = opt.value;
  const pkgZar = Number(opt.dataset.zar || 0);

  let addonZar = 0;
  const addonNames = [];
  selectedAddons.forEach((val, key) => {
    addonNames.push(key);
    addonZar += val.zar;
  });

  document.getElementById("summaryPkg").textContent = pkgName;
  document.getElementById("summaryAddons").textContent = addonNames.length ? addonNames.join(", ") : "None";
  document.getElementById("summaryTotal").textContent = formatMoney(pkgZar + addonZar);

  const name = document.getElementById("clientName").value.trim() || "there";
  const brand = document.getElementById("clientBrand").value.trim();
  const notes = document.getElementById("clientNotes").value.trim();

  const lines = [
    `Hi Aura Web Studio, I'm ${name}${brand ? ` (${brand})` : ""}.`,
    `Package: ${pkgName} (${formatMoney(pkgZar)})`,
    addonNames.length ? `Add-ons: ${addonNames.join(", ")}` : null,
    notes ? `Notes: ${notes}` : null
  ].filter(Boolean);

  document.getElementById("briefPreview").textContent = lines.join("\n");
}

document.querySelectorAll(".currency-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    currency = btn.dataset.currency;
    document.querySelectorAll(".currency-btn").forEach((b) => b.classList.toggle("is-active", b === btn));
    updatePrices();
  });
});

document.querySelectorAll(".select-pkg").forEach((btn) => {
  btn.addEventListener("click", () => {
    const select = document.getElementById("packageSelect");
    select.value = btn.dataset.name;
    updateSummary();
    document.getElementById("enquiry").scrollIntoView({ behavior: "smooth" });
  });
});

document.querySelectorAll(".toggle-addon").forEach((btn) => {
  btn.addEventListener("click", () => {
    const key = btn.dataset.name;
    const zar = Number(btn.dataset.zar || 0);
    if (selectedAddons.has(key)) {
      selectedAddons.delete(key);
      btn.classList.remove("btn-sage");
      btn.classList.add("btn-ghost-light");
    } else {
      selectedAddons.set(key, { zar });
      btn.classList.remove("btn-ghost-light");
      btn.classList.add("btn-sage");
    }
    updateSummary();
  });
});

const modes = {
  bespoke: {
    tag: "BESPOKE FRONTEND",
    title: "Zero bloat, fast on 4G.",
    desc: "Built around your actual offer, WhatsApp ordering, and clean mobile spacing—without heavy page-builder scripts.",
    metrics: [
      ["< 1.1s", "First load feel"],
      ["100%", "Layout control"],
      ["R0/mo", "Theme bloat"]
    ]
  },
  shopify: {
    tag: "SHOPIFY COMMERCE",
    title: "Stock, checkout, ready.",
    desc: "Collections, variant rules, local shipping rates, and clean handover notes so you can run sales without guessing.",
    metrics: [
      ["Live", "Inventory sync"],
      ["ZAR+", "Payment gateways"],
      ["1-on-1", "Store walkthrough"]
    ]
  }
};

document.querySelectorAll(".switch-pill").forEach((btn) => {
  btn.addEventListener("click", () => {
    const m = modes[btn.dataset.mode];
    const frame = document.getElementById("previewFrame");
    document.querySelectorAll(".switch-pill").forEach((b) => b.classList.toggle("is-active", b === btn));
    frame.classList.add("is-swapping");
    setTimeout(() => {
      document.getElementById("previewTag").textContent = m.tag;
      document.getElementById("previewTitle").textContent = m.title;
      document.getElementById("previewDesc").textContent = m.desc;
      document.getElementById("previewMetrics").innerHTML = m.metrics
        .map(([v, l]) => `<div class="metric-box"><strong>${v}</strong><span>${l}</span></div>`)
        .join("");
      frame.classList.remove("is-swapping");
    }, 160);
  });
});

["clientName", "clientBrand", "packageSelect", "clientNotes"].forEach((id) => {
  document.getElementById(id).addEventListener("input", updateSummary);
  document.getElementById(id).addEventListener("change", updateSummary);
});

document.getElementById("copyBriefBtn").addEventListener("click", async () => {
  const text = document.getElementById("briefPreview").textContent;
  try {
    await navigator.clipboard.writeText(text);
    const btn = document.getElementById("copyBriefBtn");
    const prev = btn.textContent;
    btn.textContent = "Copied";
    setTimeout(() => (btn.textContent = prev), 1400);
  } catch (_) {}
});

document.getElementById("enquiryForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const text = encodeURIComponent(document.getElementById("briefPreview").textContent);
  window.open(`https://wa.me/?text=${text}`, "_blank", "noopener");
});

/* Live Cape Town clock */
function updateClock() {
  const clock = document.getElementById("cptClock");
  if (!clock) return;
  try {
    const time = new Intl.DateTimeFormat("en-ZA", {
      timeZone: "Africa/Johannesburg",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    }).format(new Date());
    clock.textContent = `CPT ${time}`;
  } catch (_) {}
}
updateClock();
setInterval(updateClock, 30000);

/* Scroll progress hairline */
const progressBar = document.getElementById("scrollProgress");
window.addEventListener(
  "scroll",
  () => {
    if (!progressBar) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
    progressBar.style.width = `${Math.min(100, Math.max(0, pct)).toFixed(2)}%`;
  },
  { passive: true }
);

/* Smooth 3D card tilt, magnetic buttons, and cursor spotlight */
if (window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches) {
  document.querySelectorAll(".spotlight-zone").forEach((zone) => {
    zone.addEventListener("mousemove", (e) => {
      const r = zone.getBoundingClientRect();
      zone.style.setProperty("--mx", `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
      zone.style.setProperty("--my", `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
    });
  });

  document.querySelectorAll(".pkg-card, .work-card, .showcase, .addon-item").forEach((card) => {
    card.dataset.tilt = "true";
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${(-py * 5).toFixed(2)}deg) rotateY(${(px * 6).toFixed(2)}deg) translateY(-4px)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });

  document.querySelectorAll(".btn").forEach((btn) => {
    btn.addEventListener("mousemove", (e) => {
      const r = btn.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) * 0.16;
      const dy = (e.clientY - (r.top + r.height / 2)) * 0.16;
      btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    });
    btn.addEventListener("mouseleave", () => {
      btn.style.transform = "";
    });
  });
}

/* Scroll reveal */
const revealTargets = document.querySelectorAll("section .container > *");
revealTargets.forEach((el) => el.classList.add("reveal"));

if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  revealTargets.forEach((el) => io.observe(el));
} else {
  revealTargets.forEach((el) => el.classList.add("is-visible"));
}

updatePrices();
