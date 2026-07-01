const config = window.FITMIND_CONFIG || {};
const storageKey = "fitmind-focused-v1";

const activityFactors = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725
};

const dayNames = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];

const defaultState = {
  selectedDate: toIsoDate(new Date()),
  profile: {
    gender: "female",
    age: 30,
    heightCm: 165,
    weightKg: 68,
    activityLevel: "moderate",
    weeklyLossKg: 0.6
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
  bindNavigation();
  bindForms();
  hydrateProfile();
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
      minutes: number(data.minutes, 30),
      kcal: number(data.kcal, 150)
    });
  });

  $("#profileForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    state.profile = {
      gender: data.gender,
      age: number(data.age, 30),
      heightCm: number(data.heightCm, 165),
      weightKg: number(data.weightKg, 68),
      activityLevel: data.activityLevel,
      weeklyLossKg: number(data.weeklyLossKg, 0.6)
    };
    regeneratePlan();
    saveState();
    renderAll();
    showView("today");
  });

  $("#foodPhoto").addEventListener("change", async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    $("#photoHint").textContent = "当前生产版不启用假识别。配置后端视觉接口后，会在这里返回识别结果。";
    if (!config.foodVisionEndpoint) return;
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
  });

  $("#loginBtn").addEventListener("click", () => auth("login"));
  $("#signupBtn").addEventListener("click", () => auth("signup"));
  $("#logoutBtn").addEventListener("click", logout);
}

function showView(viewId) {
  $$(".view").forEach((view) => view.classList.toggle("active", view.id === viewId));
  $$(".bottom-tab").forEach((tab) => tab.classList.toggle("active", tab.dataset.view === viewId));
  $("#pageTitle").textContent = { today: "今日", log: "记录", plan: "计划", me: "我的" }[viewId];
}

function setLogMode(mode) {
  $$(".segment").forEach((item) => item.classList.toggle("active", item.dataset.logMode === mode));
  $("#foodLogger").classList.toggle("hidden", mode !== "food");
  $("#exerciseLogger").classList.toggle("hidden", mode !== "exercise");
}

