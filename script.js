const STORAGE_KEY = "ecoshift_readings_v1";
const THEME_KEY = "ecoshift_theme_v1";
const MAINTENANCE_KEY = "ecoshift_maintenance_v1";
const AI_SETTINGS_KEY = "ecoshift_ai_settings_v1";
const DEFAULT_READINGS = [
  {
    truck: "A-041",
    position: "Mancal dianteiro",
    temperature: 42.3,
    timestamp: Date.now() - 500000,
  },
  {
    truck: "A-042",
    position: "Mancal dianteiro",
    temperature: 39.8,
    timestamp: Date.now() - 420000,
  },
  {
    truck: "B-018",
    position: "Mancal traseiro",
    temperature: 67.1,
    timestamp: Date.now() - 300000,
  },
  {
    truck: "B-019",
    position: "Mancal traseiro",
    temperature: 44.5,
    timestamp: Date.now() - 180000,
  },
  {
    truck: "C-007",
    position: "Mancal dianteiro",
    temperature: 88.6,
    timestamp: Date.now() - 50000,
  },
];

const rowContainer = document.querySelector(".mock-rows");
const chartContainer = document.querySelector(".mock-chart");
const actionCards = document.querySelectorAll(".action-card");
const panelStatus = document.getElementById("panel-status");
const form = document.getElementById("reading-form");
const submitButton = document.getElementById("submit-reading");
const exportButton = document.getElementById("export-readings");
const clearButton = document.getElementById("clear-readings");
const navLinks = document.querySelectorAll(".nav-link");
const themeToggle = document.getElementById("theme-toggle");
const routeLabel = document.getElementById("route-selected");
const railLines = document.querySelectorAll(".rail-line");
const railNodes = document.querySelectorAll(".rail-node");
const tripReportList = document.getElementById("trip-report-list");
const droneReportList = document.getElementById("drone-report-list");
const exportTripReport = document.getElementById("export-trip-report");
const openDroneReport = document.getElementById("open-drone-report");
const bearingIdInput = document.getElementById("bearing-id");
const bearingCurrentHoursInput = document.getElementById(
  "bearing-current-hours",
);
const bearingDesignLifeInput = document.getElementById("bearing-design-life");
const maintenanceDateInput = document.getElementById("maintenance-date");
const calcBearingHealthButton = document.getElementById("calc-bearing-health");
const clearMaintenanceScheduleButton = document.getElementById(
  "clear-maintenance-schedule",
);
const bearingMetrics = document.getElementById("bearing-metrics");
const bearingMaintStatus = document.getElementById("bearing-maint-status");
const maintenanceScheduleList = document.getElementById(
  "maintenance-schedule-list",
);
const aiMonitorToggle = document.getElementById("ai-monitor-toggle");
const aiModeSelect = document.getElementById("ai-mode");
const aiStatus = document.getElementById("ai-status");

