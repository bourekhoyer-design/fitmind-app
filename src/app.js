const DAY_KEYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
const DAY_LABELS = {
  mon: "周一",
  tue: "周二",
  wed: "周三",
  thu: "周四",
  fri: "周五",
  sat: "周六",
  sun: "周日"
};

const ACTIVITY_FACTORS = {
  sedentary: { label: "久坐", factor: 1.2 },
  light: { label: "轻度活动", factor: 1.375 },
  moderate: { label: "中度活动", factor: 1.55 },
  active: { label: "高活动量", factor: 1.725 },
  heavy: { label: "重体力", factor: 1.9 }
};

const FOOD_DB = [
  { name: "米饭", kcal: 116, protein: 2.6, fat: 0.3, carb: 25.9 },
  { name: "西红柿炒鸡蛋", kcal: 105, protein: 5.1, fat: 7.2, carb: 4.9 },
  { name: "鸡胸肉", kcal: 165, protein: 31, fat: 3.6, carb: 0 },
  { name: "牛肉", kcal: 250, protein: 26, fat: 15, carb: 0 },
  { name: "青菜", kcal: 28, protein: 2.1, fat: 0.4, carb: 4.2 },
  { name: "豆腐", kcal: 84, protein: 8.1, fat: 4.8, carb: 3.7 },
  { name: "面条", kcal: 138, protein: 4.5, fat: 0.8, carb: 27 },
  { name: "苹果", kcal: 53, protein: 0.3, fat: 0.2, carb: 13.7 },
  { name: "酸奶", kcal: 72, protein: 3.2, fat: 2.7, carb: 8.9 },
  { name: "燕麦", kcal: 367, protein: 15, fat: 6.7, carb: 61.6 },
  { name: "三文鱼", kcal: 208, protein: 20, fat: 13, carb: 0 },
  { name: "红薯", kcal: 86, protein: 1.6, fat: 0.1, carb: 20.1 }
];

const MEAL_TEMPLATES = [
  [
    { foodName: "米饭", gram: 180, confidence: 0.86 },
    { foodName: "西红柿炒鸡蛋", gram: 220, confidence: 0.82 },
    { foodName: "青菜", gram: 120, confidence: 0.76 }
  ],
  [
    { foodName: "鸡胸肉", gram: 160, confidence: 0.84 },
    { foodName: "红薯", gram: 180, confidence: 0.8 },
    { foodName: "青菜", gram: 160, confidence: 0.78 }
  ],
  [
    { foodName: "面条", gram: 260, confidence: 0.79 },
    { foodName: "牛肉", gram: 90, confidence: 0.72 },
    { foodName: "青菜", gram: 80, confidence: 0.75 }
  ],
  [
    { foodName: "燕麦", gram: 50, confidence: 0.81 },
    { foodName: "酸奶", gram: 180, confidence: 0.88 },
    { foodName: "苹果", gram: 120, confidence: 0.83 }
  ]
];

const RECIPE_POOLS = {
  balanced: {
    breakfast: ["燕麦酸奶碗 + 苹果", "鸡蛋全麦三明治 + 无糖豆浆", "小米粥 + 水煮蛋 + 凉拌青菜"],
    lunch: ["米饭 + 西红柿炒鸡蛋 + 清炒青菜", "鸡胸肉饭碗 + 豆腐 + 时蔬", "牛肉面半份 + 青菜加量"],
    dinner: ["红薯 + 三文鱼/鸡胸肉 + 沙拉", "豆腐青菜汤 + 半碗米饭", "鸡蛋蔬菜面 + 少油烹饪"],
    snack: ["酸奶", "苹果", "无糖豆浆"]
  },
  lowCarb: {
    breakfast: ["鸡蛋 + 酸奶 + 少量坚果", "豆腐蔬菜汤 + 水煮蛋", "无糖豆浆 + 鸡胸肉小份"],
    lunch: ["鸡胸肉沙拉 + 豆腐", "牛肉时蔬碗，主食半份", "三文鱼 + 大份蔬菜"],
    dinner: ["豆腐青菜汤 + 鸡蛋", "鸡胸肉 + 清炒青菜", "牛肉 + 凉拌蔬菜"],
    snack: ["酸奶", "水煮蛋", "黄瓜/番茄"]
  },
  highProtein: {
    breakfast: ["燕麦 + 酸奶 + 水煮蛋", "鸡蛋三明治 + 无糖豆浆", "豆腐脑少糖 + 鸡蛋"],
    lunch: ["鸡胸肉饭碗 + 青菜", "牛肉米饭套餐，米饭七分量", "三文鱼 + 红薯 + 时蔬"],
    dinner: ["鸡胸肉蔬菜汤 + 半碗米饭", "豆腐 + 鸡蛋 + 青菜", "牛肉青菜面，面量减少"],
    snack: ["酸奶", "鸡蛋", "豆浆"]
  },
  lightChinese: {
    breakfast: ["小米粥 + 水煮蛋 + 青菜", "燕麦粥 + 苹果", "无糖豆浆 + 全麦面包"],
    lunch: ["米饭 + 清蒸鱼/鸡胸肉 + 青菜", "番茄鸡蛋面少油版", "豆腐青菜饭碗"],
    dinner: ["青菜豆腐汤 + 红薯", "鸡蛋蔬菜汤 + 半碗米饭", "清炒时蔬 + 鸡胸肉"],
    snack: ["苹果", "酸奶", "番茄"]
  }
};

const FALLBACK_EXERCISES = [
  { id: "ex_squat_bodyweight", name: "徒手深蹲", category: "resistance", primaryUnit: "sets_reps", met: 5, equipment: "none", defaultPrescription: { sets: 4, reps: 12, restSeconds: 60 } },
  { id: "ex_push_up", name: "俯卧撑", category: "resistance", primaryUnit: "sets_reps", met: 3.8, equipment: "none", defaultPrescription: { sets: 4, reps: 10, restSeconds: 60 } },
  { id: "ex_plank", name: "平板支撑", category: "resistance", primaryUnit: "sets_duration", met: 3.3, equipment: "none", defaultPrescription: { sets: 4, durationSeconds: 45, restSeconds: 45 } },
  { id: "ex_running_easy", name: "慢跑", category: "cardio", primaryUnit: "minutes_distance", met: 7, equipment: "none", defaultPrescription: { durationMinutes: 30, targetHeartRateBpm: 135 } },
  { id: "ex_jump_rope", name: "跳绳", category: "cardio", primaryUnit: "minutes", met: 11.8, equipment: "jump_rope", defaultPrescription: { durationMinutes: 15 } },
  { id: "ex_swim_freestyle", name: "自由泳", category: "cardio", primaryUnit: "distance_minutes", met: 8.3, equipment: "pool", defaultPrescription: { distanceMeters: 1000 } }
];

