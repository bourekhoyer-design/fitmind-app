const config = window.FITMIND_CONFIG || {};
const storageKey = "fitmind-simple-v2";

const activityFactors = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725
};

const paceMap = {
  easy: { label: "轻松", weeklyLossKg: 0.3 },
  steady: { label: "稳妥", weeklyLossKg: 0.5 },
  active: { label: "积极", weeklyLossKg: 0.8 }
};

const workoutMap = {
  walk: "快走/慢跑",
  home: "居家训练",
  gym: "健身房",
  swim: "游泳"
};

const dietMap = {
  balanced: "正常吃",
  rice: "保留主食",
  light: "清淡控油"
};

const dayNames = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];

const defaultState = {
  setupComplete: false,
  selectedDate: toIsoDate(new Date()),
  profile: {
    gender: "female",
    age: 30,
    heightCm: 165,
    weightKg: 68,
    activityLevel: "light",
    pace: "steady",
    workout: "walk",
    minutes: 20,
    dietStyle: "balanced"
  },
  logs: {},
  plan: null
};

let state = loadState();
let supabase = null;
let cloudUser = null;
let saveTimer = null;

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

init();

async function init() {
  await initCloud();
  bindSetup();
  bindNavigation();
  bindForms();
  hydrateSetupForm();
  if (!state.plan) regeneratePlan();
  renderAll();
}

async function initCloud() {
  if (!config.supabaseUrl || !config.supabaseAnonKey) return;
  try {
    const mod = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm");
    supabase = mod.createClient(config.supabaseUrl, config.supabaseAnonKey);
    const { data } = await supabase.auth.getSession();
    cloudUser = data?.session?.user || null;
    if (cloudUser) await loadCloudState();
  } catch (error) {
    console.warn("Cloud unavailable", error);
  }
}

function bindSetup() {
  $("#setupForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    state.profile = {
      gender: data.gender,
      age: number(data.age, 30),
      heightCm: number(data.heightCm, 165),
      weightKg: number(data.weightKg, 68),
      activityLevel: data.activityLevel,
      pace: data.pace,
      workout: data.workout,
      minutes: number(data.minutes, 20),
      dietStyle: data.dietStyle
    };
    state.setupComplete = true;
    regeneratePlan();
    saveState();
    renderAll();
    showView("today");
  });
}

function bindNavigation() {
  $$(".bottom-tab").forEach((button) => {
    button.addEventListener("click", () => showView(button.dataset.view));
  });

  $$("[data-jump]").forEach((button) => {
    button.addEventListener("click", () => {
      showView(button.dataset.jump);
      if (button.dataset.mode) setLogMode(button.dataset.mode);
    });
  });

  $("#editPlanBtn").addEventListener("click", () => {
    state.setupComplete = false;
    saveState();
    renderAll();
  });

  $("#activeDate").addEventListener("change", (event) => {
    state.selectedDate = event.target.value || toIsoDate(new Date());
    saveState();
    renderAll();
  });

  $$(".segment").forEach((button) => {
    button.addEventListener("click", () => setLogMode(button.dataset.logMode));
  });

  $("#regeneratePlan").addEventListener("click", () => {
    regeneratePlan();
    saveState();
    renderAll();
  });
}

function bindForms() {
  $("#foodForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const gram = number(data.gram, 100);
    const kcalPer100g = number(data.kcalPer100g, 120);
    addLog("food", {
      id: crypto.randomUUID(),
      name: data.name || "未命名食物",
      gram,
      kcalPer100g,
      kcal: Math.round((gram / 100) * kcalPer100g)
    });
  });

  $("#exerciseForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    addLog("exercise", {
      id: crypto.randomUUID(),
      name: data.name || "未命名运动",
      minutes: number(data.minutes, 20),
      kcal: number(data.kcal, 90)
    });
  });

  $("#foodPhoto").addEventListener("change", recognizeFoodPhoto);
  $("#loginBtn").addEventListener("click", () => auth("login"));
  $("#signupBtn").addEventListener("click", () => auth("signup"));
  $("#logoutBtn").addEventListener("click", logout);
}

function hydrateSetupForm() {
  const form = $("#setupForm");
  Object.entries(state.profile).forEach(([key, value]) => {
    const field = form.elements[key];
    if (!field) return;
    if (field instanceof RadioNodeList) {
      const item = Array.from(field).find((input) => input.value === String(value));
      if (item) item.checked = true;
    } else {
      field.value = value;
    }
  });
}