const ROUTE_DATA = {
  norte: {
    label: "Norte",
    trips: [
      {
        id: "TRJ-311",
        trecho: "Norte - Leste",
        tempo: "2h14",
        status: "sem desvios",
        rolamentos: [
          { nome: "RM-01", temp: 63.2 },
          { nome: "RM-02", temp: 58.7 },
        ],
      },
      {
        id: "TRJ-325",
        trecho: "Norte - Hub",
        tempo: "1h46",
        status: "normal",
        rolamentos: [
          { nome: "RM-03", temp: 54.1 },
          { nome: "RM-04", temp: 49.8 },
        ],
      },
    ],
    drones: [
      {
        id: "DRN-091",
        alvo: "Km 118",
        risco: "baixo",
        observacao: "Desgaste superficial no trilho externo.",
      },
      {
        id: "DRN-094",
        alvo: "Km 123",
        risco: "moderado",
        observacao: "Inspecionar junta térmica em 24h.",
      },
    ],
  },
  central: {
    label: "Central",
    trips: [
      {
        id: "TRJ-198",
        trecho: "Hub - Norte",
        tempo: "59min",
        status: "normal",
        rolamentos: [
          { nome: "RM-05", temp: 47.6 },
          { nome: "RM-06", temp: 44.3 },
        ],
      },
      {
        id: "TRJ-201",
        trecho: "Hub - Leste",
        tempo: "1h03",
        status: "normal",
        rolamentos: [
          { nome: "RM-07", temp: 51.9 },
          { nome: "RM-08", temp: 46.7 },
        ],
      },
    ],
    drones: [
      {
        id: "DRN-072",
        alvo: "Km 76",
        risco: "baixo",
        observacao: "Canaleta limpa e sem obstruções.",
      },
      {
        id: "DRN-075",
        alvo: "Km 81",
        risco: "baixo",
        observacao: "Vibração dentro do padrão histórico.",
      },
    ],
  },
  sul: {
    label: "Sul",
    trips: [
      {
        id: "TRJ-404",
        trecho: "Hub - Sul",
        tempo: "2h29",
        status: "atenção em curva km 187",
        rolamentos: [
          { nome: "RM-09", temp: 72.4 },
          { nome: "RM-10", temp: 68.9 },
        ],
      },
      {
        id: "TRJ-409",
        trecho: "Sul - Norte",
        tempo: "2h11",
        status: "normal",
        rolamentos: [
          { nome: "RM-11", temp: 57.3 },
          { nome: "RM-12", temp: 53.5 },
        ],
      },
    ],
    drones: [
      {
        id: "DRN-142",
        alvo: "Km 204",
        risco: "moderado",
        observacao: "Ponto quente identificado em fixação lateral.",
      },
      {
        id: "DRN-143",
        alvo: "Km 207",
        risco: "alto",
        observacao: "Recomendado bloqueio parcial para inspeção física.",
      },
    ],
  },
};

let currentRoute = "norte";
let selectedDrone = null;
let maintenanceSchedule = loadMaintenanceSchedule();
let aiMonitorTimer = null;

function setTheme(theme) {
  const nextTheme = theme === "light" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", nextTheme);
  localStorage.setItem(THEME_KEY, nextTheme);

  if (themeToggle) {
    const nextLabel = nextTheme === "dark" ? "Modo claro" : "Modo escuro";
    themeToggle.textContent = nextLabel;
    themeToggle.setAttribute("aria-label", `Alternar tema (${nextLabel})`);
  }
}

function getInitialTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia("(prefers-color-scheme: light)").matches
    ? "light"
    : "dark";
}

function loadReadings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [...DEFAULT_READINGS];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0)
      return [...DEFAULT_READINGS];
    return parsed;
  } catch {
    return [...DEFAULT_READINGS];
  }
}