const storageKey = "fitmind-mvp-state-v2";
const appConfig = window.FITMIND_CONFIG || {};

let supabaseClient = null;
let currentCloudUser = null;
let remoteSaveTimer = null;

const state = {
  onboarded: false,
  appStartedAt: todayIso(),
  selectedDate: todayIso(),
  profile: {
    gender: "female",
    age: 30,
    heightCm: 165,
    weightKg: 68,
    bodyFatPercent: "",
    activityLevel: "moderate"
  },
  goal: {
    weeklyLossKg: 0.8,
    proteinMode: "balanced",
    exercisePreference: "mixed",
    dietPreference: "balanced",
    dislikedFoods: "",
    schedule: { mon: 45, tue: 0, wed: 45, thu: 0, fri: 45, sat: 60, sun: 0 }
  },
  exerciseCatalog: [],
  plan: null,
  pendingMealItems: [],
  mealsByDate: {},
  plannedWorkoutCompletions: {},
  customWorkoutsByDate: {}
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

init();

async function init() {
  loadState();
  migrateLegacyState();
  await initCloudClient();
  await restoreCloudSession();
  state.exerciseCatalog = await loadExerciseCatalog();
  bindShellTools();
  bindNavigation();
  bindAuthTools();
  bindForms();
  bindFoodTools();
  bindWorkoutTools();
  bindLibrarySearch();
  renderStaticControls();
  hydrateForms();
  if (!state.plan) generatePlan(false);
  if (!state.onboarded) switchTab("profile");
  renderAll();
}

async function loadExerciseCatalog() {
  try {
    const response = await fetch("data/exercises_seed.json", { cache: "no-store" });
    if (!response.ok) throw new Error("exercise json unavailable");
    return await response.json();
  } catch (error) {
    return FALLBACK_EXERCISES;
  }
}

async function initCloudClient() {
  if (!appConfig.supabaseUrl || !appConfig.supabaseAnonKey) return;
  try {
    const module = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm");
    supabaseClient = module.createClient(appConfig.supabaseUrl, appConfig.supabaseAnonKey);
  } catch (error) {
    supabaseClient = null;
    console.warn("Supabase client failed to load", error);
  }
}

async function restoreCloudSession() {
  if (!supabaseClient) return;
  try {
    const { data } = await supabaseClient.auth.getSession();
    currentCloudUser = data?.session?.user || null;
    if (currentCloudUser) await loadRemoteState();
  } catch (error) {
    console.warn("Cloud session restore failed", error);
  }
}

async function loadRemoteState() {
  if (!supabaseClient || !currentCloudUser) return;
  const { data, error } = await supabaseClient
    .from("user_states")
    .select("app_state")
    .eq("user_id", currentCloudUser.id)
    .maybeSingle();
  if (error) {
    console.warn("Remote state load failed", error);
    return;
  }
  if (data?.app_state) {
    Object.assign(state, data.app_state);
    state.pendingMealItems = [];
  }
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (!saved) return;
    Object.assign(state, saved);
    state.pendingMealItems = [];
  } catch (error) {
    localStorage.removeItem(storageKey);
  }
}

function migrateLegacyState() {
  if (!state.mealsByDate) state.mealsByDate = {};
  if (!state.customWorkoutsByDate) state.customWorkoutsByDate = {};
  if (!state.plannedWorkoutCompletions) state.plannedWorkoutCompletions = {};
  if (!state.selectedDate) state.selectedDate = todayIso();
  if (!state.appStartedAt) state.appStartedAt = todayIso();
}

function saveState() {
  const persistable = getPersistableState();
  localStorage.setItem(storageKey, JSON.stringify(persistable));
  scheduleRemoteSave();
}

function getPersistableState() {
  const { exerciseCatalog, pendingMealItems, ...persistable } = state;
  return persistable;
}

function scheduleRemoteSave() {
  if (!supabaseClient || !currentCloudUser) return;
  window.clearTimeout(remoteSaveTimer);
  remoteSaveTimer = window.setTimeout(saveRemoteState, 500);
}

async function saveRemoteState() {
  if (!supabaseClient || !currentCloudUser) return;
  const payload = {
    user_id: currentCloudUser.id,
    app_state: getPersistableState(),
    updated_at: new Date().toISOString()
  };
  const { error } = await supabaseClient.from("user_states").upsert(payload);
  if (error) console.warn("Remote state save failed", error);
}

function bindShellTools() {
  $("#sidebarToggle").addEventListener("click", () => {
    document.body.classList.toggle("nav-open");
  });
  $("#sidebarBackdrop").addEventListener("click", () => {
    document.body.classList.remove("nav-open");
  });
}

function bindNavigation() {
  $$(".nav-tab").forEach((button) => {
    button.addEventListener("click", () => switchTab(button.dataset.tab));
  });

  $("#generatePlanBtn").addEventListener("click", () => {
    syncForms();
    generatePlan(true);
    state.onboarded = true;
    saveState();
    renderAll();
    switchTab("plan");
  });

  $("#goProfileBtn").addEventListener("click", () => switchTab("profile"));

  $("#finishOnboardingBtn").addEventListener("click", () => {
    syncForms();
    generatePlan(true);
    state.onboarded = true;
    saveState();
    renderAll();
    switchTab("plan");
  });

  $("#activeDay").addEventListener("change", (event) => {
    state.selectedDate = event.target.value;
    saveState();
    renderAll();
  });
}

function switchTab(tabId) {
  $$(".nav-tab").forEach((tab) => tab.classList.toggle("active", tab.dataset.tab === tabId));
  $$(".tab-panel").forEach((panel) => panel.classList.toggle("active", panel.id === tabId));
  document.body.classList.remove("nav-open");
}

function bindAuthTools() {
  $("#loginBtn").addEventListener("click", () => handleLogin("login"));
  $("#signupBtn").addEventListener("click", () => handleLogin("signup"));
  $("#logoutBtn").addEventListener("click", handleLogout);
}

