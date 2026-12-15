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

const CLEARANCE_LABELS = {
  C: "C — Rešen slučaj",
  N: "N — Nerešen slučaj",
  O: "O — Drugi ishod",
  NaN: "NaN — Bez oznake",
  9: "9 — Nevažeća oznaka",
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

function renderTuningComparison(data) {
  const container = document.getElementById("tuning-comparison");
  const t = data.tuning_and_test_evaluation;
  if (!container || !t) return;

  const pre = t.pre_vs_post_cv.pre_tuning;
  const post = t.pre_vs_post_cv.post_tuning;
  const test = t.test_evaluation;

  container.setAttribute(
    "style",
    "display:flex;flex-direction:column;gap:8px;padding:10px 14px;margin-bottom:10px;background:#1e293b;border:1px solid #334155;border-radius:8px;color:#e2e8f0;font-size:11px;"
  );

  const panelBase =
    "background:#0f172a;border:1px solid #334155;border-radius:6px;padding:8px 10px;display:flex;flex-direction:column;gap:2px;min-width:0;";
  const panelBest =
    "background:#0f172a;border:1px solid #38bdf8;border-radius:6px;padding:8px 10px;display:flex;flex-direction:column;gap:2px;min-width:0;";
  const rowTop =
    "display:flex;justify-content:space-between;align-items:center;font-size:10px;color:#94a3b8;";
  const valStyle =
    "font-size:15px;font-weight:700;color:#38bdf8;line-height:1.25;font-variant-numeric:tabular-nums;";
  const metaStyle =
    "display:flex;justify-content:space-between;gap:8px;margin-top:4px;padding-top:4px;border-top:1px solid #1e293b;font-size:10px;color:#cbd5e1;font-variant-numeric:tabular-nums;";

  container.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
      <div>
        <div style="font-size:9px;text-transform:uppercase;letter-spacing:0.04em;color:#94a3b8;">${t.model} · ${t.cv_strategy}</div>
        <div style="font-size:12px;font-weight:600;color:#f1f5f9;">Poređenje PRE vs. POSLE podešavanja</div>
      </div>
      <div style="font-size:10px;background:rgba(52,211,153,0.14);border:1px solid rgba(52,211,153,0.4);color:#e2e8f0;border-radius:999px;padding:2px 8px;">
        Test PR-AUC: <strong>${test.pr_auc.toFixed(4)}</strong>
      </div>
    </div>

    <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;">
      <div style="${panelBase}">
        <div style="${rowTop}">
          <span style="font-weight:600;color:#e2e8f0;">PRE tuning</span>
          <span>${pre.elapsed_seconds} s</span>
        </div>
        <div style="${valStyle}">${pre.cv_pr_auc_mean.toFixed(4)} <span style="font-size:10px;font-weight:400;color:#94a3b8;">± ${pre.cv_pr_auc_std.toFixed(4)}</span></div>
        <div style="font-size:9px;color:#94a3b8;">5-fold CV PR-AUC</div>
        <div style="${metaStyle}">
          <span>Train: <strong style="color:#f1f5f9;">${pre.train_pr_auc.toFixed(4)}</strong></span>
          <span>Δ (Train−CV): <strong style="color:#f1f5f9;">${pre.train_minus_cv.toFixed(4)}</strong></span>
        </div>
      </div>

      <div style="${panelBest}">
        <div style="${rowTop}">
          <span style="font-weight:600;color:#38bdf8;">POSLE tuning</span>
          <span>${post.search_elapsed_seconds} s</span>
        </div>
        <div style="${valStyle}">${post.cv_pr_auc_mean.toFixed(4)} <span style="font-size:10px;font-weight:400;color:#94a3b8;">± ${post.cv_pr_auc_std.toFixed(4)}</span></div>
        <div style="font-size:9px;color:#94a3b8;">5-fold CV PR-AUC</div>
        <div style="${metaStyle}">
          <span>Train: <strong style="color:#f1f5f9;">${post.train_pr_auc.toFixed(4)}</strong></span>
          <span>Δ (Train−CV): <strong style="color:#f1f5f9;">${post.train_minus_cv.toFixed(4)}</strong></span>
        </div>
      </div>
    </div>

    <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:10px;color:#94a3b8;padding-top:4px;border-top:1px solid #334155;font-variant-numeric:tabular-nums;">
      <span>X_test (prag ${test.threshold}): <strong style="color:#e2e8f0;">F1 ${test.f1_score.toFixed(4)}</strong> · <strong style="color:#e2e8f0;">Prec ${test.precision.toFixed(4)}</strong> · <strong style="color:#e2e8f0;">Rec ${test.recall.toFixed(4)}</strong> · <strong style="color:#e2e8f0;">Acc ${test.accuracy.toFixed(4)}</strong></span>
      <span>ROC-AUC: <strong style="color:#e2e8f0;">${test.roc_auc.toFixed(4)}</strong></span>
    </div>
  `;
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
      labels: statusEntries.map(([k]) => CLEARANCE_LABELS[k] || `${k} — Ostala oznaka`),
      datasets: [
        {
          data: statusEntries.map(([, v]) => v),
          backgroundColor: ["#3b82f6", "#64748b", "#34d399", "#fbbf24", "#f87171"],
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

  // 6 & 7: Analiza vremena do rešenja (Time-to-Clear)
  const ttc = data.time_to_clear_feature_importance;
  if (ttc) {
    const topPerm = ttc.permutation_importance_mae_hours.slice(0, 10);
    new Chart(document.getElementById("permImportanceChart"), {
      type: "bar",
      data: {
        labels: topPerm.map((d) => d.atribut),
        datasets: [
          {
            label: "Porast MAE (sati)",
            data: topPerm.map((d) => Number(d.porast_mae_sati_mean.toFixed(2))),
            backgroundColor: topPerm.map((d) =>
              d.porast_mae_sati_mean > 1.0 ? "#34d399" : "#38bdf8"
            ),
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

    const spearman = ttc.spearman_correlation;
    new Chart(document.getElementById("spearmanChart"), {
      type: "bar",
      data: {
        labels: spearman.map((d) => d.atribut),
        datasets: [
          {
            label: "Spearman r",
            data: spearman.map((d) => Number(d.spearman_r.toFixed(3))),
            backgroundColor: spearman.map((d) =>
              d.spearman_r >= 0 ? "#38bdf8" : "#f87171"
            ),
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
}

async function init() {
  try {
    const res = await fetch(`./summary.json?v=${Date.now()}`);
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} pri učitavanju summary.json`);
    }
    const data = await res.json();
    renderKpis(data);
    renderTuningComparison(data);
    renderCharts(data);
    const heatmapData =
      data.time_to_clear_feature_importance?.spearman_heatmap ||
      data.dimensionality_reduction?.spearman_heatmap;
    renderSpearmanHeatmap(heatmapData);
  } catch (err) {
    showError(`${err.message} — pokreni python -m http.server 8000 u root folderu.`);
  }
}