function loadMaintenanceSchedule() {
  try {
    const raw = localStorage.getItem(MAINTENANCE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

function loadAISettings() {
  const fallback = {
    enabled: true,
    mode: "predictive",
  };

  try {
    const raw = localStorage.getItem(AI_SETTINGS_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return {
      enabled: parsed.enabled !== false,
      mode: parsed.mode === "critical-only" ? "critical-only" : "predictive",
    };
  } catch {
    return fallback;
  }
}

function saveAISettings(settings) {
  localStorage.setItem(AI_SETTINGS_KEY, JSON.stringify(settings));
}

function saveMaintenanceSchedule(schedule) {
  localStorage.setItem(MAINTENANCE_KEY, JSON.stringify(schedule));
}

function saveReadings(readings) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(readings));
}

function getLevel(temp) {
  if (temp >= 80) return "crit";
  if (temp >= 60) return "warn";
  return "ok";
}

function levelLabel(level) {
  if (level === "crit") return "Crítico";
  if (level === "warn") return "Atenção";
  return "Normal";
}

function formatTemp(temp) {
  return `${temp.toFixed(1)}°C`;
}

function formatDate(dateValue) {
  return new Date(dateValue).toLocaleDateString("pt-BR");
}

function getLatestReading(items) {
  return [...items].sort((a, b) => b.timestamp - a.timestamp)[0] || null;
}

function calculateBearingHealth({ temperature, currentHours, designLife }) {
  const safeDesignLife = Math.max(1000, designLife);
  const wearPercent = Math.min(100, (currentHours / safeDesignLife) * 100);
  const thermalStressPercent = Math.min(
    100,
    Math.max(0, (temperature - 45) * 1.8),
  );

  const durabilityScore = Math.max(
    0,
    Math.min(100, 100 - wearPercent * 0.7 - thermalStressPercent * 0.3),
  );

  const wearHoursPenalty = Math.max(0, temperature - 60) * 25;
  const remainingHours = Math.max(
    0,
    safeDesignLife - currentHours - wearHoursPenalty,
  );
  const level = getLevel(temperature);

  const operationalHoursPerDay = 18;
  const remainingDays = Math.ceil(remainingHours / operationalHoursPerDay);
  const projectedCriticalDate = new Date();
  projectedCriticalDate.setDate(
    projectedCriticalDate.getDate() + remainingDays,
  );

  return {
    durabilityScore,
    wearPercent,
    thermalStressPercent,
    remainingHours,
    remainingDays,
    projectedCriticalDate,
    level,
  };
}

function renderMaintenanceSchedule() {
  if (!maintenanceScheduleList) return;

  if (maintenanceSchedule.length === 0) {
    maintenanceScheduleList.innerHTML =
      '<div class="mini-item"><div class="mini-item-meta">Nenhuma manutenção agendada.</div></div>';
    return;
  }

  const ordered = [...maintenanceSchedule].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
  );

  maintenanceScheduleList.innerHTML = ordered
    .map(
      (item) => `
      <div class="mini-item">
        <div class="mini-item-title">${item.bearingId} · Truque ${item.truck}</div>
        <div class="mini-item-meta">${item.position} · ${formatTemp(item.temperature)}</div>
        <div class="mini-item-meta">Manutenção: ${formatDate(item.date)}</div>
      </div>
    `,
    )
    .join("");
}

function upsertMaintenanceSchedule(item) {
  const duplicate = maintenanceSchedule.some(
    (entry) =>
      entry.truck === item.truck &&
      entry.position === item.position &&
      entry.date === item.date,
  );

  if (duplicate) return false;

  maintenanceSchedule.push(item);
  saveMaintenanceSchedule(maintenanceSchedule);
  renderMaintenanceSchedule();
  return true;
}

function scheduleCriticalMaintenance(reading, options = {}) {
  if (!maintenanceDateInput || !bearingIdInput || !bearingMaintStatus) return;

  const fallbackDate = (() => {
    const nextDay = new Date();
    nextDay.setDate(nextDay.getDate() + 1);
    return nextDay.toISOString().slice(0, 10);
  })();

  const targetDate = options.date || maintenanceDateInput.value || fallbackDate;
  const bearingId = bearingIdInput.value.trim().toUpperCase() || "ROLAMENTO";

  const inserted = upsertMaintenanceSchedule({
    bearingId,
    truck: reading.truck,
    position: reading.position,
    temperature: reading.temperature,
    date: targetDate,
    source: options.source || "manual",
    createdAt: Date.now(),
  });

  if (inserted) {
    bearingMaintStatus.innerHTML = `<strong>Status:</strong> Manutenção crítica agendada para ${formatDate(targetDate)} (${bearingId} · Truque ${reading.truck}).`;
  } else {
    bearingMaintStatus.innerHTML = `<strong>Status:</strong> Já existe manutenção para ${formatDate(targetDate)} (${bearingId} · Truque ${reading.truck}).`;
  }
}

function estimateTemperatureTrend(assetReadings) {
  if (!Array.isArray(assetReadings) || assetReadings.length < 3) {
    return null;
  }

  const points = [...assetReadings]
    .sort((a, b) => a.timestamp - b.timestamp)
    .slice(-8)
    .map((item) => ({
      x: item.timestamp,
      y: item.temperature,
    }));

  const n = points.length;
  const sumX = points.reduce((acc, point) => acc + point.x, 0);
  const sumY = points.reduce((acc, point) => acc + point.y, 0);
  const sumXY = points.reduce((acc, point) => acc + point.x * point.y, 0);
  const sumXX = points.reduce((acc, point) => acc + point.x * point.x, 0);

  const denominator = n * sumXX - sumX * sumX;
  if (denominator === 0) return null;

  const slopeMs = (n * sumXY - sumX * sumY) / denominator;
  const intercept = (sumY - slopeMs * sumX) / n;
  const slopePerHour = slopeMs * 1000 * 60 * 60;

  const currentTimestamp = points[points.length - 1].x;
  const predictedTemp24h =
    intercept + slopeMs * (currentTimestamp + 24 * 60 * 60 * 1000);

  let estimatedCriticalDate = null;
  if (slopePerHour > 0.05) {
    const hoursToCritical = Math.max(
      0,
      (80 - points[points.length - 1].y) / slopePerHour,
    );
    if (Number.isFinite(hoursToCritical) && hoursToCritical <= 24 * 30) {
      estimatedCriticalDate = new Date(
        currentTimestamp + hoursToCritical * 60 * 60 * 1000,
      );
    }
  }

  return {
    slopePerHour,
    predictedTemp24h,
    estimatedCriticalDate,
  };
}

function getAssetReadingsForAI() {
  const targetTruck = form?.assetId?.value?.trim()?.toUpperCase();
  const targetPosition = form?.position?.value;

  const filtered = readings
    .filter((item) => {
      if (!targetTruck || !targetPosition) return true;
      return item.truck === targetTruck && item.position === targetPosition;
    })
    .sort((a, b) => a.timestamp - b.timestamp);

  return filtered.length > 0
    ? filtered
    : [...readings].sort((a, b) => a.timestamp - b.timestamp);
}

function getAIPlannedDate(criticalDate) {
  if (criticalDate instanceof Date && !Number.isNaN(criticalDate.getTime())) {
    return criticalDate.toISOString().slice(0, 10);
  }
  const nextDay = new Date();
  nextDay.setDate(nextDay.getDate() + 1);
  return nextDay.toISOString().slice(0, 10);
}

function runAIMonitor(reason) {
  if (!aiStatus) return;

  const settings = loadAISettings();
  if (!settings.enabled) {
    aiStatus.innerHTML =
      "<strong>IA:</strong> Monitoramento automático desativado.";
    return;
  }

  const assetReadings = getAssetReadingsForAI();
  const latest = assetReadings[assetReadings.length - 1];

  if (!latest) {
    aiStatus.innerHTML =
      "<strong>IA:</strong> Sem leituras para análise preditiva.";
    return;
  }

  const currentHours = Number(bearingCurrentHoursInput?.value || 0);
  const designLife = Number(bearingDesignLifeInput?.value || 0);
  const health = calculateBearingHealth({
    temperature: latest.temperature,
    currentHours,
    designLife,
  });

  const trend = estimateTemperatureTrend(assetReadings);
  const criticalNow = health.level === "crit";
  const predictedCriticalSoon =
    settings.mode === "predictive" &&
    trend &&
    ((trend.estimatedCriticalDate &&
      trend.estimatedCriticalDate.getTime() - Date.now() <=
        7 * 24 * 60 * 60 * 1000) ||
      trend.predictedTemp24h >= 80);

  if (criticalNow || predictedCriticalSoon) {
    const plannedDate = getAIPlannedDate(
      trend?.estimatedCriticalDate || health.projectedCriticalDate,
    );
    scheduleCriticalMaintenance(latest, {
      date: plannedDate,
      source: "ia",
    });

    const motivo = criticalNow
      ? "nível crítico atual"
      : "criticidade prevista por tendência";
    aiStatus.innerHTML = `<strong>IA:</strong> Alerta por ${motivo}. Manutenção sugerida/agendada para ${formatDate(plannedDate)} (${reason}).`;
    return;
  }

  const trendLabel = trend
    ? `tendência ${trend.slopePerHour >= 0 ? "+" : ""}${trend.slopePerHour.toFixed(2)}°C/h`
    : "tendência indisponível";

  aiStatus.innerHTML = `<strong>IA:</strong> Operação estável, ${trendLabel} (${reason}).`;
}

function refreshAIMonitoring() {
  const settings = loadAISettings();
  if (aiMonitorTimer) {
    clearInterval(aiMonitorTimer);
    aiMonitorTimer = null;
  }

  if (!settings.enabled) return;
  aiMonitorTimer = window.setInterval(
    () => runAIMonitor("ciclo automático"),
    15000,
  );
}

function updateBearingPanel() {
  if (
    !bearingCurrentHoursInput ||
    !bearingDesignLifeInput ||
    !bearingMetrics ||
    !bearingMaintStatus
  ) {
    return;
  }

  const latest = getLatestReading(readings);
  if (!latest) return;

  const currentHours = Number(bearingCurrentHoursInput.value);
  const designLife = Number(bearingDesignLifeInput.value);

  if (
    Number.isNaN(currentHours) ||
    Number.isNaN(designLife) ||
    designLife <= 0
  ) {
    bearingMaintStatus.innerHTML =
      "<strong>Status:</strong> Informe horas acumuladas e vida projetada válidas.";
    return;
  }

  const result = calculateBearingHealth({
    temperature: latest.temperature,
    currentHours,
    designLife,
  });

  bearingMetrics.innerHTML = `
    <div class="bearing-metric">
      <div class="bearing-metric-label">Índice de durabilidade</div>
      <div class="bearing-metric-value ${result.level}">${result.durabilityScore.toFixed(1)}%</div>
    </div>
    <div class="bearing-metric">
      <div class="bearing-metric-label">Desgaste acumulado</div>
      <div class="bearing-metric-value">${result.wearPercent.toFixed(1)}%</div>
    </div>
    <div class="bearing-metric">
      <div class="bearing-metric-label">Vida restante</div>
      <div class="bearing-metric-value">${result.remainingHours.toFixed(0)} h</div>
    </div>
    <div class="bearing-metric">
      <div class="bearing-metric-label">Data crítica estimada</div>
      <div class="bearing-metric-value">${formatDate(result.projectedCriticalDate)}</div>
    </div>
  `;

  if (result.level === "crit") {
    scheduleCriticalMaintenance(latest);
  } else {
    bearingMaintStatus.innerHTML = `<strong>Status:</strong> ${levelLabel(result.level)}. Crítico previsto em ${formatDate(result.projectedCriticalDate)}.`;
  }
}

function renderRows(readings) {
  const recent = [...readings]
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, 5);
  rowContainer.innerHTML = recent
    .map((item) => {
      const level = getLevel(item.temperature);
      const icon = level === "ok" ? "✓" : level === "warn" ? "⚠" : "✗";
      return `
        <div class="mock-row">
          <div class="mock-row-label">Truque #${item.truck} · ${item.position}</div>
          <div class="mock-row-val ${level}">${formatTemp(item.temperature)} ${icon}</div>
        </div>
      `;
    })
    .join("");
}