async function handleLogin(mode) {
  if (!supabaseClient) {
    $("#accountHint").textContent = "还没有配置云端账号系统。请先在 src/config.js 填入 Supabase URL 和 anon key。";
    return;
  }
  const email = $("#authEmail").value.trim();
  const password = $("#authPassword").value;
  if (!email || !password) {
    $("#accountHint").textContent = "请输入邮箱和密码。";
    return;
  }

  const result = mode === "signup"
    ? await supabaseClient.auth.signUp({ email, password })
    : await supabaseClient.auth.signInWithPassword({ email, password });

  if (result.error) {
    $("#accountHint").textContent = result.error.message;
    return;
  }

  currentCloudUser = result.data.user || result.data.session?.user || null;
  if (currentCloudUser) {
    await loadRemoteState();
    await saveRemoteState();
  }
  renderAll();
}

async function handleLogout() {
  if (supabaseClient) await supabaseClient.auth.signOut();
  currentCloudUser = null;
  renderAll();
}

function bindForms() {
  ["#profileForm", "#goalForm"].forEach((selector) => {
    $(selector).addEventListener("input", () => {
      syncForms();
      renderMetrics();
      saveState();
    });
  });
}

function bindFoodTools() {
  $("#mealImage").addEventListener("change", (event) => {
    const file = event.target.files?.[0];
    const preview = $("#mealPreview");
    if (!file) {
      preview.classList.add("hidden");
      preview.removeAttribute("src");
      return;
    }
    preview.src = URL.createObjectURL(file);
    preview.classList.remove("hidden");
  });

  $("#recognizeFoodBtn").addEventListener("click", async () => {
    state.pendingMealItems = await recognizeFood();
    renderPendingMealItems();
  });

  $("#addManualFoodBtn").addEventListener("click", () => {
    const name = $("#manualFoodName").value.trim() || "米饭";
    const gram = toNumber($("#manualFoodGram").value, 100);
    state.pendingMealItems.push(makeMealItem(name, gram, 1, "manual"));
    renderPendingMealItems();
  });

  $("#saveMealBtn").addEventListener("click", () => {
    if (!state.pendingMealItems.length) return;
    const date = state.selectedDate;
    const meal = {
      id: `meal_${Date.now()}`,
      createdAt: new Date().toISOString(),
      items: state.pendingMealItems.map((item) => ({ ...item })),
      totals: sumMealItems(state.pendingMealItems)
    };
    state.mealsByDate[date] = [...(state.mealsByDate[date] || []), meal];
    state.pendingMealItems = [];
    saveState();
    renderAll();
  });
}

function bindWorkoutTools() {
  $("#saveCustomWorkoutBtn").addEventListener("click", () => {
    const name = $("#customWorkoutName").value.trim() || "自定义运动";
    const minutes = toNumber($("#customWorkoutMinutes").value, 30);
    const kcal = toNumber($("#customWorkoutKcal").value, 150);
    const workout = {
      id: `custom_workout_${Date.now()}`,
      name,
      minutes,
      kcal,
      createdAt: new Date().toISOString()
    };
    const date = state.selectedDate;
    state.customWorkoutsByDate[date] = [...(state.customWorkoutsByDate[date] || []), workout];
    saveState();
    renderAll();
  });
}

function bindLibrarySearch() {
  $("#exerciseSearch").addEventListener("input", renderExerciseLibrary);
}

function renderStaticControls() {
  renderDateSelector();
  $("#scheduleGrid").innerHTML = DAY_KEYS.map((key) => `
    <div class="day-input">
      <strong>${DAY_LABELS[key]}</strong>
      <input data-schedule-day="${key}" type="number" min="0" max="180" step="5" aria-label="${DAY_LABELS[key]}可运动分钟" />
    </div>
  `).join("");

  $$("[data-schedule-day]").forEach((input) => {
    input.addEventListener("input", () => {
      syncForms();
      renderMetrics();
      saveState();
    });
  });
}

function renderDateSelector() {
  const dates = getCalendarDates();
  $("#activeDay").innerHTML = dates.map((date) => {
    const label = `${formatShortDate(date)} ${DAY_LABELS[getDayKey(date)]}`;
    return `<option value="${date}">${label}</option>`;
  }).join("");
  $("#activeDay").value = state.selectedDate;
}

function hydrateForms() {
  const profileForm = $("#profileForm");
  Object.entries(state.profile).forEach(([key, value]) => {
    if (profileForm.elements[key]) profileForm.elements[key].value = value;
  });

  const goalForm = $("#goalForm");
  Object.entries(state.goal).forEach(([key, value]) => {
    if (key !== "schedule" && goalForm.elements[key]) goalForm.elements[key].value = value;
  });

  $$("[data-schedule-day]").forEach((input) => {
    input.value = state.goal.schedule[input.dataset.scheduleDay] || 0;
  });
}

function syncForms() {
  const profile = new FormData($("#profileForm"));
  state.profile = {
    gender: profile.get("gender"),
    age: toNumber(profile.get("age"), 30),
    heightCm: toNumber(profile.get("heightCm"), 165),
    weightKg: toNumber(profile.get("weightKg"), 68),
    bodyFatPercent: profile.get("bodyFatPercent") || "",
    activityLevel: profile.get("activityLevel")
  };

  const goal = new FormData($("#goalForm"));
  state.goal.weeklyLossKg = toNumber(goal.get("weeklyLossKg"), 0.8);
  state.goal.proteinMode = goal.get("proteinMode");
  state.goal.exercisePreference = goal.get("exercisePreference");
  state.goal.dietPreference = goal.get("dietPreference");
  state.goal.dislikedFoods = goal.get("dislikedFoods") || "";
  $$("[data-schedule-day]").forEach((input) => {
    state.goal.schedule[input.dataset.scheduleDay] = toNumber(input.value, 0);
  });
}

function calculateMetrics() {
  const { gender, age, heightCm, weightKg, activityLevel } = state.profile;
  const bmr = gender === "male"
    ? 10 * weightKg + 6.25 * heightCm - 5 * age + 5
    : 10 * weightKg + 6.25 * heightCm - 5 * age - 161;
  const tdee = bmr * ACTIVITY_FACTORS[activityLevel].factor;
  const weeklyDeficit = state.goal.weeklyLossKg * 7700;
  const dailyDeficit = weeklyDeficit / 7;
  const minIntake = gender === "male" ? 1500 : 1200;
  const availableMinutes = DAY_KEYS.reduce((sum, day) => sum + (state.goal.schedule[day] || 0), 0);
  return { bmr, tdee, weeklyDeficit, dailyDeficit, minIntake, availableMinutes };
}

