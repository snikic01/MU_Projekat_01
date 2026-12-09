Chart.defaults.color = "#cbd5e1";
Chart.defaults.borderColor = "#334155";
Chart.defaults.font.size = 10;

const commonOpts = {
  responsive: true,
  maintainAspectRatio: false,
  animation: false,
  plugins: {
    legend: {
      labels: { boxWidth: 10, padding: 6, font: { size: 10 } },
    },
  },
};

function showError(msg) {
  const box = document.getElementById("error-box");
  box.style.display = "block";
  box.textContent = msg;
}

function renderKpis(data) {
  const best = data.models[0];
  const kpis = [
    {
      label: "Sirovi CSV",
      val: data.dataset_info.total_rows.toLocaleString("sr-RS"),
      sub: `${data.dataset_info.total_cols} kolona (2003–2026)`,
    },
    {
      label: "Trening (80%)",
      val: data.funnel[3].rows.toLocaleString("sr-RS"),
      sub: "2024–2026 • C / N / O",
    },
    {
      label: "Balans klasa",
      val: `${data.dataset_info.train_pos_pct}% / ${data.dataset_info.train_neg_pct}%`,
      sub: "Rešeno (1) vs. Nerešeno (0)",
    },
    {
      label: "Najbolji PR-AUC",
      val: best.cv_pr_auc_mean.toFixed(4),
      sub: `${best.model} (±${best.cv_pr_auc_std.toFixed(4)})`,
    },
  ];

  document.getElementById("kpis").innerHTML = kpis
    .map(
      (k) => `
      <div class="kpi">
        <div class="label">${k.label}</div>
        <div class="val">${k.val}</div>
        <div class="sub">${k.sub}</div>
      </div>
    `
    )
    .join("");
}

function renderCharts(data) {
  new Chart(document.getElementById("funnelChart"), {
    type: "bar",
    data: {
      labels: data.funnel.map((d) => d.stage),
      datasets: [
        {
          data: data.funnel.map((d) => d.rows),
          backgroundColor: "#38bdf8",
          borderRadius: 4,
        },
      ],
    },
    options: {
      ...commonOpts,
      indexAxis: "y",
      plugins: { legend: { display: false } },
      scales: { x: { ticks: { maxTicksLimit: 4 } } },
    },
  });

  const statusEntries = Object.entries(data.raw_clearance_status);
  new Chart(document.getElementById("statusChart"), {
    type: "doughnut",
    data: {
      labels: statusEntries.map(([k]) => k),
      datasets: [
        {
          data: statusEntries.map(([, v]) => v),
          backgroundColor: ["#3b82f6", "#64748b", "#34d399", "#fbbf24"],
        },
      ],
    },
    options: {
      ...commonOpts,
      cutout: "58%",
      plugins: {
        legend: { position: "right", labels: { boxWidth: 10, padding: 6, font: { size: 10 } } },
      },
    },
  });

  new Chart(document.getElementById("modelsChart"), {
    type: "bar",
    data: {
      labels: data.models.map((m) => m.model),
      datasets: [
        {
          data: data.models.map((m) => m.cv_pr_auc_mean),
          backgroundColor: data.models.map((_, idx) => (idx === 0 ? "#34d399" : "#38bdf8")),
          borderRadius: 4,
        },
      ],
    },
    options: {
      ...commonOpts,
      indexAxis: "y",
      plugins: { legend: { display: false } },
      scales: { x: { min: 0, max: 1, ticks: { maxTicksLimit: 5 } } },
    },
  });

  new Chart(document.getElementById("hourlyChart"), {
    type: "line",
    data: {
      labels: data.hourly_clearance.map((h) => `${h.hour}h`),
      datasets: [
        {
          label: "Rešenost %",
          data: data.hourly_clearance.map((h) => h.rate_pct),
          borderColor: "#fbbf24",
          backgroundColor: "rgba(251, 191, 36, 0.14)",
          borderWidth: 1.5,
          pointRadius: 2,
          fill: true,
          tension: 0.3,
        },
      ],
    },
    options: {
      ...commonOpts,
      plugins: { legend: { display: false } },
    },
  });

  new Chart(document.getElementById("locationChart"), {
    type: "bar",
    data: {
      labels: data.top_locations.map((l) => l["Location Type"].split(" / ")[0]),
      datasets: [
        {
          data: data.top_locations.map((l) => l.rate_pct),
          backgroundColor: "#34d399",
          borderRadius: 4,
        },
      ],
    },
    options: {
      ...commonOpts,
      indexAxis: "y",
      plugins: { legend: { display: false } },
      scales: { x: { ticks: { maxTicksLimit: 5 } } },
    },
  });
}

async function init() {
  try {
    const res = await fetch("./summary.json");
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} pri učitavanju summary.json`);
    }
    const data = await res.json();
    renderKpis(data);
    renderCharts(data);
  } catch (err) {
    showError(`${err.message} — pokreni python -m http.server 8000 u root folderu.`);
  }
}

init();