function renderChart(readings) {
  const recent = [...readings]
    .sort((a, b) => a.timestamp - b.timestamp)
    .slice(-12);
  const bars = recent.map((item) => {
    const level = getLevel(item.temperature);
    const height = Math.max(18, Math.min(100, (item.temperature / 100) * 100));
    let cls = "";
    if (level === "warn") cls = "warn";
    if (level === "crit") cls = "crit";
    if (level === "ok" && item === recent[recent.length - 1]) cls = "active";
    return `<div class="mock-bar ${cls}" style="height:${height}%" title="${formatTemp(item.temperature)}"></div>`;
  });

  chartContainer.innerHTML = bars.join("");
}

function updateActionCards(level) {
  actionCards.forEach((card) => {
    card.classList.remove("active-green", "active-amber", "active-red");
  });

  if (level === "ok") actionCards[0].classList.add("active-green");
  if (level === "warn") actionCards[1].classList.add("active-amber");
  if (level === "crit") actionCards[2].classList.add("active-red");
}

function updatePanelStatus(reading, source) {
  const level = getLevel(reading.temperature);
  panelStatus.innerHTML = `<strong>Status:</strong> ${source} · ${levelLabel(level)} em Truque ${reading.truck} (${reading.position}) com ${formatTemp(reading.temperature)}.`;
}