function assessSafety(metrics, targetIntake) {
  if (state.goal.weeklyLossKg > 1 || targetIntake < metrics.minIntake) {
    return {
      level: "danger",
      label: "目标过激",
      message: "当前目标可能导致每日摄入低于安全阈值，建议调整为每周 0.5-1 kg。"
    };
  }
  if (state.goal.weeklyLossKg < 0.5) {
    return {
      level: "warn",
      label: "偏保守",
      message: "目标低于常见减脂周期，适合恢复期或长期维持。"
    };
  }
  return {
    level: "good",
    label: "安全范围",
    message: "目标处于推荐范围，计划将按饮食与运动双轨分配。"
  };
}

function generatePlan(announce) {
  const metrics = calculateMetrics();
  const exerciseCapacity = estimateExerciseCapacity();
  const plannedExerciseDeficit = Math.min(metrics.weeklyDeficit * 0.35, exerciseCapacity);
  const dietDeficitDaily = (metrics.weeklyDeficit - plannedExerciseDeficit) / 7;
  let targetIntake = Math.round(metrics.tdee - dietDeficitDaily);
  const safety = assessSafety(metrics, targetIntake);
  if (targetIntake < metrics.minIntake) targetIntake = metrics.minIntake;

  const macros = getMacroRatios(state.goal.proteinMode, state.goal.dietPreference);
  state.plan = {
    createdAt: new Date().toISOString(),
    weekStart: getWeekStart(state.selectedDate),
    metrics,
    targetIntake,
    safety,
    macros,
    mealSplit: { breakfast: 0.25, lunch: 0.4, dinner: 0.3, snack: 0.05 },
    meals: buildWeeklyMealPlan(targetIntake),
    plannedExerciseDeficit,
    workouts: DAY_KEYS.map((day, index) => buildWorkoutDay(day, index))
  };
  saveState();
}

function buildWeeklyMealPlan(targetIntake) {
  const pool = RECIPE_POOLS[state.goal.dietPreference] || RECIPE_POOLS.balanced;
  const split = { breakfast: 0.25, lunch: 0.4, dinner: 0.3, snack: 0.05 };
  const labels = { breakfast: "早餐", lunch: "午餐", dinner: "晚餐", snack: "加餐" };
  return DAY_KEYS.map((day, index) => {
    const meals = Object.entries(split).map(([key, ratio]) => {
      const options = pool[key];
      return {
        type: key,
        label: labels[key],
        kcal: Math.round(targetIntake * ratio),
        suggestion: options[index % options.length]
      };
    });
    return { day, meals };
  });
}

function estimateExerciseCapacity() {
  return DAY_KEYS.reduce((sum, day) => {
    const minutes = state.goal.schedule[day] || 0;
    return sum + 6.5 * state.profile.weightKg * (minutes / 60);
  }, 0);
}

function getMacroRatios(proteinMode, dietPreference) {
  if (dietPreference === "lowCarb") return { carb: 0.3, protein: 0.35, fat: 0.35 };
  if (dietPreference === "highProtein" || proteinMode === "high") return { carb: 0.38, protein: 0.34, fat: 0.28 };
  if (proteinMode === "light") return { carb: 0.5, protein: 0.25, fat: 0.25 };
  return { carb: 0.45, protein: 0.3, fat: 0.25 };
}

function buildWorkoutDay(day, index) {
  const minutes = state.goal.schedule[day] || 0;
  if (!minutes) return { day, minutes: 0, targetBurn: 0, items: [], note: "休息日，可自行补充散步、拉伸或其他实际运动。" };

  const selected = selectExercisesForPreference(index, minutes);
  const totalWeight = selected.reduce((sum, item) => sum + (item.category === "cardio" ? 1.35 : 1), 0);
  const items = selected.map((exercise) => {
    const weight = exercise.category === "cardio" ? 1.35 : 1;
    const durationMinutes = Math.max(6, Math.round((minutes * weight) / totalWeight));
    const plannedKcal = Math.round(exercise.met * state.profile.weightKg * (durationMinutes / 60));
    return {
      exerciseId: exercise.id,
      name: exercise.name,
      type: exercise.category,
      unit: exercise.primaryUnit,
      met: exercise.met,
      durationMinutes,
      plannedKcal,
      prescription: exercise.defaultPrescription || {}
    };
  });

  return {
    day,
    minutes,
    targetBurn: items.reduce((sum, item) => sum + item.plannedKcal, 0),
    items,
    note: minutes >= 60 ? "抗阻 + 有氧组合" : "紧凑训练日"
  };
}

function selectExercisesForPreference(index, minutes) {
  const catalog = state.exerciseCatalog.length ? state.exerciseCatalog : FALLBACK_EXERCISES;
  const pick = (...ids) => ids.map((id) => catalog.find((item) => item.id === id)).filter(Boolean);
  const pref = state.goal.exercisePreference;

  if (pref === "home") return pick("ex_squat_bodyweight", "ex_push_up", "ex_plank", "ex_jumping_jack");
  if (pref === "gym") return pick("ex_dumbbell_row", "ex_goblet_squat", "ex_lat_pulldown", "ex_cycling_stationary");
  if (pref === "run") return pick("ex_running_easy", "ex_walking_brisk", "ex_treadmill_incline_walk");
  if (pref === "swim") return pick("ex_swim_freestyle", "ex_swim_breaststroke", "ex_dynamic_stretch");
  if (minutes >= 75) return pick("ex_goblet_squat", "ex_dumbbell_row", "ex_swim_freestyle");
  if (index % 3 === 0) return pick("ex_squat_bodyweight", "ex_push_up", "ex_plank", "ex_running_easy");
  if (index % 3 === 1) return pick("ex_dumbbell_row", "ex_goblet_squat", "ex_jump_rope");
  return pick("ex_running_easy", "ex_squat_bodyweight", "ex_push_up");
}

function renderAll() {
  renderDateSelector();
  renderAccount();
  renderOnboarding();
  renderMetrics();
  renderDashboard();
  renderPlan();
  renderPendingMealItems();
  renderMealLog();
  renderWorkoutChecklist();
  renderCustomWorkoutLog();
  renderWeeklySummary();
  renderCalendar();
  renderHistoryDetail();
  renderExerciseLibrary();
}