function showView(viewId) {
  $$(".view").forEach((view) => view.classList.toggle("active", view.id === viewId));
  $$(".bottom-tab").forEach((tab) => tab.classList.toggle("active", tab.dataset.view === viewId));
  $("#pageTitle").textContent = {
    today: "今日",
    log: "记录",
    plan: "计划",
    calendarView: "日历"
  }[viewId];
  window.scrollTo(0, 0);
}

function setLogMode(mode) {
  $$(".segment").forEach((item) => item.classList.toggle("active", item.dataset.logMode === mode));
  $("#foodLogger").classList.toggle("hidden", mode !== "food");
  $("#exerciseLogger").classList.toggle("hidden", mode !== "exercise");
}

function addLog(type, entry) {
  const date = state.selectedDate;
  state.logs[date] ||= { food: [], exercise: [] };
  state.logs[date][type].push(entry);
  saveState();
  renderAll();
}

function removeLog(type, id) {
  const day = getDayLog(state.selectedDate);
  day[type] = day[type].filter((entry) => entry.id !== id);
  saveState();
  renderAll();
}

window.removeFitMindLog = removeLog;

function renderAll() {
  $("#setupScreen").classList.toggle("hidden", state.setupComplete);
  $("#mainApp").classList.toggle("hidden", !state.setupComplete);
  $("#bottomNav").classList.toggle("hidden", !state.setupComplete);
  $("#activeDate").value = state.selectedDate;
  hydrateSetupForm();
  if (!state.setupComplete) return;
  renderToday();
  renderLogs();
  renderPlan();
  renderCalendar();
  renderAuth();
}

function renderToday() {
  const metrics = calculateMetrics();
  const stats = getStats(state.selectedDate);
  const remaining = metrics.targetIntake - stats.intake;
  const balance = Math.round(metrics.tdee + stats.exercise - stats.intake);
  const day = getDayLog(state.selectedDate);
  const foodDone = day.food.length > 0;
  const exerciseDone = day.exercise.length > 0;
  const completed = Number(foodDone) + Number(exerciseDone);
  const intakeProgress = clamp(stats.intake / metrics.targetIntake, 0, 1);

  $("#remainingValue").textContent = remaining;
  $("#balanceRing").style.background = `conic-gradient(var(--green) ${Math.round(intakeProgress * 360)}deg, var(--line) 0deg)`;
  $("#todayHeadline").textContent = foodDone && exerciseDone
    ? `今天已完成，当前热量差 ${balance} kcal`
    : foodDone
      ? "饮食已记录，再完成一次运动"
      : "先记录一餐，再完成一次运动";
  $("#todayHint").textContent = balance >= metrics.dailyDeficit
    ? "今天已经达到计划节奏，不需要额外加码。"
    : "先把真实记录补齐，再决定要不要调整饮食或运动。";
  $("#foodTaskIcon").textContent = foodDone ? "✓" : "1";
  $("#exerciseTaskIcon").textContent = exerciseDone ? "✓" : "2";
  $("#foodTaskText").textContent = foodDone ? `${day.food.length} 条饮食记录` : "今天至少记录一餐";
  $("#exerciseTaskText").textContent = exerciseDone ? `${day.exercise.length} 条运动记录` : getTodayPlan().exercise;
  $("#targetIntake").textContent = metrics.targetIntake;
  $("#intakeKcal").textContent = stats.intake;
  $("#exerciseKcal").textContent = stats.exercise;
  $("#dayScore").textContent = `${completed}/2`;
  $("#todayDetail").innerHTML = renderLogCards(state.selectedDate);
}

function renderLogs() {
  $("#selectedDayLabel").textContent = formatDateLabel(state.selectedDate);
  $("#dayLogs").innerHTML = renderLogCards(state.selectedDate);
}

function renderLogCards(date) {
  const day = getDayLog(date);
  const food = day.food.map((entry) => logCard("food", entry, `${entry.gram}g / ${entry.kcalPer100g} kcal 每 100g`));
  const exercise = day.exercise.map((entry) => logCard("exercise", entry, `${entry.minutes} 分钟`));
  const html = [...food, ...exercise].join("");
  return html || `<p class="muted-text">这一天还没有记录。</p>`;
}

function logCard(type, entry, detail) {
  return `
    <article class="log-card">
      <div>
        <strong>${escapeHtml(entry.name)}</strong>
        <p>${detail} · ${entry.kcal} kcal</p>
      </div>
      <button class="remove-btn" type="button" onclick="window.removeFitMindLog('${type}', '${entry.id}')">删除</button>
    </article>
  `;
}