function render(readings) {
  renderRows(readings);
  renderChart(readings);
  const latest = getLatestReading(readings);
  if (latest) {
    updateActionCards(getLevel(latest.temperature));
    updatePanelStatus(latest, "Última leitura");
  }
  updateBearingPanel();
}

function activeNavByScroll() {
  const sections = ["como-funciona", "componentes", "acoes", "monitoramento"];
  const marker = window.scrollY + 140;
  let current = sections[0];

  sections.forEach((id) => {
    const section = document.getElementById(id);
    if (section && marker >= section.offsetTop) current = id;
  });

  navLinks.forEach((link) => {
    link.classList.toggle(
      "active",
      link.getAttribute("href") === `#${current}`,
    );
  });
}

function renderTripReports(routeKey) {
  if (!tripReportList) return;
  const data = ROUTE_DATA[routeKey];
  const TARGET_TEMP = 45;
  tripReportList.innerHTML = data.trips
    .map(
      (item) => `
      <div class="mini-item">
        <div class="mini-item-title">${item.id}</div>
        <div class="mini-item-meta">${item.trecho}</div>
        <div class="mini-item-meta">${item.tempo} · ${item.status}</div>
        ${(item.rolamentos || [])
          .map((rol) => {
            const cooling = Math.max(0, rol.temp - TARGET_TEMP);
            return `<div class="mini-item-meta">${rol.nome}: ${rol.temp.toFixed(1)}°C · resfriar ${cooling.toFixed(1)}°C</div>`;
          })
          .join("")}
      </div>
    `,
    )
    .join("");
}