function renderAccount() {
  const configured = Boolean(supabaseClient);
  $("#authEmail").disabled = !configured || Boolean(currentCloudUser);
  $("#authPassword").disabled = !configured || Boolean(currentCloudUser);
  $("#loginBtn").disabled = !configured || Boolean(currentCloudUser);
  $("#signupBtn").disabled = !configured || Boolean(currentCloudUser);
  $("#logoutBtn").classList.toggle("hidden", !currentCloudUser);

  if (currentCloudUser) {
    $("#accountStatus").textContent = currentCloudUser.email || "已登录";
    $("#accountHint").textContent = "云端同步已开启，记录会保存到你的账号。";
    return;
  }
  if (configured) {
    $("#accountStatus").textContent = "账号同步";
    $("#accountHint").textContent = "登录后可跨设备同步个人信息、饮食和运动记录。";
    return;
  }
  $("#accountStatus").textContent = "本机体验模式";
  $("#accountHint").textContent = "当前记录只保存在本机浏览器。配置 Supabase 后可开启账号同步。";
}

function renderOnboarding() {
  $("#onboardingBanner").classList.toggle("hidden", state.onboarded);
}

function renderMetrics() {
  const metrics = calculateMetrics();
  const targetIntake = state.plan?.targetIntake || Math.round(metrics.tdee - metrics.dailyDeficit);
  const safety = assessSafety(metrics, targetIntake);
  $("#metricsOutput").innerHTML = [
    metricCard("BMR", `${Math.round(metrics.bmr)} kcal`, "Mifflin-St Jeor"),
    metricCard("TDEE", `${Math.round(metrics.tdee)} kcal`, ACTIVITY_FACTORS[state.profile.activityLevel].label),
    metricCard("每日目标缺口", `${Math.round(metrics.dailyDeficit)} kcal`, `${state.goal.weeklyLossKg} kg / 周`),
    metricCard("安全阈值", `${metrics.minIntake} kcal`, safety.message)
  ].join("");
}

function metricCard(label, value, hint) {
  return `<div><span>${label}</span><strong>${value}</strong><p>${hint}</p></div>`;
}

function renderDashboard() {
  const metrics = state.plan?.metrics || calculateMetrics();
  const date = state.selectedDate;
  const intake = getDayIntake(date).kcal;
  const workoutBurn = getDayWorkoutBurn(date);
  const balance = Math.round(metrics.tdee + workoutBurn - intake);
  const target = Math.round(metrics.dailyDeficit);
  const degrees = Math.round(clamp(target > 0 ? balance / target : 0, 0, 1) * 360);
  const status = balance >= 0 ? "热量赤字" : "热量盈余";

  $("#balanceTitle").textContent = `${formatShortDate(date)} ${status}`;
  $("#balanceValue").textContent = balance;
  $("#dashTdee").textContent = `${Math.round(metrics.tdee)} kcal`;
  $("#dashIntake").textContent = `${Math.round(intake)} kcal`;
  $("#dashWorkout").textContent = `${Math.round(workoutBurn)} kcal`;
  $("#dashTarget").textContent = `${target} kcal`;
  $("#deficitRing").style.background = `conic-gradient(${balance >= 0 ? "var(--green)" : "var(--red)"} ${degrees}deg, var(--line) ${degrees}deg)`;

  const safety = state.plan?.safety || assessSafety(metrics, metrics.tdee - metrics.dailyDeficit);
  $("#safetyBadge").className = `badge ${safety.level}`;
  $("#safetyBadge").textContent = safety.label;

  renderTodayTasks();
  renderMealBudget();
}

function renderTodayTasks() {
  const workout = getWorkoutForSelectedDate();
  const custom = state.customWorkoutsByDate[state.selectedDate] || [];
  if ((!workout || !workout.items.length) && !custom.length) {
    $("#todayTasks").className = "task-list empty-state";
    $("#todayTasks").textContent = "今天没有计划安排，也可以自行记录实际饮食和运动。";
    return;
  }

  const plannedHtml = workout?.items?.map((item) => `
    <div class="task-card">
      <strong>${item.name}</strong>
      <p>${formatPrescription(item)} · 预计 ${item.plannedKcal} kcal</p>
    </div>
  `).join("") || "";
  const customHtml = custom.map((item) => `
    <div class="task-card">
      <strong>${item.name}</strong>
      <p>实际 ${item.minutes} 分钟 · ${item.kcal} kcal</p>
    </div>
  `).join("");

  $("#todayTasks").className = "task-list";
  $("#todayTasks").innerHTML = plannedHtml + customHtml;
}

function renderMealBudget() {
  if (!state.plan) {
    $("#mealBudget").innerHTML = `<div class="empty-state">生成计划后显示三餐预算。</div>`;
    return;
  }
  const labels = { breakfast: "早餐", lunch: "午餐", dinner: "晚餐", snack: "加餐" };
  $("#mealBudget").innerHTML = Object.entries(state.plan.mealSplit).map(([key, ratio]) => {
    const kcal = Math.round(state.plan.targetIntake * ratio);
    return `<div class="budget-row"><span>${labels[key]}</span><strong>${kcal} kcal</strong></div>`;
  }).join("");
}

function renderPlan() {
  if (!state.plan) {
    $("#planSafetyNotice").classList.add("hidden");
    $("#planSummary").innerHTML = "";
    $("#weeklyPlan").innerHTML = `<div class="empty-state">请先生成计划。</div>`;
    return;
  }

  const macros = state.plan.macros;
  renderPlanSafetyNotice();
  $("#planSummary").innerHTML = [
    summaryCard("目标摄入", `${state.plan.targetIntake} kcal/日`, "生成后每日可按实际记录修改"),
    summaryCard("运动偏好", getPreferenceLabel(state.goal.exercisePreference), "动作会优先匹配偏好"),
    summaryCard("宏量比例", `碳${pct(macros.carb)} 蛋${pct(macros.protein)} 脂${pct(macros.fat)}`, "每日建议"),
    summaryCard("安全状态", state.plan.safety.label, state.plan.safety.message)
  ].join("");

  const weekStart = state.plan.weekStart || getWeekStart(state.selectedDate);
  $("#weeklyPlan").innerHTML = state.plan.workouts.map((dayPlan, index) => {
    const date = addDays(weekStart, index);
    const mealPlan = state.plan.meals?.find((entry) => entry.day === dayPlan.day);
    return `
      <article class="day-card">
        <h3>${DAY_LABELS[dayPlan.day]}</h3>
        <p class="eyebrow">${formatShortDate(date)} · ${dayPlan.minutes ? `${dayPlan.minutes} 分钟 · ${dayPlan.targetBurn} kcal` : "休息日"}</p>
        <div class="plan-section">
          <strong>食谱建议</strong>
          ${mealPlan?.meals?.map((meal) => `
            <p>${meal.label} ${meal.kcal} kcal：${meal.suggestion}</p>
          `).join("") || "<p>暂无食谱建议</p>"}
        </div>
        <div class="plan-section">
          <strong>运动安排</strong>
        ${dayPlan.items.length ? dayPlan.items.map((item) => `
          <div class="plan-item">
            <strong>${item.name}</strong>
            <p>${formatPrescription(item)}</p>
            <p>${item.type === "cardio" ? "有氧" : "抗阻/力量"} · MET ${item.met} · ${item.durationMinutes} 分钟</p>
          </div>
        `).join("") : `<div class="plan-item"><p>${dayPlan.note}</p></div>`}
        </div>
      </article>
    `;
  }).join("");
}