function renderPlan() {
  const metrics = calculateMetrics();
  const p = state.profile;
  $("#planSummary").innerHTML = `
    <div><span>每日目标摄入</span><strong>${metrics.targetIntake} kcal</strong></div>
    <div><span>推荐节奏</span><strong>${paceMap[p.pace].label}</strong></div>
    <div><span>运动方式</span><strong>${workoutMap[p.workout]}</strong></div>
    <div><span>饮食方式</span><strong>${dietMap[p.dietStyle]}</strong></div>
  `;

  $("#weekPlan").innerHTML = state.plan.days.map((day) => `
    <article class="week-card">
      <div>
        <strong>${day.label}</strong>
        <span>${day.phase}</span>
      </div>
      <p>${day.food}</p>
      <p>${day.exercise}</p>
    </article>
  `).join("");
}

function renderCalendar() {
  const metrics = calculateMetrics();
  const dates = getCalendarDates();
  $("#calendar").innerHTML = dates.map((date) => {
    const stats = getStats(date);
    const balance = Math.round(metrics.tdee + stats.exercise - stats.intake);
    const selected = date === state.selectedDate ? "selected" : "";
    const tone = balance >= metrics.dailyDeficit ? "good" : balance >= 0 ? "warn" : "danger";
    return `
      <button class="day-cell ${tone} ${selected}" type="button" data-date="${date}">
        <strong>${date.slice(5)}</strong>
        <span>${dayNames[parseIsoDate(date).getDay()]}</span>
        <em>${balance} kcal</em>
      </button>
    `;
  }).join("");

  $$(".day-cell").forEach((cell) => {
    cell.addEventListener("click", () => {
      state.selectedDate = cell.dataset.date;
      saveState();
      renderAll();
    });
  });

  $("#calendarDayLabel").textContent = formatDateLabel(state.selectedDate);
  $("#calendarDayDetail").innerHTML = renderLogCards(state.selectedDate);
}

function renderAuth() {
  const configured = Boolean(supabase);
  $("#authHint").textContent = cloudUser
    ? `已登录：${cloudUser.email || "用户"}。记录会同步到云端。`
    : configured
      ? "可使用邮箱密码登录，同步当前数据。"
      : "当前为本机保存。配置 Supabase 后可用邮箱登录，同步到云端。";
  $("#logoutBtn").classList.toggle("hidden", !cloudUser);
  $("#loginBtn").disabled = !configured || Boolean(cloudUser);
  $("#signupBtn").disabled = !configured || Boolean(cloudUser);
}

function regeneratePlan() {
  const p = state.profile;
  const metrics = calculateMetrics();
  state.plan = {
    createdAt: new Date().toISOString(),
    days: getWeekDates(state.selectedDate).map((date, index) => ({
      date,
      label: `${dayNames[parseIsoDate(date).getDay()]} ${date.slice(5)}`,
      phase: index < 2 ? "先练记录" : index < 5 ? "稳定执行" : "复盘调整",
      food: getFoodAdvice(p.dietStyle, metrics.targetIntake, index),
      exercise: getExerciseAdvice(p.workout, p.minutes, index)
    }))
  };
}

function getFoodAdvice(style, targetIntake, index) {
  const base = `饮食：全天控制在 ${targetIntake} kcal 左右。`;
  if (index < 2) return `${base} 今天只要求如实记录，不追求完美。`;
  if (style === "rice") return `${base} 每餐保留 1 拳主食，蛋白质和蔬菜优先。`;
  if (style === "light") return `${base} 少油少糖，外卖优先选蒸、煮、炖、烤。`;
  return `${base} 用盘子法：1 掌蛋白、1 拳主食、2 拳蔬菜。`;
}

function getExerciseAdvice(workout, minutes, index) {
  if (index < 2) return `运动：${minutes} 分钟轻松活动，目标是开始，不是练累。`;
  if (workout === "home") return `运动：居家 ${minutes} 分钟，深蹲 3 组、跪姿俯卧撑 3 组、平板支撑 3 组。`;
  if (workout === "gym") return `运动：健身房 ${minutes} 分钟，器械全身训练 + 椭圆机收尾。`;
  if (workout === "swim") return `运动：游泳 ${minutes} 分钟，轻松连续游，累了就分段。`;
  return `运动：快走/慢跑 ${minutes} 分钟，保持能说短句的强度。`;
}

function getTodayPlan() {
  if (!state.plan) regeneratePlan();
  return state.plan.days.find((day) => day.date === state.selectedDate) || state.plan.days[0];
}