function renderDroneReports(routeKey) {
  if (!droneReportList) return;
  const data = ROUTE_DATA[routeKey];
  selectedDrone = data.drones[0] || null;

  droneReportList.innerHTML = data.drones
    .map(
      (item) => `
      <button class="mini-item drone-item" type="button" data-drone-id="${item.id}">
        <div class="mini-item-title">${item.id}</div>
        <div class="mini-item-meta">${item.alvo} · risco ${item.risco}</div>
      </button>
    `,
    )
    .join("");

  const droneButtons = droneReportList.querySelectorAll(".drone-item");
  droneButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const droneId = btn.getAttribute("data-drone-id");
      selectedDrone = data.drones.find((item) => item.id === droneId) || null;
      droneButtons.forEach((node) => node.classList.remove("active"));
      btn.classList.add("active");
      if (openDroneReport) openDroneReport.disabled = !selectedDrone;
    });
  });

  if (droneButtons[0]) droneButtons[0].classList.add("active");
  if (openDroneReport) openDroneReport.disabled = !selectedDrone;
}

function applyRoute(routeKey) {
  if (!ROUTE_DATA[routeKey]) return;
  currentRoute = routeKey;
  railLines.forEach((line) => {
    line.classList.toggle(
      "active",
      line.getAttribute("data-route") === routeKey,
    );
  });
  railNodes.forEach((node) => {
    node.classList.toggle(
      "active",
      node.getAttribute("data-route") === routeKey,
    );
  });
  if (routeLabel) {
    routeLabel.innerHTML = `<strong>Trecho:</strong> ${ROUTE_DATA[routeKey].label}`;
  }
  renderTripReports(routeKey);
  renderDroneReports(routeKey);
}

let readings = loadReadings();
setTheme(getInitialTheme());
const aiSettings = loadAISettings();

if (aiMonitorToggle) aiMonitorToggle.checked = aiSettings.enabled;
if (aiModeSelect) aiModeSelect.value = aiSettings.mode;

renderMaintenanceSchedule();
render(readings);
applyRoute(currentRoute);
runAIMonitor("inicialização");
refreshAIMonitoring();

if (calcBearingHealthButton) {
  calcBearingHealthButton.addEventListener("click", () => {
    updateBearingPanel();
    runAIMonitor("análise manual");
  });
}

if (clearMaintenanceScheduleButton) {
  clearMaintenanceScheduleButton.addEventListener("click", () => {
    const keep = window.confirm("Confirma limpeza da agenda de manutenção?");
    if (!keep) return;
    maintenanceSchedule = [];
    saveMaintenanceSchedule(maintenanceSchedule);
    renderMaintenanceSchedule();
    if (bearingMaintStatus) {
      bearingMaintStatus.innerHTML =
        "<strong>Status:</strong> Agenda de manutenção limpa.";
    }
  });
}