function renderPlanSafetyNotice() {
  const notice = $("#planSafetyNotice");
  if (!state.plan || state.plan.safety.level !== "danger") {
    notice.classList.add("hidden");
    notice.innerHTML = "";
    return;
  }
  notice.className = "safety-notice danger";
  notice.innerHTML = `
    <strong>${state.plan.safety.label}</strong>
    <span>${state.plan.safety.message} 系统已把目标摄入限制在安全阈值以上，你也可以把本周减重目标调到 0.5-1 kg 后重新生成。</span>
  `;
}

function summaryCard(label, value, hint) {
  return `<div class="summary-card"><span>${label}</span><strong>${value}</strong><p>${hint}</p></div>`;
}

function renderPendingMealItems() {
  const container = $("#recognizedItems");
  if (!state.pendingMealItems.length) {
    container.innerHTML = `<div class="empty-state">上传照片后点击 AI 识别，或输入食物名称和克重后手动添加。</div>`;
    return;
  }

  container.innerHTML = state.pendingMealItems.map((item) => {
    const totals = calculateFoodTotals(item);
    return `
      <div class="meal-row" data-food-id="${item.id}">
        <label>
          ${item.foodName}
          <input class="food-gram" type="number" min="1" step="5" value="${item.confirmedGram}" />
        </label>
        <div>
          <strong>${Math.round(totals.kcal)} kcal</strong>
          <span>${item.source === "manual" ? "手动" : `置信度 ${Math.round(item.confidence * 100)}%`}</span>
        </div>
        <button class="remove-food" type="button">删除</button>
      </div>
    `;
  }).join("");

  $$(".meal-row").forEach((row) => {
    const item = state.pendingMealItems.find((entry) => entry.id === row.dataset.foodId);
    row.querySelector(".food-gram").addEventListener("input", (event) => {
      item.confirmedGram = toNumber(event.target.value, item.confirmedGram);
      renderPendingMealItems();
    });
    row.querySelector(".remove-food").addEventListener("click", () => {
      state.pendingMealItems = state.pendingMealItems.filter((entry) => entry.id !== item.id);
      renderPendingMealItems();
    });
  });
}

function renderMealLog() {
  const meals = state.mealsByDate[state.selectedDate] || [];
  const container = $("#mealLog");
  if (!meals.length) {
    container.className = "log-list empty-state";
    container.textContent = "这一天还没有饮食记录。";
    return;
  }
  container.className = "log-list";
  container.innerHTML = meals.map((meal) => `
    <div class="task-card">
      <strong>${Math.round(meal.totals.kcal)} kcal</strong>
      <p>${meal.items.map((item) => `${item.foodName} ${item.confirmedGram}g`).join(" / ")}</p>
      <p>蛋白 ${meal.totals.protein.toFixed(1)}g · 脂肪 ${meal.totals.fat.toFixed(1)}g · 碳水 ${meal.totals.carb.toFixed(1)}g</p>
    </div>
  `).join("");
}

function renderWorkoutChecklist() {
  const workout = getWorkoutForSelectedDate();
  const container = $("#workoutChecklist");
  if (!workout || !workout.items.length) {
    container.className = "workout-list empty-state";
    container.textContent = "这一天没有计划运动。你仍然可以在下面记录实际运动。";
    return;
  }

  container.className = "workout-list";
  container.innerHTML = workout.items.map((item) => {
    const key = plannedWorkoutKey(state.selectedDate, item.exerciseId);
    const completion = state.plannedWorkoutCompletions[key] ?? 0;
    return `
      <div class="workout-row" data-completion-key="${key}">
        <div>
          <strong>${item.name}</strong>
          <p>${formatPrescription(item)} · 计划 ${item.plannedKcal} kcal</p>
        </div>
        <label>
          完成 %
          <input class="completion-input" type="number" min="0" max="150" step="5" value="${completion}" />
        </label>
        <button class="complete-btn" type="button">完成</button>
      </div>
    `;
  }).join("");

  $$(".workout-row").forEach((row) => {
    const key = row.dataset.completionKey;
    row.querySelector(".completion-input").addEventListener("input", (event) => {
      state.plannedWorkoutCompletions[key] = clamp(toNumber(event.target.value, 0), 0, 150);
      saveState();
      renderDashboard();
      renderCalendar();
    });
    row.querySelector(".complete-btn").addEventListener("click", () => {
      state.plannedWorkoutCompletions[key] = 100;
      saveState();
      renderAll();
    });
  });
}

function renderCustomWorkoutLog() {
  const list = state.customWorkoutsByDate[state.selectedDate] || [];
  const container = $("#customWorkoutLog");
  if (!list.length) {
    container.className = "log-list empty-state";
    container.textContent = "还没有额外运动记录。";
    return;
  }
  container.className = "log-list";
  container.innerHTML = list.map((item) => `
    <div class="task-card custom-workout-card" data-custom-workout-id="${item.id}">
      <strong>${item.name}</strong>
      <p>${item.minutes} 分钟 · ${item.kcal} kcal</p>
      <button class="remove-custom-workout secondary-btn" type="button">删除</button>
    </div>
  `).join("");

  $$(".custom-workout-card").forEach((card) => {
    card.querySelector(".remove-custom-workout").addEventListener("click", () => {
      state.customWorkoutsByDate[state.selectedDate] = list.filter((item) => item.id !== card.dataset.customWorkoutId);
      saveState();
      renderAll();
    });
  });
}