function calculateMetrics() {
  const p = state.profile;
  const bmr = p.gender === "male"
    ? 10 * p.weightKg + 6.25 * p.heightCm - 5 * p.age + 5
    : 10 * p.weightKg + 6.25 * p.heightCm - 5 * p.age - 161;
  const tdee = bmr * activityFactors[p.activityLevel];
  const weeklyLossKg = paceMap[p.pace]?.weeklyLossKg || 0.5;
  const dailyDeficit = (weeklyLossKg * 7700) / 7;
  const minIntake = p.gender === "male" ? 1500 : 1200;
  const targetIntake = Math.max(minIntake, Math.round(tdee - dailyDeficit));
  return { bmr, tdee, dailyDeficit, targetIntake };
}

function getStats(date) {
  const day = getDayLog(date);
  return {
    intake: day.food.reduce((sum, item) => sum + item.kcal, 0),
    exercise: day.exercise.reduce((sum, item) => sum + item.kcal, 0)
  };
}

function getDayLog(date) {
  state.logs[date] ||= { food: [], exercise: [] };
  state.logs[date].food ||= [];
  state.logs[date].exercise ||= [];
  return state.logs[date];
}

async function recognizeFoodPhoto(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  if (!config.foodVisionEndpoint) {
    $("#photoHint").textContent = "尚未配置拍照识别后端。请先手动记录，后续接入大模型后再自动回填。";
    return;
  }
  $("#photoHint").textContent = "正在识别图片...";
  try {
    const body = new FormData();
    body.append("image", file);
    const res = await fetch(config.foodVisionEndpoint, { method: "POST", body });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const item = json.items?.[0];
    if (!item) throw new Error("No food items");
    $("#foodForm").elements.name.value = item.foodName || item.name || "";
    $("#foodForm").elements.gram.value = item.gram || 100;
    $("#foodForm").elements.kcalPer100g.value = item.kcalPer100g || 120;
    $("#photoHint").textContent = "识别完成，请确认食物和克重后保存。";
  } catch (error) {
    $("#photoHint").textContent = "识别失败。请手动记录，或检查后端接口。";
  }
}

function loadState() {
  try {
    return mergeState(structuredClone(defaultState), JSON.parse(localStorage.getItem(storageKey)) || {});
  } catch {
    return structuredClone(defaultState);
  }
}

function mergeState(base, saved) {
  return {
    ...base,
    ...saved,
    profile: { ...base.profile, ...(saved.profile || {}) },
    logs: saved.logs || base.logs
  };
}

function saveState() {
  localStorage.setItem(storageKey, JSON.stringify(state));
  scheduleCloudSave();
}

async function auth(mode) {
  if (!supabase) return;
  const email = $("#authEmail").value.trim();
  const password = $("#authPassword").value;
  if (!email || !password) {
    $("#authHint").textContent = "请输入邮箱和密码。";
    return;
  }
  const result = mode === "signup"
    ? await supabase.auth.signUp({ email, password })
    : await supabase.auth.signInWithPassword({ email, password });
  if (result.error) {
    $("#authHint").textContent = result.error.message;
    return;
  }
  cloudUser = result.data.user || result.data.session?.user || null;
  await saveCloudState();
  renderAll();
}

async function logout() {
  if (supabase) await supabase.auth.signOut();
  cloudUser = null;
  renderAll();
}

async function loadCloudState() {
  const { data } = await supabase
    .from("user_states")
    .select("app_state")
    .eq("user_id", cloudUser.id)
    .maybeSingle();
  if (data?.app_state) state = mergeState(structuredClone(defaultState), data.app_state);
}

function scheduleCloudSave() {
  if (!supabase || !cloudUser) return;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveCloudState, 500);
}

async function saveCloudState() {
  if (!supabase || !cloudUser) return;
  await supabase.from("user_states").upsert({
    user_id: cloudUser.id,
    app_state: state,
    updated_at: new Date().toISOString()
  });
}

function getCalendarDates() {
  const today = toIsoDate(new Date());
  const start = addDays(today, -13);
  return Array.from({ length: 21 }, (_, index) => addDays(start, index));
}

function getWeekDates(date) {
  const d = parseIsoDate(date);
  const diff = d.getDay() === 0 ? -6 : 1 - d.getDay();
  const monday = addDays(date, diff);
  return Array.from({ length: 7 }, (_, index) => addDays(monday, index));
}

function addDays(date, amount) {
  const d = parseIsoDate(date);
  d.setDate(d.getDate() + amount);
  return toIsoDate(d);
}

function parseIsoDate(date) {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function toIsoDate(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function formatDateLabel(date) {
  const d = parseIsoDate(date);
  return `${dayNames[d.getDay()]} ${date.slice(5)}`;
}

function number(value, fallback) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