if (aiMonitorToggle) {
  aiMonitorToggle.addEventListener("change", () => {
    const settings = loadAISettings();
    settings.enabled = aiMonitorToggle.checked;
    saveAISettings(settings);
    refreshAIMonitoring();
    runAIMonitor("mudança de configuração");
  });
}

if (aiModeSelect) {
  aiModeSelect.addEventListener("change", () => {
    const settings = loadAISettings();
    settings.mode =
      aiModeSelect.value === "critical-only" ? "critical-only" : "predictive";
    saveAISettings(settings);
    runAIMonitor("ajuste de modo");
  });
}

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const current =
      document.documentElement.getAttribute("data-theme") === "light"
        ? "light"
        : "dark";
    setTheme(current === "dark" ? "light" : "dark");
  });
}

railLines.forEach((line) => {
  line.addEventListener("click", () => {
    const route = line.getAttribute("data-route");
    if (route) applyRoute(route);
  });
});

railNodes.forEach((node) => {
  node.addEventListener("click", () => {
    const route = node.getAttribute("data-route");
    if (route) applyRoute(route);
  });
});

if (exportTripReport) {
  exportTripReport.addEventListener("click", () => {
    const routeInfo = ROUTE_DATA[currentRoute];
    const header = "id,trecho,tempo,status\n";
    const rows = routeInfo.trips
      .map((item) => `${item.id},${item.trecho},${item.tempo},${item.status}`)
      .join("\n");

    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `trajetos_${currentRoute}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  });
}

if (openDroneReport) {
  openDroneReport.addEventListener("click", () => {
    if (!selectedDrone) return;
    const routeName = ROUTE_DATA[currentRoute].label;
    const content = [
      `Relatorio de Drone - ${selectedDrone.id}`,
      `Trecho: ${routeName}`,
      `Alvo: ${selectedDrone.alvo}`,
      `Risco: ${selectedDrone.risco}`,
      `Observacao: ${selectedDrone.observacao}`,
      `Emitido em: ${new Date().toLocaleString("pt-BR")}`,
    ].join("\n");

    const blob = new Blob([content], { type: "text/plain;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${selectedDrone.id.toLowerCase()}_${currentRoute}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  });
}

submitButton.addEventListener("click", () => {
  if (!form.reportValidity()) return;

  const truck = form.assetId.value.trim().toUpperCase();
  const position = form.position.value;
  const temperature = Number(form.temperature.value);

  if (!truck || Number.isNaN(temperature)) return;

  const reading = {
    truck,
    position,
    temperature,
    timestamp: Date.now(),
  };

  readings.push(reading);
  if (readings.length > 200) readings = readings.slice(-200);
  saveReadings(readings);
  render(readings);
  updatePanelStatus(reading, "Leitura registrada");
  runAIMonitor("nova leitura");
  form.temperature.value = temperature.toFixed(1);
});

exportButton.addEventListener("click", () => {
  const header = "truck,position,temperature,timestamp\n";
  const lines = readings
    .sort((a, b) => a.timestamp - b.timestamp)
    .map(
      (item) =>
        `${item.truck},${item.position},${item.temperature.toFixed(1)},${new Date(item.timestamp).toISOString()}`,
    )
    .join("\n");

  const blob = new Blob([header + lines], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "ecoshift_leituras.csv";
  a.click();
  URL.revokeObjectURL(url);
  panelStatus.innerHTML =
    "<strong>Status:</strong> Histórico exportado em CSV.";
});

clearButton.addEventListener("click", () => {
  const keep = window.confirm("Confirma limpeza do histórico de leituras?");
  if (!keep) return;
  readings = [...DEFAULT_READINGS];
  saveReadings(readings);
  render(readings);
  panelStatus.innerHTML =
    "<strong>Status:</strong> Histórico reiniciado com amostra padrão.";
});

window.addEventListener("scroll", activeNavByScroll, { passive: true });
activeNavByScroll();

// Scroll reveal
const reveals = document.querySelectorAll(".reveal, .reveal-children");
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("visible");
        observer.unobserve(e.target);
      }
    });
  },
  { threshold: 0.1 },
);

reveals.forEach((el) => observer.observe(el));