function renderWeeklySummary() {
  const dates = getCurrentWeekDates();
  const rows = dates.map((date) => getDailyStats(date));
  const totalDeficit = rows.reduce((sum, row) => sum + row.balance, 0);
  const totalIntake = rows.reduce((sum, row) => sum + row.intake, 0);
  const totalWorkout = rows.reduce((sum, row) => sum + row.workout, 0);
  const loggedDays = rows.filter((row) => row.intake > 0 || row.workout > 0).length;
  const target = Math.round((state.plan?.metrics.dailyDeficit || calculateMetrics().dailyDeficit) * 7);
  const gap = totalDeficit - target;

  $("#weeklySummary").innerHTML = `
    <section class="panel">
      <div class="panel-title">
        <div>
          <p class="eyebrow">Weekly Review</p>
          <h2>本周总结</h2>
        </div>
        <span class="badge ${gap >= 0 ? "good" : "warn"}">${gap >= 0 ? "达标" : "未达标"}</span>
      </div>
      <div class="summary-strip">
        ${summaryCard("累计热量盈缺", `${Math.round(totalDeficit)} kcal`, `周目标 ${target} kcal`)}
        ${summaryCard("平均每日盈缺", `${Math.round(totalDeficit / 7)} kcal`, "正数为赤字")}
        ${summaryCard("累计摄入", `${Math.round(totalIntake)} kcal`, "来自饮食记录")}
        ${summaryCard("运动消耗", `${Math.round(totalWorkout)} kcal`, "计划完成 + 实际补充")}
      </div>
    </section>
    <section class="panel">
      <div class="panel-title">
        <div>
          <p class="eyebrow">建议</p>
          <h2>下周调整</h2>
        </div>
      </div>
      <div class="detail-list">
        <div class="task-card"><strong>记录完整度</strong><p>本周 ${loggedDays}/7 天有记录。记录越完整，AI 下周计划越准。</p></div>
        <div class="task-card"><strong>目标偏差</strong><p>${gap >= 0 ? "本周缺口达到目标，可保持当前强度。" : "本周缺口低于目标，建议优先补齐饮食记录，或增加 2 次 20-30 分钟低强度有氧。"}</p></div>
        <div class="task-card"><strong>安全提醒</strong><p>${state.plan?.safety.message || "计划需保持在安全摄入阈值之上。"}</p></div>
      </div>
    </section>
  `;
}

function renderCalendar() {
  const dates = getCalendarDates();
  $("#calorieCalendar").innerHTML = dates.map((date) => {
    const stats = getDailyStats(date);
    const tone = stats.balance >= 0 ? "good" : "danger";
    const isSelected = date === state.selectedDate ? "selected" : "";
    return `
      <button class="calendar-cell ${tone} ${isSelected}" data-calendar-date="${date}" type="button">
        <strong>${date.slice(8, 10)}</strong>
        <span>${DAY_LABELS[getDayKey(date)]}</span>
        <em>${Math.round(stats.balance)} kcal</em>
      </button>
    `;
  }).join("");

  $$("[data-calendar-date]").forEach((cell) => {
    cell.addEventListener("click", () => {
      state.selectedDate = cell.dataset.calendarDate;
      saveState();
      renderAll();
      switchTab("history");
    });
  });
}

function renderHistoryDetail() {
  const date = state.selectedDate;
  const stats = getDailyStats(date);
  const meals = state.mealsByDate[date] || [];
  const custom = state.customWorkoutsByDate[date] || [];
  const planned = getWorkoutForDate(date)?.items || [];

  $("#historyDetailTitle").textContent = `${formatShortDate(date)} 明细`;
  $("#historyDetail").innerHTML = `
    <div class="task-card">
      <strong>${stats.balance >= 0 ? "热量赤字" : "热量盈余"} ${Math.round(stats.balance)} kcal</strong>
      <p>TDEE ${Math.round(stats.tdee)} · 摄入 ${Math.round(stats.intake)} · 运动 ${Math.round(stats.workout)}</p>
    </div>
    <div class="task-card">
      <strong>饮食</strong>
      <p>${meals.length ? meals.map((meal) => meal.items.map((item) => `${item.foodName} ${item.confirmedGram}g`).join(" / ")).join("；") : "没有饮食记录"}</p>
    </div>
    <div class="task-card">
      <strong>计划运动</strong>
      <p>${planned.length ? planned.map((item) => `${item.name} ${state.plannedWorkoutCompletions[plannedWorkoutKey(date, item.exerciseId)] || 0}%`).join(" / ") : "没有计划运动"}</p>
    </div>
    <div class="task-card">
      <strong>实际补充运动</strong>
      <p>${custom.length ? custom.map((item) => `${item.name} ${item.minutes}分钟 ${item.kcal}kcal`).join(" / ") : "没有额外运动"}</p>
    </div>
  `;
}

function renderExerciseLibrary() {
  const query = ($("#exerciseSearch").value || "").trim().toLowerCase();
  const catalog = state.exerciseCatalog.length ? state.exerciseCatalog : FALLBACK_EXERCISES;
  const filtered = catalog.filter((item) => {
    const haystack = `${item.name} ${item.category} ${item.equipment} ${item.primaryUnit}`.toLowerCase();
    return !query || haystack.includes(query);
  });

  $("#exerciseLibrary").innerHTML = filtered.map((item) => `
    <div class="library-card">
      <strong>${item.name}</strong>
      <span>${item.category} · ${item.primaryUnit}</span>
      <p>MET ${item.met} · 器械 ${item.equipment}</p>
      <p>${formatDefaultPrescription(item.defaultPrescription)}</p>
    </div>
  `).join("");
}

async function recognizeFood() {
  const file = $("#mealImage").files?.[0];
  if (!appConfig.foodVisionEndpoint || !file) {
    $("#visionStatus").textContent = appConfig.foodVisionEndpoint
      ? "请先选择餐食照片。"
      : "当前使用本地模拟识别。配置后端视觉接口后可调用真实大模型。";
    return simulateFoodRecognition();
  }

  $("#visionStatus").textContent = "正在调用真实 AI 识别...";
  try {
    const body = new FormData();
    body.append("image", file);
    const response = await fetch(appConfig.foodVisionEndpoint, { method: "POST", body });
    if (!response.ok) throw new Error(`Vision endpoint returned ${response.status}`);
    const data = await response.json();
    const items = Array.isArray(data.items) ? data.items : [];
    if (!items.length) throw new Error("Vision endpoint returned no items");
    $("#visionStatus").textContent = "AI 识别完成，请确认食物和克重。";
    return items.map(normalizeVisionItem);
  } catch (error) {
    console.warn("Vision recognition failed", error);
    $("#visionStatus").textContent = "真实识别接口失败，已切换为本地模拟结果。";
    return simulateFoodRecognition();
  }
}