function hydrateProfile() {
  const form = $("#profileForm");
  Object.entries(state.profile).forEach(([key, value]) => {
    if (form.elements[key]) form.elements[key].value = value;
  });
  $("#activeDate").value = state.selectedDate;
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

function renderAll() {
  $("#activeDate").value = state.selectedDate;
  renderToday();
  renderLogs();
  renderPlan();
  renderCalendar();
  renderAuth();
}

function renderToday() {
  const metrics = calculateMetrics();
  const stats = getStats(state.selectedDate);
  const balance = Math.round(metrics.tdee + stats.exercise - stats.intake);
  const targetDeficit = Math.round(metrics.dailyDeficit);
  const progress = clamp(targetDeficit ? balance / targetDeficit : 0, 0, 1);
  const label = balance >= targetDeficit * 0.85 ? "达标" : balance >= 0 ? "进行中" : "盈余";
  const tone = label === "达标" ? "good" : label === "进行中" ? "warn" : "danger";

  $("#balanceValue").textContent = balance;
  $("#balanceLabel").textContent = label;
  $("#balanceLabel").className = `status-pill ${tone}`;
  $("#balanceRing").style.background = `conic-gradient(${balance >= 0 ? "var(--green)" : "var(--red)"} ${Math.round(progress * 360)}deg, var(--line) 0deg)`;
  $("#todayHeadline").textContent = balance >= 0 ? `今天热量赤字 ${balance} kcal` : `今天热量盈余 ${Math.abs(balance)} kcal`;
  $("#todayHint").textContent = balance >= targetDeficit ? "今日目标基本完成。继续保持记录完整度。" : "优先把饮食记录补完整，再判断是否需要运动。";
  $("#targetIntake").textContent = `${metrics.targetIntake}`;
  $("#intakeKcal").textContent = `${stats.intake}`;
  $("#exerciseKcal").textContent = `${stats.exercise}`;
  $("#tdeeKcal").textContent = `${Math.round(metrics.tdee)}`;
  const habit = getHabitStats();
  $("#streakDays").textContent = `${habit.streak} 天`;
  $("#weekCompleteness").textContent = `${habit.weekLogged}/7`;
  $("#weekDeficit").textContent = `${habit.weekDeficit}`;
  $("#simpleAdvice").textContent = habit.weekLogged < 4 ? "先补记录" : habit.weekDeficit > 0 ? "保持节奏" : "看饮食";
  $("#todayDetail").innerHTML = renderLogCards(state.selectedDate);
}

function renderLogs() {
  $("#dayLogs").innerHTML = renderLogCards(state.selectedDate);
}

function renderLogCards(date) {
  const day = getDayLog(date);
  const food = day.food.map((entry) => logCard("food", entry, `${entry.gram}g · ${entry.kcalPer100g} kcal/100g`));
  const exercise = day.exercise.map((entry) => logCard("exercise", entry, `${entry.minutes} 分钟`));
  const html = [...food, ...exercise].join("");
  return html || `<p class="muted-text">这一天还没有记录。</p>`;
}

function logCard(type, entry, detail) {
  return `
    <article class="log-card">
      <div>
        <strong>${entry.name}</strong>
        <p>${detail} · ${entry.kcal} kcal</p>
      </div>
      <button class="remove-btn" type="button" onclick="window.removeFitMindLog('${type}', '${entry.id}')">删除</button>
    </article>
  `;
}

window.removeFitMindLog = removeLog;

function renderPlan() {
  const metrics = calculateMetrics();
  $("#planSummary").innerHTML = [
    metric("BMR", Math.round(metrics.bmr), "基础代谢"),
    metric("TDEE", Math.round(metrics.tdee), "日常消耗"),
    metric("目标摄入", metrics.targetIntake, "每日上限"),
    metric("目标缺口", Math.round(metrics.dailyDeficit), "每日赤字")
  ].join("");

  $("#weekPlan").innerHTML = state.plan.days.map((day) => `
    <article class="week-card">
      <strong>${day.label}</strong>
      <p>饮食：控制在 ${metrics.targetIntake} kcal 左右，优先补足蛋白质和蔬菜。</p>
      <p>运动：${day.exercise}</p>
    </article>
  `).join("");
}

function metric(label, value, hint) {
  return `<div class="metric-card"><span>${label}</span><strong>${value}</strong><p class="muted-text">${hint}</p></div>`;
}

function renderCalendar() {
  const dates = getCalendarDates();
  $("#calendar").innerHTML = dates.map((date) => {
    const metrics = calculateMetrics();
    const stats = getStats(date);
    const balance = Math.round(metrics.tdee + stats.exercise - stats.intake);
    const selected = date === state.selectedDate ? "selected" : "";
    return `
      <button class="day-cell ${balance >= 0 ? "good" : "danger"} ${selected}" type="button" data-date="${date}">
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
      showView("today");
    });
  });
}

function renderAuth() {
  const configured = Boolean(supabase);
  $("#syncStatus").textContent = cloudUser ? "云端同步" : configured ? "可登录" : "本机保存";
  $("#authHint").textContent = cloudUser
    ? `已登录：${cloudUser.email || "用户"}。记录会同步到云端。`
    : configured
      ? "可使用邮箱密码登录，同步当前数据。"
      : "当前为本机体验版。接入 Supabase 后可开启账号登录和跨设备同步。";
  $("#logoutBtn").classList.toggle("hidden", !cloudUser);
  $("#loginBtn").disabled = !configured || Boolean(cloudUser);
  $("#signupBtn").disabled = !configured || Boolean(cloudUser);
}

function regeneratePlan() {
  state.plan = {
    createdAt: new Date().toISOString(),
    days: getWeekDates(state.selectedDate).map((date, index) => ({
      date,
      label: `${dayNames[parseIsoDate(date).getDay()]} ${date.slice(5)}`,
      exercise: index % 2 === 0 ? "30-45 分钟快走/慢跑" : "20 分钟力量训练 + 10 分钟拉伸"
    }))
  };
}

function calculateMetrics() {
  const p = state.profile;
  const bmr = p.gender === "male"
    ? 10 * p.weightKg + 6.25 * p.heightCm - 5 * p.age + 5
    : 10 * p.weightKg + 6.25 * p.heightCm - 5 * p.age - 161;
  const tdee = bmr * activityFactors[p.activityLevel];
  const dailyDeficit = (p.weeklyLossKg * 7700) / 7;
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

function getHabitStats() {
  const weekDates = getWeekDates(state.selectedDate);
  const metrics = calculateMetrics();
  const weekLogged = weekDates.filter(hasAnyLog).length;
  const weekDeficit = Math.round(weekDates.reduce((sum, date) => {
    const stats = getStats(date);
    return sum + metrics.tdee + stats.exercise - stats.intake;
  }, 0));
  let streak = 0;
  for (let date = state.selectedDate; hasAnyLog(date); date = addDays(date, -1)) {
    streak += 1;
  }
  return { weekLogged, weekDeficit, streak };
}

function hasAnyLog(date) {
  const day = state.logs[date];
  return Boolean(day && ((day.food || []).length || (day.exercise || []).length));
}

function getDayLog(date) {
  state.logs[date] ||= { food: [], exercise: [] };
  state.logs[date].food ||= [];
  state.logs[date].exercise ||= [];
  return state.logs[date];
}

function loadState() {
  try {
    return { ...structuredClone(defaultState), ...(JSON.parse(localStorage.getItem(storageKey)) || {}) };
  } catch {
    return structuredClone(defaultState);
  }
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
  if (data?.app_state) state = { ...structuredClone(defaultState), ...data.app_state };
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

function number(value, fallback) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}