function renderSpearmanHeatmap(heatmapData) {
  const container = document.getElementById("spearman-heatmap-container");
  if (!container) return;

  if (!heatmapData || !Array.isArray(heatmapData.labels) || !Array.isArray(heatmapData.matrix)) {
    container.innerHTML = `<div style="color:#94a3b8;font-size:11px;">Nema podataka za Spearman heatmap u summary.json.</div>`;
    return;
  }

  const { labels, matrix } = heatmapData;
  const n = labels.length;

  let html = `<div class="heatmap-grid" style="grid-template-columns: 115px repeat(${n}, minmax(42px, 1fr));">`;
  html += `<div class="hm-corner"></div>`;
  for (const col of labels) {
    html += `<div class="hm-col-label" title="${col}">${col}</div>`;
  }

  for (let i = 0; i < n; i++) {
    html += `<div class="hm-row-label" title="${labels[i]}">${labels[i]}</div>`;
    for (let j = 0; j < n; j++) {
      const raw = matrix[i]?.[j];
      const val = Number.isFinite(Number(raw)) ? Number(raw) : 0;
      const absVal = Math.min(Math.abs(val), 1);
      const bg =
        val >= 0
          ? `rgba(56, 189, 248, ${(0.12 + absVal * 0.78).toFixed(2)})`
          : `rgba(248, 113, 113, ${(0.12 + absVal * 0.78).toFixed(2)})`;
      const textColor = absVal > 0.55 ? "#08111e" : "#e2e8f0";
      html += `<div class="hm-cell" style="background:${bg};color:${textColor};" title="${labels[i]} vs ${labels[j]}: ${val.toFixed(2)}">${val.toFixed(2)}</div>`;
    }
  }

  html += `</div>`;
  container.innerHTML = html;
}

init();