function normalizeVisionItem(item) {
  if (item.kcalPer100g) {
    return {
      id: `food_${Date.now()}_${Math.random().toString(16).slice(2)}`,
      foodName: item.foodName || item.name || "未知食物",
      confirmedGram: toNumber(item.gram || item.confirmedGram, 100),
      kcalPer100g: toNumber(item.kcalPer100g, 120),
      proteinPer100g: toNumber(item.proteinPer100g, 6),
      fatPer100g: toNumber(item.fatPer100g, 4),
      carbPer100g: toNumber(item.carbPer100g, 14),
      confidence: toNumber(item.confidence, 0.7),
      source: "ai_vision"
    };
  }
  return makeMealItem(item.foodName || item.name || "未知食物", toNumber(item.gram, 100), toNumber(item.confidence, 0.7), "ai_vision");
}

function simulateFoodRecognition() {
  const index = Math.floor(Date.now() / 1000) % MEAL_TEMPLATES.length;
  return MEAL_TEMPLATES[index].map((item) => makeMealItem(item.foodName, item.gram, item.confidence, "ai_estimate"));
}

function makeMealItem(foodName, gram, confidence, source) {
  const food = FOOD_DB.find((entry) => entry.name === foodName) || estimateUnknownFood(foodName);
  return {
    id: `food_${Date.now()}_${Math.random().toString(16).slice(2)}`,
    foodName: food.name,
    confirmedGram: gram,
    kcalPer100g: food.kcal,
    proteinPer100g: food.protein,
    fatPer100g: food.fat,
    carbPer100g: food.carb,
    confidence,
    source
  };
}

function estimateUnknownFood(foodName) {
  return { name: foodName, kcal: 120, protein: 6, fat: 4, carb: 14 };
}

function getDailyStats(date) {
  const metrics = state.plan?.metrics || calculateMetrics();
  const intake = getDayIntake(date).kcal;
  const workout = getDayWorkoutBurn(date);
  return {
    date,
    tdee: metrics.tdee,
    intake,
    workout,
    balance: metrics.tdee + workout - intake
  };
}

function getDayWorkoutBurn(date) {
  const planned = getWorkoutForDate(date);
  const plannedBurn = planned?.items?.reduce((sum, item) => {
    const completion = state.plannedWorkoutCompletions[plannedWorkoutKey(date, item.exerciseId)] || 0;
    return sum + item.plannedKcal * (completion / 100);
  }, 0) || 0;
  const customBurn = (state.customWorkoutsByDate[date] || []).reduce((sum, item) => sum + item.kcal, 0);
  return plannedBurn + customBurn;
}

function getDayIntake(date) {
  const meals = state.mealsByDate[date] || [];
  return meals.reduce((sum, meal) => ({
    kcal: sum.kcal + meal.totals.kcal,
    protein: sum.protein + meal.totals.protein,
    fat: sum.fat + meal.totals.fat,
    carb: sum.carb + meal.totals.carb
  }), { kcal: 0, protein: 0, fat: 0, carb: 0 });
}

function getWorkoutForSelectedDate() {
  return getWorkoutForDate(state.selectedDate);
}

function getWorkoutForDate(date) {
  const dayKey = getDayKey(date);
  return state.plan?.workouts?.find((entry) => entry.day === dayKey);
}

function plannedWorkoutKey(date, exerciseId) {
  return `${date}_${exerciseId}`;
}

function calculateFoodTotals(item) {
  const factor = item.confirmedGram / 100;
  return {
    kcal: item.kcalPer100g * factor,
    protein: item.proteinPer100g * factor,
    fat: item.fatPer100g * factor,
    carb: item.carbPer100g * factor
  };
}

function sumMealItems(items) {
  return items.reduce((sum, item) => {
    const totals = calculateFoodTotals(item);
    return {
      kcal: sum.kcal + totals.kcal,
      protein: sum.protein + totals.protein,
      fat: sum.fat + totals.fat,
      carb: sum.carb + totals.carb
    };
  }, { kcal: 0, protein: 0, fat: 0, carb: 0 });
}

function formatPrescription(item) {
  const p = item.prescription || {};
  if (p.distanceMeters) return `${p.distanceMeters} 米，建议 ${item.durationMinutes} 分钟完成`;
  if (p.durationMinutes) return `${item.durationMinutes || p.durationMinutes} 分钟，目标心率 ${p.targetHeartRateBpm || "按体感"} bpm`;
  if (p.durationSeconds) return `${p.sets || 3} 组 × ${p.durationSeconds} 秒，休息 ${p.restSeconds || 60} 秒`;
  if (p.reps) return `${p.sets || 3} 组 × ${p.reps} 次，休息 ${p.restSeconds || 60} 秒`;
  return `${item.durationMinutes} 分钟`;
}

function formatDefaultPrescription(p = {}) {
  if (p.distanceMeters) return `默认 ${p.distanceMeters} 米`;
  if (p.durationMinutes) return `默认 ${p.durationMinutes} 分钟`;
  if (p.durationSeconds) return `默认 ${p.sets || 3} 组 × ${p.durationSeconds} 秒`;
  if (p.reps) return `默认 ${p.sets || 3} 组 × ${p.reps} 次`;
  return "默认按时长记录";
}

function getPreferenceLabel(value) {
  return {
    mixed: "力量 + 有氧",
    home: "居家徒手",
    gym: "健身房器械",
    run: "跑步/快走",
    swim: "游泳"
  }[value] || "力量 + 有氧";
}

function getCurrentWeekDates() {
  const start = state.plan?.weekStart || getWeekStart(state.selectedDate);
  return DAY_KEYS.map((_, index) => addDays(start, index));
}

function getCalendarDates() {
  const today = todayIso();
  const weekStart = getWeekStart(today);
  const start = addDays(weekStart, -21);
  const end = addDays(weekStart, 13);
  const dates = [];
  for (let date = start; date <= end; date = addDays(date, 1)) dates.push(date);
  if (!dates.includes(state.selectedDate)) dates.push(state.selectedDate);
  return dates.sort();
}

function getWeekStart(isoDate) {
  const date = parseIsoDate(isoDate);
  const day = date.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  date.setDate(date.getDate() + diff);
  return toIsoDate(date);
}

function addDays(isoDate, amount) {
  const date = parseIsoDate(isoDate);
  date.setDate(date.getDate() + amount);
  return toIsoDate(date);
}

function getDayKey(isoDate) {
  const day = parseIsoDate(isoDate).getDay();
  return ["sun", "mon", "tue", "wed", "thu", "fri", "sat"][day];
}

function formatShortDate(isoDate) {
  return isoDate.slice(5).replace("-", "/");
}

function parseIsoDate(isoDate) {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function todayIso() {
  return toIsoDate(new Date());
}

function toIsoDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function pct(value) {
  return `${Math.round(value * 100)}%`;
}

function toNumber(value, fallback) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}
