function appendNumericFontText(element, text) {
  text.split(/(\d+)/).forEach((part) => {
    if (/^\d+$/.test(part)) {
      const span = document.createElement("span");
      span.className = "numeric";
      span.textContent = part;
      element.appendChild(span);
    } else if (part) {
      element.appendChild(document.createTextNode(part));
    }
  });
}

function applyNumericFont(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  while (walker.nextNode()) {
    if (
      /\d/.test(walker.currentNode.textContent) &&
      !walker.currentNode.parentElement.closest(".task-copy strong")
    ) {
      textNodes.push(walker.currentNode);
    }
  }

  textNodes.forEach((textNode) => {
    const replacement = document.createDocumentFragment();
    appendNumericFontText(replacement, textNode.textContent);
    textNode.replaceWith(replacement);
  });
}

function setNumericText(element, text) {
  element.textContent = "";
  appendNumericFontText(element, text);
}

applyNumericFont(document.body);

const cards = [...document.querySelectorAll(".task-card")];
const TASKS_STORAGE_KEY = "todays-home.tasks.v1";
const DAILY_RECORDS_STORAGE_KEY = "todays-home.records.v1";
const LAST_TASK_RESET_DATE_KEY = "todays-home.last-task-reset-date.v1";
const TASK_RESET_TIME_KEY = "todays-home.task-reset-time.v1";
const TASK_RESET_CONFIGURATION_KEY = "todays-home.task-reset-configuration.v1";
const RECORDS_RESET_DATE_KEY = "todays-home.records-reset-date.v1";
const RECORDS_RESET_KEY = "todays-home.records-reset.v1";
const DEFEATED_DEVILS_KEY = "todays-home.defeated-devils.v1";
let taskResetTime = localStorage.getItem(TASK_RESET_TIME_KEY) || "00:00";
if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(taskResetTime)) {
  throw new Error("Saved task reset time is invalid.");
}
resetRecordDataOnce();
let dailyRecords = loadDailyRecords();
const taskGroups = document.querySelectorAll(".task-group");
const dailyGroup = taskGroups[0];
const todayGroup = taskGroups[1];
const taskCount = document.querySelector("#task-count");
const dailyCount = document.querySelector("#daily-count");
const todayCount = document.querySelector("#today-count");
const taskProgress = document.querySelector("#task-progress");
const taskTitleLabel = document.querySelector(".task-title-label");
const taskTitleButton = document.querySelector(".task-title-button");
const taskDateNavigationButtons = [...document.querySelectorAll(".task-date-nav")];
const taskResetTimeLabel = document.querySelector(".task-reset-time");
const hp = document.querySelector("#hp");
const hpFill = document.querySelector("#hp-fill");
const devilImage = document.querySelector(".devil");
const devilArm = document.querySelector(".devil-arm");
const devilSpeech = document.querySelector(".speech");
const battle = document.querySelector(".battle");
const taskPanel = document.querySelector(".task-panel");
const appShell = document.querySelector(".app-shell");
const bottomNav = document.querySelector(".bottom-nav");
const recordScreen = document.querySelector(".record-screen");
const prisonScreen = document.querySelector(".prison-screen");
const prisonGrid = document.querySelector(".prison-grid");
const bottomNavButtons = [...bottomNav.querySelectorAll("button")];
bottomNavButtons.forEach((button, index) => {
  button.addEventListener("click", () => {
    bottomNavButtons.forEach((navButton, navIndex) => {
      const isActive = navIndex === index;
      navButton.classList.toggle("active", isActive);
      if (isActive) {
        navButton.setAttribute("aria-current", "page");
      } else {
        navButton.removeAttribute("aria-current");
      }
    });
    if (index === 0) {
      renderRecordToday();
      recordScreen.hidden = false;
      prisonScreen.hidden = true;
      battle.hidden = true;
      taskPanel.hidden = true;
      registrationScreen.hidden = true;
      appShell.classList.remove("registration-active");
    } else if (index === 1) {
      recordScreen.hidden = true;
      prisonScreen.hidden = true;
      battle.hidden = false;
      taskPanel.hidden = false;
      registrationScreen.hidden = true;
      appShell.classList.remove("registration-active");
    } else if (index === 2) {
      recordScreen.hidden = true;
      prisonScreen.hidden = false;
      battle.hidden = true;
      taskPanel.hidden = true;
      registrationScreen.hidden = true;
      appShell.classList.remove("registration-active");
    }
  });
});
const registrationScreen = document.querySelector(".registration-screen");
const registrationForm = registrationScreen.querySelector(".registration-form");
const registrationTaskInput = registrationScreen.querySelector(".registration-task-input");
const registrationDateControl = registrationScreen.querySelector(".registration-date-control");
const registrationDateValue = registrationScreen.querySelector(".registration-date-value");
const registrationDateLabel = registrationScreen.querySelector(".registration-date-label");
const homeDateLabel = document.querySelector(".home-date-label");
const recordDateLabel = document.querySelector(".record-date");
const prisonDateLabel = document.querySelector(".prison-date-label");
const recordCalendarMonth = document.querySelector(".record-calendar-month");
const recordDays = document.querySelector(".record-days");
const recordSelectedDateLabel = document.querySelector("#record-selected-date");
const recordSelectedDaySummary = document.querySelector(".record-selected-day-summary");
const recordTaskList = document.querySelector(".record-task-list");
const recordVictory = document.querySelector(".record-victory");
const recordPreviousEnemy = document.querySelector(".record-previous-enemy");
const recordCompletedCount = document.querySelector("#record-completed-count");
const recordStreakCount = document.querySelector("#record-streak-count");
const recordDefeatedCount = document.querySelector("#record-defeated-count");
const recordWeekNavigationButtons = [...document.querySelectorAll(".record-week-nav")];
let recordVisibleDate = new Date();
const registrationTimeToggle = registrationScreen.querySelector(".registration-time-toggle");
const registrationTimeLabel = registrationTimeToggle.querySelector("span");
const registrationTimeFields = registrationScreen.querySelector(".registration-time-fields");
const registrationTimeInputs = [...registrationTimeFields.querySelectorAll('input[type="time"]')];
const registrationRepeatToggle = registrationScreen.querySelector(".registration-repeat-toggle");
const registrationRepeatLabel = registrationRepeatToggle.querySelector("span");
const registrationRepeatFrequency = registrationScreen.querySelector(".registration-repeat-frequency");
const registrationNotificationButton = registrationScreen.querySelector(".registration-notification");
const registrationNotificationLabel = registrationNotificationButton.querySelector("span");
const registrationDifficultyButtons = [...registrationScreen.querySelectorAll("[data-energy]")];
const registrationDifficultyError = registrationScreen.querySelector(".registration-difficulty-error");
const taskOptions = document.querySelector("#task-options");
const closeTaskOptions = taskOptions.querySelector(".task-options-close");
const taskOptionsView = taskOptions.querySelector(".task-options-view");
const taskSettingsView = taskOptions.querySelector(".task-settings-view");
const taskResetTimeWheelColumns = [...taskSettingsView.querySelectorAll(".registration-time-wheel-column")];
const taskEditView = taskOptions.querySelector(".task-edit-view");
const taskEditName = taskOptions.querySelector(".task-edit-name");
const taskEditSchedule = taskOptions.querySelector(".task-edit-schedule");
const taskRepeatView = taskOptions.querySelector(".task-repeat-view");
const taskRepeatFrequencyButtons = [...taskRepeatView.querySelectorAll("[data-frequency]")];
const taskRepeatWeekdays = taskRepeatView.querySelector(".task-repeat-weekdays");
const taskRepeatWeekdayButtons = [...taskRepeatWeekdays.querySelectorAll("[data-weekday]")];
const taskRepeatMonthCalendar = taskRepeatView.querySelector(".task-repeat-month-calendar");
const taskRepeatMonthLabel = taskRepeatMonthCalendar.querySelector(".task-repeat-month-label");
const taskRepeatMonthGrid = taskRepeatMonthCalendar.querySelector(".task-repeat-month-grid");
const taskRepeatMonthPrevious = taskRepeatMonthCalendar.querySelector(".task-repeat-month-previous");
const taskRepeatMonthNext = taskRepeatMonthCalendar.querySelector(".task-repeat-month-next");
const taskRepeatApply = taskRepeatView.querySelector(".task-repeat-apply");
const taskRepeatIntervalOpen = taskRepeatView.querySelector(".task-repeat-interval-open");
const taskRepeatEnd = taskRepeatView.querySelector(".task-repeat-end");
const taskRepeatEndDate = taskRepeatView.querySelector(".task-repeat-end-date");
const taskRepeatIntervalView = taskOptions.querySelector(".task-repeat-interval-view");
const taskRepeatIntervalNumber = taskRepeatIntervalView.querySelector(".task-repeat-step-value strong");
const taskRepeatIntervalUnit = taskRepeatIntervalView.querySelector(".task-repeat-step-value span");
const taskRepeatIntervalDecrease = taskRepeatIntervalView.querySelector(".task-repeat-decrease");
const taskRepeatIntervalIncrease = taskRepeatIntervalView.querySelector(".task-repeat-increase");
const taskRepeatStartSummary = taskRepeatView.querySelector(".task-repeat-start-summary");
const taskRepeatOption = taskOptions.querySelector(".task-option-repeat");
const taskNotificationOption = taskOptions.querySelector(".task-option-notification");
const taskTimeOption = taskOptions.querySelector(".task-option-time");
const taskNotificationView = taskOptions.querySelector(".task-notification-view");
const taskNotificationButtons = [...taskNotificationView.querySelectorAll("[data-notification-offset]")];
const taskNotificationLabels = {
  start: "タスクの開始時刻",
  "5m": "5分前",
  "10m": "10分前",
  "30m": "30分前",
  "1h": "1時間前",
  "1d": "1日前",
  "2d": "2日前",
  "1w": "1週間前",
};
const taskPostponeOption = taskOptions.querySelector(".task-option-postpone");
const taskCalendarView = taskOptions.querySelector(".task-calendar-view");
const taskCalendarSelectedDate = taskCalendarView.querySelector(".task-calendar-selected-date");
const taskCalendarMonthLabel = taskCalendarView.querySelector(".task-calendar-month-label");
const taskCalendarGrid = taskCalendarView.querySelector(".task-calendar-grid");
const registrationTimeView = taskOptions.querySelector(".registration-time-view");
const registrationTimeWheelColumns = [...registrationTimeView.querySelectorAll(".registration-time-wheel-column")];
const registrationTimeWheelScrollTimers = new WeakMap();
const taskOptionsDialog = taskOptions.querySelector(".task-options-dialog");
let taskOptionsTrigger = null;
let taskOptionsCard = null;
let registrationCalendarOpen = false;
let taskDateCalendarOpen = false;
let registrationRepeatOpen = false;
let registrationNotificationOpen = false;
let registrationSelectedDate = "";
let repeatIntervalValue = 1;
let repeatIntervalDraft = 1;
let repeatStartDate = "";
let repeatFrequencyTouched = false;
let registrationRepeatInterval = 1;
let registrationRepeatDays = [];
let registrationRepeatMonthDay = "";
let repeatDaysDraft = [];
let repeatMonthDayDraft = "";
let repeatMonthlyVisibleMonth = new Date();
let registrationRepeatEndDate = "";
let registrationNotificationEnabled = false;
let registrationNotificationOffset = "start";
let notificationOffsetDraft = "start";
let calendarSelectedDate = "";
let calendarVisibleMonth = parseDateKey(getTodayDateValue());
let taskViewDate = getTodayDateValue();
let taskResetTimer = null;
let defeatedDevils = loadDefeatedDevils();

const alternateDevilImages = [
  "img/devil2.png",
  "img/devil3.png",
  "img/devil4.png",
  "img/devil5.png",
];

const devilSpeeches = [
  "最初は張り切ってやるものさ\nいつまでもつかな…ククク…",
  "そろそろ携帯をいじりたくなってきたんじゃないか？…フフフ…",
  "どうせサボるんだろ？",
];

const prisonDevilSpeeches = [
  "その内脱走\nしてやる…",
  "いつまでも閉じ込めておけると思うなよ",
  "逃げ出す機会は必ず来るさ…ククク…。",
];

devilSpeech.textContent =
  devilSpeeches[Math.floor(Math.random() * devilSpeeches.length)];

function updateDevilImage(defeatedCount) {
  const previousDefeatedCount = defeatedDevils.length;
  for (let index = defeatedDevils.length; index < defeatedCount; index += 1) {
    defeatedDevils.push(
      index === 0
        ? "img/devil.png"
        : alternateDevilImages[(index - 1) % alternateDevilImages.length],
    );
  }
  if (defeatedDevils.length > previousDefeatedCount) {
    localStorage.setItem(DEFEATED_DEVILS_KEY, JSON.stringify(defeatedDevils));
  }

  const currentImage = defeatedCount === 0
    ? "img/devil-body.png"
    : alternateDevilImages[(defeatedCount - 1) % alternateDevilImages.length];
  devilImage.src = currentImage;
  devilImage.alt = defeatedCount === 0 ? "ダラダラ悪魔" : "別の悪魔";
  devilArm.hidden = defeatedCount > 0;
}

function updateProgress() {
  const selectedCards = cards.filter((card) => isTaskScheduledForDate(card, taskViewDate));
  const todayKey = getTodayDateValue();
  const isSelectedToday = taskViewDate === todayKey;
  const selectedRecords = dailyRecords[taskViewDate] || [];
  const isFutureDate = taskViewDate > todayKey;
  const getCompleted = (card) => {
    if (isSelectedToday) return card.classList.contains("done");
    if (isFutureDate) return false;
    const name = card.querySelector(".task-copy strong").textContent;
    return selectedRecords.some(
      (record) => record.name === name
        && record.energy === card.dataset.energy
        && record.completed,
    );
  };
  const completed = selectedCards.filter(getCompleted).length;
  const dailyCards = selectedCards.filter((card) => dailyGroup.contains(card));
  const todayCards = selectedCards.filter((card) => todayGroup.contains(card));
  const dailyCompleted = dailyCards.filter(getCompleted).length;
  const todayCompleted = todayCards.filter(getCompleted).length;

  cards.forEach((card) => {
    const isSelected = selectedCards.includes(card);
    const isCompleted = isSelected && getCompleted(card);
    card.hidden = !isSelected;
    card.querySelector(".task-toggle").disabled = isSelected && !isSelectedToday;
    card.querySelector(".task-toggle").setAttribute("aria-pressed", String(isCompleted));
  });
  dailyGroup.hidden = dailyCards.length === 0;
  todayGroup.hidden = todayCards.length === 0;

  const selectedDate = parseDateKey(taskViewDate);
  const previousDate = parseDateKey(todayKey);
  previousDate.setDate(previousDate.getDate() - 1);
  taskTitleLabel.textContent = isSelectedToday
    ? "今日のタスク"
    : taskViewDate === getDateKey(previousDate)
      ? "昨日のタスク"
      : `${selectedDate.getMonth() + 1}月${selectedDate.getDate()}日のタスク`;
  setNumericText(taskCount, `${completed} / ${selectedCards.length}`);
  setNumericText(dailyCount, `${dailyCompleted} / ${dailyCards.length}`);
  setNumericText(todayCount, `${todayCompleted} / ${todayCards.length}`);
  taskProgress.style.width = `${selectedCards.length ? completed / selectedCards.length * 100 : 0}%`;
  taskResetTimeLabel.textContent = taskResetTime;

  const todaysCards = cards.filter(isTaskScheduledForToday);
  const previousDamage = Object.entries(dailyRecords).reduce((total, [dateKey, records]) => {
    if (dateKey >= todayKey) return total;

    return total + records
      .filter((record) => record.completed)
      .reduce((dailyDamage, record) => dailyDamage + Number(record.energy), 0);
  }, 0);
  const todayDamage = todaysCards
    .filter((card) => card.classList.contains("done"))
    .reduce((sum, card) => sum + Number(card.dataset.energy), 0);
  const damage = previousDamage + todayDamage;
  const defeatedCount = Math.floor(damage / 100);
  const currentHp = 100 - (damage % 100);
  setNumericText(hp, String(currentHp));
  hpFill.style.width = `${currentHp}%`;
  updateDevilImage(defeatedCount);
}

function isTaskScheduledForToday(card) {
  return isTaskScheduledForDate(card, getTodayDateValue());
}

function resetTasksForNewDay() {
  const today = getTodayDateValue();
  const lastResetDate = localStorage.getItem(LAST_TASK_RESET_DATE_KEY)
    || Object.keys(dailyRecords).sort().pop();
  if (!lastResetDate) {
    localStorage.setItem(LAST_TASK_RESET_DATE_KEY, today);
    return;
  }
  if (lastResetDate === today) {
    localStorage.setItem(LAST_TASK_RESET_DATE_KEY, today);
    return;
  }
  if (today < lastResetDate) {
    localStorage.setItem(LAST_TASK_RESET_DATE_KEY, today);
    return;
  }

  localStorage.setItem(LAST_TASK_RESET_DATE_KEY, today);
  taskViewDate = today;
  cards.forEach((card) => {
    card.classList.remove("done");
    card.querySelector(".task-toggle").setAttribute("aria-pressed", "false");
  });
  updateProgress();
  updateCurrentDateLabels();
  persistTasks();
}

function initializeTaskResetSchedule() {
  if (localStorage.getItem(TASK_RESET_CONFIGURATION_KEY) !== null) return;

  const [hour, minute] = taskResetTime.split(":").map(Number);
  const now = new Date();
  const resetHasPassed = now.getHours() > hour
    || (now.getHours() === hour && now.getMinutes() >= minute);
  const today = getTodayDateValue();
  const lastResetDate = localStorage.getItem(LAST_TASK_RESET_DATE_KEY)
    || Object.keys(dailyRecords).sort().pop();

  if (taskResetTime !== "00:00") {
    if (resetHasPassed && (!lastResetDate || lastResetDate >= today)) {
      const previousDate = parseDateKey(today);
      previousDate.setDate(previousDate.getDate() - 1);
      localStorage.setItem(LAST_TASK_RESET_DATE_KEY, getDateKey(previousDate));
    } else if (!resetHasPassed && lastResetDate && today < lastResetDate) {
      localStorage.setItem(LAST_TASK_RESET_DATE_KEY, today);
    }
  }
  localStorage.setItem(TASK_RESET_CONFIGURATION_KEY, taskResetTime);
}

function scheduleNextTaskReset() {
  window.clearTimeout(taskResetTimer);
  const [hour, minute] = taskResetTime.split(":").map(Number);
  const now = new Date();
  const nextReset = new Date(now);
  nextReset.setHours(hour, minute, 0, 0);
  if (nextReset <= now) nextReset.setDate(nextReset.getDate() + 1);

  taskResetTimer = window.setTimeout(() => {
    taskResetTimer = null;
    resetTasksForNewDay();
    scheduleNextTaskReset();
  }, nextReset.getTime() - now.getTime());
}

function isTaskScheduledForDate(card, dateKey) {
  const frequency = card.dataset.repeatFrequency;
  if (!frequency || frequency === "none") {
    if (dailyGroup.contains(card) && !card.dataset.scheduledDate && !card.dataset.postponedDate) {
      return true;
    }
    return (card.dataset.postponedDate || card.dataset.scheduledDate || getTodayDateValue()) === dateKey;
  }

  const startDateKey = card.dataset.repeatStartDate
    || card.dataset.scheduledDate
    || getTodayDateValue();
  if (dateKey < startDateKey || (card.dataset.repeatEndDate && dateKey > card.dataset.repeatEndDate)) {
    return false;
  }

  const startDate = parseDateKey(startDateKey);
  const date = parseDateKey(dateKey);
  const dayMilliseconds = 24 * 60 * 60 * 1000;
  const startUtc = Date.UTC(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
  const dateUtc = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const daysSinceStart = Math.floor((dateUtc - startUtc) / dayMilliseconds);
  const interval = Math.max(1, Number(card.dataset.repeatInterval) || 1);

  if (frequency === "daily") {
    return daysSinceStart % interval === 0;
  }
  if (frequency === "weekly") {
    const weekdays = (card.dataset.repeatDays || "").split(",").filter(Boolean);
    const weekday = String(date.getDay());
    const weeksSinceStart = Math.floor((daysSinceStart + (startDate.getDay() + 6) % 7) / 7);
    return weekdays.includes(weekday) && weeksSinceStart % interval === 0;
  }
  if (frequency === "monthly") {
    const monthsSinceStart = (date.getFullYear() - startDate.getFullYear()) * 12
      + date.getMonth() - startDate.getMonth();
    return monthsSinceStart % interval === 0
      && String(date.getDate()) === (card.dataset.repeatMonthDay || String(startDate.getDate()));
  }
  return false;
}

function persistTasks() {
  const savedTasks = cards.map((card) => ({
    name: card.querySelector(".task-copy strong").textContent,
    energy: card.dataset.energy,
    schedule: card.querySelector(".task-schedule").textContent,
    group: dailyGroup.contains(card) ? "daily" : "today",
    scheduledDate: card.dataset.scheduledDate || "",
    completed: card.classList.contains("done"),
    repeatFrequency: card.dataset.repeatFrequency || "",
    repeatInterval: card.dataset.repeatInterval || "",
    repeatDays: card.dataset.repeatDays || "",
    repeatMonthDay: card.dataset.repeatMonthDay || "",
    repeatStartDate: card.dataset.repeatStartDate || "",
    repeatEndDate: card.dataset.repeatEndDate || "",
    notificationOffset: card.dataset.notificationOffset || "",
    postponedDate: card.dataset.postponedDate || "",
  }));
  localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(savedTasks));
  persistTodayRecord();
}

function loadDailyRecords() {
  const storedRecords = localStorage.getItem(DAILY_RECORDS_STORAGE_KEY);
  if (storedRecords === null) return {};

  const records = JSON.parse(storedRecords);
  if (!records || typeof records !== "object" || Array.isArray(records)) {
    throw new Error("Saved daily records must be an object.");
  }

  Object.entries(records).forEach(([dateKey, tasks]) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey) || !Array.isArray(tasks)) {
      throw new Error("Saved daily records contain an invalid date or task list.");
    }
    tasks.forEach((task) => {
      if (
        !task
        || typeof task.name !== "string"
        || typeof task.energy !== "string"
        || typeof task.completed !== "boolean"
      ) {
        throw new Error("Saved daily records contain an invalid task.");
      }
    });
  });

  return records;
}

function loadDefeatedDevils() {
  const storedDevils = localStorage.getItem(DEFEATED_DEVILS_KEY);
  if (storedDevils === null) return [];

  const devils = JSON.parse(storedDevils);
  if (
    !Array.isArray(devils)
    || devils.some((devil) => typeof devil !== "string")
  ) {
    throw new Error("Saved defeated devils must be an array of image paths.");
  }

  return devils;
}

function resetRecordDataOnce() {
  if (localStorage.getItem(RECORDS_RESET_KEY) === "true") return;

  const storedTasks = localStorage.getItem(TASKS_STORAGE_KEY);
  if (storedTasks !== null) {
    const tasks = JSON.parse(storedTasks);
    if (!Array.isArray(tasks)) {
      throw new Error("Saved task data must be an array.");
    }

    tasks.forEach((task) => {
      if (task && task.completed === true) task.completed = false;
    });
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
  }

  localStorage.removeItem(DAILY_RECORDS_STORAGE_KEY);
  localStorage.removeItem(DEFEATED_DEVILS_KEY);
  localStorage.removeItem("todays-home.excluded-records.v1");
  localStorage.removeItem("todays-home.screenshot-record-cleanup.v1");
  localStorage.setItem(RECORDS_RESET_DATE_KEY, getTodayDateValue());
  localStorage.setItem(RECORDS_RESET_KEY, "true");
}

function persistTodayRecord() {
  const todayKey = getTodayDateValue();
  persistMissedTaskRecords(todayKey);
  dailyRecords[todayKey] = cards.filter(isTaskScheduledForToday).map((card) => ({
    name: card.querySelector(".task-copy strong").textContent,
    energy: card.dataset.energy,
    completed: card.classList.contains("done"),
  }));
  localStorage.setItem(DAILY_RECORDS_STORAGE_KEY, JSON.stringify(dailyRecords));
  renderRecordSummary();
  renderRecordCalendar(recordVisibleDate);
  renderPrison();
}

function persistMissedTaskRecords(todayKey) {
  const yesterday = parseDateKey(todayKey);
  yesterday.setDate(yesterday.getDate() - 1);
  const recordsResetDate = localStorage.getItem(RECORDS_RESET_DATE_KEY);
  let hasNewRecords = false;

  cards.forEach((card) => {
    const frequency = card.dataset.repeatFrequency;
    const isLegacyDaily = dailyGroup.contains(card)
      && (!frequency || frequency === "none")
      && !card.dataset.scheduledDate
      && !card.dataset.postponedDate;
    const isRecurring = (frequency && frequency !== "none") || isLegacyDaily;
    const startDateKey = isRecurring
      ? card.dataset.repeatStartDate
        || card.dataset.scheduledDate
        || (isLegacyDaily ? getDateKey(yesterday) : "")
      : card.dataset.postponedDate || card.dataset.scheduledDate;
    if (!startDateKey || startDateKey >= todayKey) return;

    const completed = card.classList.contains("done");
    if (isRecurring && completed) return;

    const addRecord = (dateKey) => {
      if (recordsResetDate && dateKey < recordsResetDate) return;
      if (!isTaskScheduledForDate(card, dateKey)) return;

      const name = card.querySelector(".task-copy strong").textContent;
      const energy = card.dataset.energy;
      const records = dailyRecords[dateKey] || [];
      if (records.some((record) => record.name === name && record.energy === energy)) return;

      records.push({ name, energy, completed });
      dailyRecords[dateKey] = records;
      hasNewRecords = true;
    };

    if (isRecurring) {
      const date = parseDateKey(startDateKey);
      while (getDateKey(date) < todayKey) {
        addRecord(getDateKey(date));
        date.setDate(date.getDate() + 1);
      }
    } else {
      addRecord(startDateKey);
    }
  });

  if (hasNewRecords) {
    localStorage.setItem(DAILY_RECORDS_STORAGE_KEY, JSON.stringify(dailyRecords));
  }
}

function bindTaskToggle(card) {
  const toggle = card.querySelector(".task-toggle");
  toggle.addEventListener("click", () => {
    card.classList.toggle("done");
    toggle.setAttribute("aria-pressed", String(card.classList.contains("done")));
    updateProgress();
    persistTasks();
  });
}

function bindTaskMenu(card) {
  const menu = card.querySelector(".menu");
  menu.addEventListener("click", () => {
    taskOptionsTrigger = menu;
    taskOptionsCard = card;
    taskOptionsView.hidden = false;
    taskSettingsView.hidden = true;
    taskEditView.hidden = true;
    taskRepeatView.hidden = true;
    taskRepeatIntervalView.hidden = true;
    taskNotificationView.hidden = true;
    taskCalendarView.hidden = true;
    registrationTimeView.hidden = true;
    registrationRepeatOpen = false;
    registrationRepeatToggle.setAttribute("aria-expanded", "false");
    registrationNotificationOpen = false;
    registrationNotificationButton.setAttribute("aria-expanded", "false");
    taskOptionsDialog.setAttribute("aria-labelledby", "task-options-title");
    taskRepeatOption.hidden = !dailyGroup.contains(card) && !todayGroup.contains(card);
    taskOptions.hidden = false;
    closeTaskOptions.focus();
  });
}

function hideTaskOptions() {
  taskOptions.hidden = true;
  taskOptionsCard = null;
  taskSettingsView.hidden = true;
  registrationCalendarOpen = false;
  taskDateCalendarOpen = false;
  registrationRepeatOpen = false;
  registrationNotificationOpen = false;
  registrationDateControl.setAttribute("aria-expanded", "false");
  registrationTimeToggle.setAttribute("aria-expanded", "false");
  registrationRepeatToggle.setAttribute("aria-expanded", "false");
  registrationNotificationButton.setAttribute("aria-expanded", "false");
  taskOptionsDialog.classList.remove("registration-time-dialog");
  taskOptions.classList.remove("task-reset-time-overlay");
  if (taskOptionsTrigger && taskOptionsTrigger.isConnected) {
    taskOptionsTrigger.focus();
  }
  taskOptionsTrigger = null;
}

function showTaskEditor() {
  if (!taskOptionsCard) return;
  taskEditName.value = taskOptionsCard.querySelector(".task-copy strong").textContent;
  taskEditSchedule.value = taskOptionsCard.querySelector(".task-schedule").textContent;
  taskOptionsView.hidden = true;
  taskEditView.hidden = false;
  taskOptionsDialog.setAttribute("aria-labelledby", "task-edit-title");
  taskEditName.focus();
}

function showTaskNotificationSettings() {
  if (!taskOptionsCard) return;

  registrationNotificationOpen = false;
  notificationOffsetDraft = taskOptionsCard.dataset.notificationOffset || "start";
  taskNotificationButtons.forEach((button) => {
    button.setAttribute(
      "aria-pressed",
      String(button.dataset.notificationOffset === notificationOffsetDraft),
    );
  });
  taskOptionsView.hidden = true;
  taskNotificationView.hidden = false;
  taskOptionsDialog.setAttribute("aria-labelledby", "task-notification-title");
  taskNotificationButtons[0].focus();
}

function showRegistrationNotificationSettings() {
  registrationNotificationOpen = true;
  taskOptionsCard = null;
  taskOptionsTrigger = registrationNotificationButton;
  notificationOffsetDraft = registrationNotificationEnabled
    ? registrationNotificationOffset
    : "start";
  taskNotificationButtons.forEach((button) => {
    button.setAttribute(
      "aria-pressed",
      String(button.dataset.notificationOffset === notificationOffsetDraft),
    );
  });
  taskOptionsView.hidden = true;
  taskEditView.hidden = true;
  taskRepeatView.hidden = true;
  taskRepeatIntervalView.hidden = true;
  taskNotificationView.hidden = false;
  taskCalendarView.hidden = true;
  registrationTimeView.hidden = true;
  registrationNotificationButton.setAttribute("aria-expanded", "true");
  taskOptionsDialog.setAttribute("aria-labelledby", "task-notification-title");
  taskOptions.hidden = false;
  taskNotificationButtons.find(
    (button) => button.dataset.notificationOffset === notificationOffsetDraft,
  ).focus();
}

function updateTaskNotificationLabel(card) {
  const label = card.querySelector(".task-notification-label");
  label.textContent = taskNotificationLabels[card.dataset.notificationOffset] || "";
  label.hidden = !label.textContent;
  card.querySelector(".task-notification-icon").toggleAttribute("hidden", !label.textContent);
}

function getDateKey(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function parseDateKey(dateKey) {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function renderCalendar() {
  const year = calendarVisibleMonth.getFullYear();
  const month = calendarVisibleMonth.getMonth();
  const selectedDate = parseDateKey(calendarSelectedDate);
  const todayKey = getTodayDateValue();
  const firstDayOffset = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  taskCalendarSelectedDate.textContent = `${selectedDate.getFullYear()}年 ${selectedDate.getMonth() + 1}月 ${selectedDate.getDate()}日`;
  taskCalendarMonthLabel.textContent = `${year}年 ${month + 1}月`;
  taskCalendarGrid.replaceChildren();

  for (let index = 0; index < firstDayOffset; index += 1) {
    const emptyCell = document.createElement("span");
    emptyCell.setAttribute("aria-hidden", "true");
    taskCalendarGrid.appendChild(emptyCell);
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = new Date(year, month, day);
    const dateKey = getDateKey(date);
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = String(day);
    button.setAttribute("aria-label", `${year}年${month + 1}月${day}日`);
    button.setAttribute("aria-pressed", String(dateKey === calendarSelectedDate));
    button.classList.toggle("today", dateKey === todayKey);
    button.addEventListener("click", () => {
      calendarSelectedDate = dateKey;
      renderCalendar();
    });
    taskCalendarGrid.appendChild(button);
  }
}

function showTaskCalendar() {
  if (!taskOptionsCard) return;

  calendarSelectedDate = taskOptionsCard.dataset.postponedDate || getTodayDateValue();
  const selectedDate = parseDateKey(calendarSelectedDate);
  calendarVisibleMonth = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
  renderCalendar();
  taskOptionsView.hidden = true;
  registrationTimeView.hidden = true;
  taskCalendarView.hidden = false;
  taskOptionsDialog.setAttribute("aria-labelledby", "task-calendar-title");
  taskCalendarView.querySelector("#task-calendar-title").focus();
}

function showTaskDateCalendar() {
  taskDateCalendarOpen = true;
  registrationCalendarOpen = false;
  taskOptionsCard = null;
  taskOptionsTrigger = taskTitleButton;
  calendarSelectedDate = taskViewDate;
  const selectedDate = parseDateKey(calendarSelectedDate);
  calendarVisibleMonth = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
  renderCalendar();
  taskOptionsView.hidden = true;
  taskEditView.hidden = true;
  taskRepeatView.hidden = true;
  taskRepeatIntervalView.hidden = true;
  taskNotificationView.hidden = true;
  registrationTimeView.hidden = true;
  taskCalendarView.hidden = false;
  taskOptionsDialog.setAttribute("aria-labelledby", "task-calendar-title");
  taskOptions.hidden = false;
  taskCalendarView.querySelector("#task-calendar-title").focus();
}

function getRepeatFrequency() {
  const selected = taskRepeatFrequencyButtons.find((button) => button.getAttribute("aria-pressed") === "true");
  return selected ? selected.dataset.frequency : "none";
}

function getRepeatIntervalLabel(frequency, interval) {
  if (frequency === "none") return "なし";
  if (interval === 1) {
    return { daily: "毎日", weekly: "毎週", monthly: "毎月" }[frequency];
  }
  const unit = { daily: "日", weekly: "週間", monthly: "か月" }[frequency];
  return `${interval}${unit}ごと`;
}

function getRepeatWeekdayLabel(days) {
  const weekdayNames = { "0": "日", "1": "月", "2": "火", "3": "水", "4": "木", "5": "金", "6": "土" };
  return days
    .slice()
    .sort((left, right) => (Number(left) + 6) % 7 - (Number(right) + 6) % 7)
    .map((day) => weekdayNames[day])
    .join("・");
}

function getRepeatFrequencySummary(frequency, interval, days, monthDay) {
  const intervalLabel = getRepeatIntervalLabel(frequency, interval);
  if (frequency === "weekly" && days.length) {
    return `${intervalLabel}（${getRepeatWeekdayLabel(days)}）`;
  }
  return frequency === "monthly" && monthDay
    ? `${intervalLabel}（${monthDay}日）`
    : intervalLabel;
}

function renderRepeatMonthlyCalendar() {
  const year = repeatMonthlyVisibleMonth.getFullYear();
  const month = repeatMonthlyVisibleMonth.getMonth();
  const firstDayOffset = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  taskRepeatMonthLabel.textContent = `${year}年${month + 1}月`;
  taskRepeatMonthGrid.replaceChildren();
  for (let index = 0; index < firstDayOffset; index += 1) {
    const emptyCell = document.createElement("span");
    emptyCell.setAttribute("aria-hidden", "true");
    taskRepeatMonthGrid.appendChild(emptyCell);
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = String(day);
    button.setAttribute("aria-label", `${year}年${month + 1}月${day}日`);
    button.setAttribute("aria-pressed", String(repeatMonthDayDraft === String(day)));
    button.addEventListener("click", () => {
      repeatMonthDayDraft = String(day);
      updateRepeatRecurrenceControls();
      updateRepeatStartSummary();
    });
    taskRepeatMonthGrid.appendChild(button);
  }
}

function updateRepeatRecurrenceControls() {
  const frequency = getRepeatFrequency();
  const isWeekly = frequency === "weekly";
  taskRepeatWeekdays.hidden = !isWeekly;
  taskRepeatMonthCalendar.hidden = frequency !== "monthly";
  taskRepeatWeekdayButtons.forEach((button) => {
    button.setAttribute(
      "aria-pressed",
      String(repeatDaysDraft.includes(button.dataset.weekday)),
    );
  });
  renderRepeatMonthlyCalendar();
  taskRepeatApply.disabled = (isWeekly && repeatDaysDraft.length === 0)
    || (frequency === "monthly" && !repeatMonthDayDraft);
}

function updateRepeatIntervalLabel() {
  const frequency = getRepeatFrequency();
  taskRepeatIntervalOpen.textContent = getRepeatIntervalLabel(frequency, repeatIntervalValue);
  taskRepeatIntervalOpen.disabled = frequency !== "daily";
}

function updateRepeatIntervalDraft() {
  const frequency = getRepeatFrequency();
  taskRepeatIntervalNumber.textContent = String(repeatIntervalDraft);
  taskRepeatIntervalUnit.textContent = repeatIntervalDraft === 1
    ? getRepeatIntervalLabel(frequency, 1)
    : { daily: "日ごと", weekly: "週間ごと", monthly: "か月ごと" }[frequency];
  taskRepeatIntervalDecrease.disabled = repeatIntervalDraft <= 1;
  taskRepeatIntervalIncrease.disabled = repeatIntervalDraft >= 99;
}

function getTodayDateValue() {
  const now = new Date();
  const [resetHour, resetMinute] = taskResetTime.split(":").map(Number);
  if (
    now.getHours() < resetHour
    || (now.getHours() === resetHour && now.getMinutes() < resetMinute)
  ) {
    now.setDate(now.getDate() - 1);
  }
  return getDateKey(now);
}

function getLegacyScheduledDate(schedule) {
  const dateMatch = schedule.match(/(\d{1,2})月(\d{1,2})日/);
  if (!dateMatch) return getTodayDateValue();

  const year = new Date().getFullYear();
  const date = new Date(year, Number(dateMatch[1]) - 1, Number(dateMatch[2]));
  if (date.getMonth() !== Number(dateMatch[1]) - 1 || date.getDate() !== Number(dateMatch[2])) {
    return getTodayDateValue();
  }
  return getDateKey(date);
}

function updateRepeatStartSummary() {
  if (!repeatStartDate || getRepeatFrequency() === "none") {
    taskRepeatStartSummary.hidden = true;
    return;
  }

  const [, month, day] = repeatStartDate.split("-").map(Number);
  const frequency = getRepeatFrequency();
  if (frequency === "weekly" && repeatDaysDraft.length === 0) {
    taskRepeatStartSummary.textContent = "繰り返す曜日を選択してください";
  } else if (frequency === "monthly" && !repeatMonthDayDraft) {
    taskRepeatStartSummary.textContent = "繰り返す日付を選択してください";
  } else {
    taskRepeatStartSummary.textContent =
      `${month}/${day}から${getRepeatFrequencySummary(frequency, repeatIntervalValue, repeatDaysDraft, repeatMonthDayDraft)}繰り返します`;
  }
  taskRepeatStartSummary.hidden = false;
}

function showRepeatIntervalSettings() {
  if (getRepeatFrequency() !== "daily") return;
  repeatIntervalDraft = repeatIntervalValue;
  updateRepeatIntervalDraft();
  taskRepeatView.hidden = true;
  taskRepeatIntervalView.hidden = false;
  taskOptionsDialog.setAttribute("aria-labelledby", "task-repeat-interval-title");
  taskRepeatIntervalDecrease.focus();
}

function showTaskRepeatSettings() {
  if (!taskOptionsCard) return;

  registrationRepeatOpen = false;
  const frequency = taskOptionsCard.dataset.repeatFrequency || "none";
  repeatFrequencyTouched = frequency !== "none";
  taskRepeatView.classList.toggle("frequency-touched", repeatFrequencyTouched);
  taskRepeatFrequencyButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.frequency === frequency));
  });
  repeatStartDate = taskOptionsCard.dataset.repeatStartDate
    || taskOptionsCard.dataset.postponedDate
    || getTodayDateValue();
  repeatIntervalValue = Math.max(1, Number(taskOptionsCard.dataset.repeatInterval) || 1);
  repeatDaysDraft = (taskOptionsCard.dataset.repeatDays || "").split(",").filter(Boolean);
  repeatMonthDayDraft = taskOptionsCard.dataset.repeatMonthDay || "";
  const repeatStart = parseDateKey(repeatStartDate);
  repeatMonthlyVisibleMonth = new Date(repeatStart.getFullYear(), repeatStart.getMonth(), 1);
  updateRepeatRecurrenceControls();
  updateRepeatIntervalLabel();
  updateRepeatStartSummary();
  taskRepeatEnd.value = taskOptionsCard.dataset.repeatEndDate ? "date" : "none";
  taskRepeatEndDate.value = taskOptionsCard.dataset.repeatEndDate || "";
  taskRepeatEndDate.hidden = taskRepeatEnd.value !== "date";
  taskRepeatEndDate.required = taskRepeatEnd.value === "date";
  taskOptionsView.hidden = true;
  taskRepeatView.hidden = false;
  taskRepeatIntervalView.hidden = true;
  taskOptionsDialog.setAttribute("aria-labelledby", "task-repeat-title");
  taskRepeatFrequencyButtons[0].focus();
}

function showRegistrationRepeatSettings() {
  registrationRepeatOpen = true;
  registrationCalendarOpen = false;
  taskOptionsCard = null;
  taskOptionsTrigger = registrationRepeatToggle;
  repeatFrequencyTouched = registrationRepeatFrequency.value !== "none";
  taskRepeatView.classList.toggle("frequency-touched", repeatFrequencyTouched);

  taskRepeatFrequencyButtons.forEach((button) => {
    button.setAttribute(
      "aria-pressed",
      String(button.dataset.frequency === registrationRepeatFrequency.value),
    );
  });
  repeatStartDate = registrationSelectedDate || getTodayDateValue();
  repeatIntervalValue = registrationRepeatInterval;
  repeatDaysDraft = [...registrationRepeatDays];
  repeatMonthDayDraft = registrationRepeatMonthDay;
  const repeatStart = parseDateKey(repeatStartDate);
  repeatMonthlyVisibleMonth = new Date(repeatStart.getFullYear(), repeatStart.getMonth(), 1);
  updateRepeatRecurrenceControls();
  updateRepeatIntervalLabel();
  updateRepeatStartSummary();
  taskRepeatEnd.value = registrationRepeatEndDate ? "date" : "none";
  taskRepeatEndDate.value = registrationRepeatEndDate;
  taskRepeatEndDate.hidden = taskRepeatEnd.value !== "date";
  taskRepeatEndDate.required = taskRepeatEnd.value === "date";

  taskOptionsView.hidden = true;
  taskEditView.hidden = true;
  taskRepeatView.hidden = false;
  taskRepeatIntervalView.hidden = true;
  taskNotificationView.hidden = true;
  taskCalendarView.hidden = true;
  registrationTimeView.hidden = true;
  registrationRepeatToggle.setAttribute("aria-expanded", "true");
  taskOptionsDialog.setAttribute("aria-labelledby", "task-repeat-title");
  taskOptions.hidden = false;
  taskRepeatFrequencyButtons[0].focus();
}

cards.forEach(bindTaskToggle);
cards.forEach(bindTaskMenu);

taskOptions.querySelector(".task-option-edit").addEventListener("click", showTaskEditor);
taskTimeOption.addEventListener("click", showTaskTimeDialog);
taskRepeatOption.addEventListener("click", showTaskRepeatSettings);
taskNotificationOption.addEventListener("click", showTaskNotificationSettings);
taskPostponeOption.addEventListener("click", showTaskCalendar);
taskTitleButton.addEventListener("click", showTaskDateCalendar);
taskCalendarView.querySelector(".task-calendar-today").addEventListener("click", () => {
  const today = parseDateKey(getTodayDateValue());
  calendarSelectedDate = getDateKey(today);
  calendarVisibleMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  renderCalendar();
});
taskCalendarView.querySelector(".task-calendar-previous").addEventListener("click", () => {
  calendarVisibleMonth = new Date(
    calendarVisibleMonth.getFullYear(),
    calendarVisibleMonth.getMonth() - 1,
    1,
  );
  renderCalendar();
});
taskCalendarView.querySelector(".task-calendar-next").addEventListener("click", () => {
  calendarVisibleMonth = new Date(
    calendarVisibleMonth.getFullYear(),
    calendarVisibleMonth.getMonth() + 1,
    1,
  );
  renderCalendar();
});
taskCalendarView.querySelector(".task-calendar-close").addEventListener("click", hideTaskOptions);
taskCalendarView.querySelector(".task-calendar-apply").addEventListener("click", () => {
  if (registrationCalendarOpen) {
    registrationSelectedDate = calendarSelectedDate;
    updateRegistrationDate();
    hideTaskOptions();
    return;
  }
  if (taskDateCalendarOpen) {
    taskViewDate = calendarSelectedDate;
    updateProgress();
    hideTaskOptions();
    return;
  }
  if (!taskOptionsCard) return;

  const selectedDate = parseDateKey(calendarSelectedDate);
  const dateLabel = calendarSelectedDate === getTodayDateValue()
    ? "今日"
    : `${selectedDate.getMonth() + 1}月${selectedDate.getDate()}日`;
  const schedule = taskOptionsCard.querySelector(".task-schedule").textContent;
  const time = schedule.match(/\b\d{1,2}:\d{2}(?:〜\d{1,2}:\d{2})?/);
  taskOptionsCard.dataset.postponedDate = calendarSelectedDate;
  taskOptionsCard.dataset.scheduledDate = calendarSelectedDate;
  setNumericText(
    taskOptionsCard.querySelector(".task-schedule"),
    time ? `${dateLabel} ${time[0]}` : dateLabel,
  );
  persistTasks();
  hideTaskOptions();
});
taskNotificationButtons.forEach((button) => {
  button.addEventListener("click", () => {
    notificationOffsetDraft = button.dataset.notificationOffset;
    taskNotificationButtons.forEach((notificationButton) => {
      notificationButton.setAttribute(
        "aria-pressed",
        String(notificationButton === button),
      );
    });
  });
});
taskNotificationView.querySelector(".task-notification-close").addEventListener("click", hideTaskOptions);
taskNotificationView.querySelector(".task-notification-apply").addEventListener("click", () => {
  if (registrationNotificationOpen) {
    registrationNotificationOffset = notificationOffsetDraft;
    registrationNotificationEnabled = true;
    registrationNotificationButton.setAttribute("aria-pressed", "true");
    const displayLabel = registrationNotificationOffset === "start"
      ? "開始時刻"
      : taskNotificationLabels[registrationNotificationOffset];
    registrationNotificationLabel.textContent = displayLabel;
    registrationNotificationButton.setAttribute("aria-label", `個別通知: ${displayLabel}`);
    hideTaskOptions();
    return;
  }
  if (!taskOptionsCard) return;
  taskOptionsCard.dataset.notificationOffset = notificationOffsetDraft;
  updateTaskNotificationLabel(taskOptionsCard);
  persistTasks();
  hideTaskOptions();
});
taskRepeatFrequencyButtons.forEach((button) => {
  button.addEventListener("click", () => {
    repeatFrequencyTouched = true;
    taskRepeatView.classList.add("frequency-touched");
    taskRepeatFrequencyButtons.forEach((frequencyButton) => {
      frequencyButton.setAttribute("aria-pressed", String(frequencyButton === button));
    });
    repeatIntervalValue = 1;
    updateRepeatIntervalLabel();
    updateRepeatRecurrenceControls();
    updateRepeatStartSummary();
  });
});
taskRepeatWeekdayButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const weekday = button.dataset.weekday;
    if (repeatDaysDraft.includes(weekday)) {
      repeatDaysDraft = repeatDaysDraft.filter((day) => day !== weekday);
    } else {
      repeatDaysDraft.push(weekday);
    }
    updateRepeatRecurrenceControls();
    updateRepeatStartSummary();
  });
});
taskRepeatMonthPrevious.addEventListener("click", () => {
  repeatMonthlyVisibleMonth = new Date(
    repeatMonthlyVisibleMonth.getFullYear(),
    repeatMonthlyVisibleMonth.getMonth() - 1,
    1,
  );
  renderRepeatMonthlyCalendar();
});
taskRepeatMonthNext.addEventListener("click", () => {
  repeatMonthlyVisibleMonth = new Date(
    repeatMonthlyVisibleMonth.getFullYear(),
    repeatMonthlyVisibleMonth.getMonth() + 1,
    1,
  );
  renderRepeatMonthlyCalendar();
});
taskRepeatIntervalOpen.addEventListener("click", showRepeatIntervalSettings);
taskRepeatIntervalDecrease.addEventListener("click", () => {
  repeatIntervalDraft = Math.max(1, repeatIntervalDraft - 1);
  updateRepeatIntervalDraft();
});
taskRepeatIntervalIncrease.addEventListener("click", () => {
  repeatIntervalDraft = Math.min(99, repeatIntervalDraft + 1);
  updateRepeatIntervalDraft();
});
taskRepeatIntervalView.querySelector(".task-repeat-interval-close").addEventListener("click", () => {
  taskRepeatIntervalView.hidden = true;
  taskRepeatView.hidden = false;
  taskOptionsDialog.setAttribute("aria-labelledby", "task-repeat-title");
  taskRepeatIntervalOpen.focus();
});
taskRepeatIntervalView.querySelector(".task-repeat-interval-apply").addEventListener("click", () => {
  repeatIntervalValue = repeatIntervalDraft;
  updateRepeatIntervalLabel();
  taskRepeatIntervalView.hidden = true;
  taskRepeatView.hidden = false;
  if (getRepeatFrequency() !== "none" && !repeatStartDate) {
    repeatStartDate = getTodayDateValue();
  }
  updateRepeatStartSummary();
  taskOptionsDialog.setAttribute("aria-labelledby", "task-repeat-title");
  taskRepeatIntervalOpen.focus();
});
taskRepeatEnd.addEventListener("change", () => {
  taskRepeatEndDate.hidden = taskRepeatEnd.value !== "date";
  taskRepeatEndDate.required = taskRepeatEnd.value === "date";
});
taskRepeatView.querySelector(".task-repeat-close").addEventListener("click", hideTaskOptions);
taskRepeatView.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!taskRepeatView.reportValidity()) return;

  const frequency = getRepeatFrequency();
  if (frequency === "weekly" && repeatDaysDraft.length === 0) {
    taskRepeatWeekdayButtons[0].focus();
    return;
  }
  if (frequency === "monthly" && !repeatMonthDayDraft) {
    const firstDateButton = taskRepeatMonthGrid.querySelector("button");
    if (firstDateButton) firstDateButton.focus();
    return;
  }
  if (registrationRepeatOpen) {
    registrationRepeatFrequency.value = frequency;
    registrationRepeatInterval = frequency === "none" ? 1 : repeatIntervalValue;
    registrationRepeatDays = frequency === "weekly" ? [...repeatDaysDraft] : [];
    registrationRepeatMonthDay = frequency === "monthly" ? repeatMonthDayDraft : "";
    registrationRepeatEndDate = frequency !== "none" && taskRepeatEnd.value === "date"
      ? taskRepeatEndDate.value
      : "";
    registrationRepeatLabel.textContent = getRepeatFrequencySummary(
      frequency,
      registrationRepeatInterval,
      registrationRepeatDays,
      registrationRepeatMonthDay,
    );
    hideTaskOptions();
    return;
  }
  if (!taskOptionsCard) return;

  const schedule = taskOptionsCard.querySelector(".task-schedule").textContent;
  const time = schedule.match(/\b\d{1,2}:\d{2}(?:〜\d{1,2}:\d{2})?/);
  const frequencyLabel = frequency === "none"
    ? "今日"
    : getRepeatFrequencySummary(
      frequency,
      repeatIntervalValue,
      repeatDaysDraft,
      repeatMonthDayDraft,
    );
  taskOptionsCard.dataset.repeatFrequency = frequency;
  taskOptionsCard.dataset.repeatInterval = String(repeatIntervalValue);
  if (frequency === "weekly") {
    taskOptionsCard.dataset.repeatDays = repeatDaysDraft.join(",");
  } else {
    delete taskOptionsCard.dataset.repeatDays;
  }
  if (frequency === "monthly") {
    taskOptionsCard.dataset.repeatMonthDay = repeatMonthDayDraft;
  } else {
    delete taskOptionsCard.dataset.repeatMonthDay;
  }
  if (frequency === "none") {
    delete taskOptionsCard.dataset.repeatStartDate;
    taskOptionsCard.dataset.scheduledDate = getTodayDateValue();
    repeatStartDate = "";
  } else {
    if (!repeatStartDate) repeatStartDate = getTodayDateValue();
    taskOptionsCard.dataset.repeatStartDate = repeatStartDate;
    taskOptionsCard.dataset.scheduledDate = repeatStartDate;
  }
  if (taskRepeatEnd.value === "date") {
    taskOptionsCard.dataset.repeatEndDate = taskRepeatEndDate.value;
  } else {
    delete taskOptionsCard.dataset.repeatEndDate;
  }
  setNumericText(
    taskOptionsCard.querySelector(".task-schedule"),
    time ? `${frequencyLabel} ${time[0]}` : frequencyLabel,
  );
  const targetGroup = frequency === "daily" && repeatIntervalValue === 1
    ? dailyGroup
    : todayGroup;
  if (!targetGroup.contains(taskOptionsCard)) {
    targetGroup.appendChild(taskOptionsCard);
  }
  updateProgress();
  persistTasks();
  hideTaskOptions();
});
taskOptions.querySelector(".task-option-delete").addEventListener("click", () => {
  if (!taskOptionsCard) return;

  const cardIndex = cards.indexOf(taskOptionsCard);
  if (cardIndex < 0) return;

  const cardToDelete = taskOptionsCard;
  cards.splice(cardIndex, 1);
  cardToDelete.remove();

  const nextCard = cards[Math.min(cardIndex, cards.length - 1)];
  taskOptionsTrigger = nextCard
    ? nextCard.querySelector(".menu")
    : document.querySelector(".add-task");
  updateProgress();
  persistTasks();
  hideTaskOptions();
});
taskOptions.querySelector(".task-edit-cancel").addEventListener("click", () => {
  taskEditView.hidden = true;
  taskOptionsView.hidden = false;
  taskOptionsDialog.setAttribute("aria-labelledby", "task-options-title");
  taskOptionsView.querySelector(".task-option-edit").focus();
});
taskEditView.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!taskOptionsCard) return;

  taskEditName.value = taskEditName.value.trim();
  if (!taskEditView.reportValidity()) return;

  taskOptionsCard.querySelector(".task-copy strong").textContent = taskEditName.value;
  setNumericText(
    taskOptionsCard.querySelector(".task-schedule"),
    taskEditSchedule.value.trim(),
  );
  persistTasks();
  hideTaskOptions();
});
closeTaskOptions.addEventListener("click", hideTaskOptions);
taskResetTimeLabel.addEventListener("click", () => {
  taskOptionsTrigger = taskResetTimeLabel;
  taskOptionsCard = null;
  taskOptionsView.hidden = true;
  taskEditView.hidden = true;
  taskRepeatView.hidden = true;
  taskRepeatIntervalView.hidden = true;
  taskNotificationView.hidden = true;
  taskCalendarView.hidden = true;
  registrationTimeView.hidden = true;
  taskSettingsView.hidden = false;
  taskOptionsDialog.classList.add("registration-time-dialog");
  taskOptions.classList.add("task-reset-time-overlay");
  taskOptionsDialog.setAttribute("aria-labelledby", "task-settings-title");
  taskOptions.hidden = false;
  const [hour, minute] = taskResetTime.split(":");
  setRegistrationTimeWheelValue(taskResetTimeWheelColumns[0], hour);
  setRegistrationTimeWheelValue(taskResetTimeWheelColumns[1], minute);
  taskResetTimeWheelColumns[0].focus();
});
taskSettingsView.querySelector(".task-settings-cancel").addEventListener("click", hideTaskOptions);
taskSettingsView.addEventListener("submit", (event) => {
  event.preventDefault();

  const nextResetTime = [
    getRegistrationTimeWheelValue(taskResetTimeWheelColumns[0]),
    getRegistrationTimeWheelValue(taskResetTimeWheelColumns[1]),
  ].join(":");
  taskResetTime = nextResetTime;
  localStorage.setItem(TASK_RESET_TIME_KEY, taskResetTime);
  taskViewDate = getTodayDateValue();
  updateCurrentDateLabels();
  resetTasksForNewDay();
  localStorage.setItem(TASK_RESET_CONFIGURATION_KEY, taskResetTime);
  updateProgress();
  scheduleNextTaskReset();
  hideTaskOptions();
});
taskOptions.addEventListener("click", (event) => {
  if (event.target === taskOptions) hideTaskOptions();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !taskOptions.hidden) hideTaskOptions();
});

function formatRegistrationDate(dateValue) {
  const date = new Date(`${dateValue}T00:00:00`);
  const weekdays = ["日", "月", "火", "水", "木", "金", "土"];
  return `${date.getMonth() + 1}月${date.getDate()}日（${weekdays[date.getDay()]}）`;
}

function updateCurrentDateLabels() {
  const today = getTodayDateValue();
  setNumericText(homeDateLabel, formatRegistrationDate(today));
  setNumericText(recordDateLabel, formatRegistrationDate(today));
  setNumericText(prisonDateLabel, formatRegistrationDate(today));
}

updateCurrentDateLabels();
taskDateNavigationButtons.forEach((button, index) => {
  button.addEventListener("click", () => {
    const date = parseDateKey(taskViewDate);
    date.setDate(date.getDate() + (index === 0 ? -1 : 1));
    taskViewDate = getDateKey(date);
    updateProgress();
  });
});

function setRecordStatistic(element, value, unit) {
  element.replaceChildren();
  const number = document.createElement("span");
  number.className = "numeric";
  number.textContent = String(value);
  const unitElement = document.createElement("small");
  unitElement.textContent = unit;
  element.append(number, unitElement);
}

function renderRecordSummary() {
  let completedCount = 0;
  let defeatedCount = 0;

  Object.values(dailyRecords).forEach((tasks) => {
    const completedTasks = tasks.filter((task) => task.completed);
    completedCount += completedTasks.length;

    if (isEnemyDefeated(tasks)) defeatedCount += 1;
  });

  const today = parseDateKey(getTodayDateValue());
  const todayTasks = dailyRecords[getDateKey(today)];
  const todayAllCompleted = Boolean(
    todayTasks
      && todayTasks.length > 0
      && todayTasks.every((task) => task.completed),
  );
  if (!todayAllCompleted) today.setDate(today.getDate() - 1);

  let streak = 0;
  while (true) {
    const dateKey = getDateKey(today);
    const tasks = dailyRecords[dateKey];
    const allCompleted = Boolean(
      tasks
        && tasks.length > 0
        && tasks.every((task) => task.completed),
    );
    if (!allCompleted) break;

    streak += 1;
    today.setDate(today.getDate() - 1);
  }

  setRecordStatistic(recordCompletedCount, completedCount, "こ");
  setRecordStatistic(recordStreakCount, streak, "日");
  setRecordStatistic(recordDefeatedCount, defeatedCount, "体");
  document.querySelectorAll(".record-screen .streak-text").forEach((element) => {
    element.textContent = `${streak}日連続`;
  });
  document.querySelectorAll(".streak-text").forEach((element) => {
    element.textContent = `${streak}日連続`;
  });
}

function isEnemyDefeated(tasks) {
  return tasks.length > 0
    && tasks
      .filter((task) => task.completed)
      .reduce((sum, task) => sum + Number(task.energy), 0) >= 100;
}

function renderPrison() {
  const defeatedDevilCount = defeatedDevils.length;
  const cellCount = Math.max(12, defeatedDevilCount);
  prisonGrid.replaceChildren();

  for (let index = 0; index < cellCount; index += 1) {
    if (index >= defeatedDevilCount) {
      const emptyCell = document.createElement("div");
      emptyCell.className = "prison-cell-empty";
      emptyCell.setAttribute("role", "listitem");
      emptyCell.setAttribute("aria-label", "空の牢屋");
      const bars = document.createElement("img");
      bars.className = "prison-bars";
      bars.src = "img/book-open.png";
      bars.alt = "";
      emptyCell.appendChild(bars);
      prisonGrid.appendChild(emptyCell);
      continue;
    }

    const cell = document.createElement("article");
    cell.className = "prison-cell";
    cell.setAttribute("role", "listitem");
    const art = document.createElement("div");
    art.className = "prison-cell-art";
    art.tabIndex = 0;
    art.setAttribute("aria-label", "ダラダラ悪魔");
    const devil = document.createElement("img");
    devil.className = "prison-devil";
    devil.src = defeatedDevils[index];
    devil.alt = "";
    const speech = document.createElement("p");
    speech.className = "prison-speech";
    speech.textContent =
      prisonDevilSpeeches[index % prisonDevilSpeeches.length];
    const bars = document.createElement("img");
    bars.className = "prison-bars";
    bars.src = "img/book-open.png";
    bars.alt = "";
    art.append(devil, speech, bars);
    const name = document.createElement("h2");
    name.className = "prison-cell-name";
    name.textContent = "ダラダラ悪魔";
    cell.append(art, name);
    prisonGrid.appendChild(cell);
  }
}

function getTotalCompletedDamage() {
  const todayKey = getTodayDateValue();
  return Object.entries(dailyRecords).reduce((total, [dateKey, tasks]) => {
    if (dateKey > todayKey) return total;

    return total + tasks
      .filter((task) => task.completed)
      .reduce((dailyDamage, task) => dailyDamage + Number(task.energy), 0);
  }, 0);
}

function renderRecordCalendar(displayDate) {
  const selectedDate = new Date(displayDate);
  selectedDate.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const weekdays = ["日", "月", "火", "水", "木", "金", "土"];
  const mondayOffset = (selectedDate.getDay() + 6) % 7;
  const weekStart = new Date(selectedDate);
  weekStart.setDate(selectedDate.getDate() - mondayOffset);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);
  const todayKey = getDateKey(today);

  recordVisibleDate = selectedDate;
  recordCalendarMonth.textContent = `${selectedDate.getMonth() + 1}月`;
  recordDays.setAttribute(
    "aria-label",
    `${weekStart.getMonth() + 1}月${weekStart.getDate()}日から${weekEnd.getMonth() + 1}月${weekEnd.getDate()}日まで`,
  );
  recordDays.replaceChildren();

  for (let index = 0; index < 7; index += 1) {
    const date = new Date(weekStart);
    date.setDate(weekStart.getDate() + index);
    const dateKey = getDateKey(date);
    const isSelected = dateKey === getDateKey(selectedDate);
    const isToday = dateKey === todayKey;
    const tasks = dailyRecords[dateKey];
    const completedCount = tasks
      ? tasks.filter((task) => task.completed).length
      : 0;
    const hasTasks = Boolean(tasks && tasks.length);
    const allTasksCompleted = hasTasks && completedCount === tasks.length;
    const day = document.createElement("button");
    day.type = "button";
    day.className = `record-day${isSelected ? " selected" : ""}`;
    day.setAttribute("aria-pressed", String(isSelected));
    if (isToday) day.setAttribute("aria-current", "date");
    day.innerHTML = `
      <span></span>
      <strong></strong>
      <i></i>
      <small></small>
    `;
    day.querySelector("span").textContent = weekdays[date.getDay()];
    day.querySelector("strong").textContent = String(date.getDate());
    const status = day.querySelector("i");
    if (allTasksCompleted) {
      status.classList.add("record-day-check");
      status.textContent = "✓";
    } else if (completedCount > 0) {
      status.classList.add("record-day-one");
      status.textContent = String(completedCount);
    } else {
      status.textContent = "−";
    }
    day.querySelector("small").textContent = isToday
      ? "今日"
      : tasks
        ? `${completedCount}こ`
        : "なし";
    day.addEventListener("click", () => renderRecordCalendar(date));
    recordDays.appendChild(day);
  }

  renderSelectedDay(getDateKey(selectedDate));
}

function renderSelectedDay(dateKey) {
  const tasks = dailyRecords[dateKey];
  const completedTasks = tasks ? tasks.filter((task) => task.completed) : [];
  const completedCount = completedTasks.length;
  const hasRecord = Boolean(tasks && tasks.length);
  const enemyDefeated = hasRecord && isEnemyDefeated(tasks);

  setNumericText(recordSelectedDateLabel, formatRegistrationDate(dateKey));
  recordSelectedDaySummary.textContent = hasRecord
    ? `${completedCount} / ${tasks.length} 達成！`
    : "記録なし";
  recordTaskList.replaceChildren();

  if (!hasRecord) {
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "record-empty";
    emptyMessage.textContent = "この日の記録はありません";
    recordTaskList.appendChild(emptyMessage);
  } else {
    tasks.forEach((task) => {
      const row = document.createElement("div");
      row.className = "record-task-row";
      const check = document.createElement("i");
      check.className = task.completed
        ? "record-task-check"
        : "record-task-check record-task-incomplete";
      check.textContent = task.completed ? "✓" : "−";

      const details = document.createElement("div");
      const name = document.createElement("strong");
      name.textContent = task.name;
      const status = document.createElement("small");
      status.textContent = task.completed ? "達成" : "未達成";
      details.append(name, status);

      const energy = document.createElement("span");
      energy.className = "record-energy";
      const energyIcon = document.createElement("img");
      energyIcon.src = "img/bolt.svg";
      energyIcon.alt = "";
      energy.append(energyIcon, document.createTextNode(task.energy));
      row.append(check, details, energy);
      recordTaskList.appendChild(row);
    });
  }

  recordVictory.hidden = !enemyDefeated;
  recordPreviousEnemy.hidden = !enemyDefeated;
  if (enemyDefeated) {
    const selectedDate = parseDateKey(dateKey);
    const victoryText = recordVictory.querySelector("div > span");
    victoryText.textContent =
      `${selectedDate.getMonth() + 1}月${selectedDate.getDate()}日 ・ タスク${completedCount}つ達成`;
    const previousDate = new Date(selectedDate);
    previousDate.setDate(selectedDate.getDate() - 1);
    recordPreviousEnemy.textContent =
      `前の敵：${previousDate.getMonth() + 1}月${previousDate.getDate()}日　ダラダラ悪魔`;
  }
}

function renderRecordToday() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  renderRecordSummary();
  renderRecordCalendar(today);
}

recordWeekNavigationButtons.forEach((button, index) => {
  button.addEventListener("click", () => {
    const nextWeekDate = new Date(recordVisibleDate);
    nextWeekDate.setDate(nextWeekDate.getDate() + (index === 0 ? -7 : 7));
    renderRecordCalendar(nextWeekDate);
  });
});

renderRecordToday();

function updateRegistrationDate() {
  const label = formatRegistrationDate(registrationSelectedDate);
  registrationDateValue.textContent = label;
  registrationDateLabel.textContent = label;
}

function updateRegistrationTimeWheel(column) {
  const options = [...column.querySelectorAll(".registration-time-wheel-option")];
  if (!options.length || !options[0].offsetHeight) return null;

  const selectedIndex = Math.max(
    0,
    Math.min(options.length - 1, Math.round(column.scrollTop / options[0].offsetHeight)),
  );
  const selectedOption = options[selectedIndex];
  options.forEach((option, index) => {
    option.setAttribute("aria-selected", String(index === selectedIndex));
  });
  column.setAttribute("aria-activedescendant", selectedOption.id);
  return selectedOption;
}

function setRegistrationTimeWheelIndex(column, index) {
  const option = column.querySelector(`[data-index="${index}"]`);
  if (!option) return;

  column.scrollTop = Number(option.dataset.index) * option.offsetHeight;
  updateRegistrationTimeWheel(column);
}

function setRegistrationTimeWheelValue(column, value) {
  const count = column.dataset.timePart.endsWith("hour") ? 24 : 60;
  const option = [...column.querySelectorAll(".registration-time-wheel-option")]
    .find((item) => item.dataset.value === value
      && Number(item.dataset.index) >= count
      && Number(item.dataset.index) < count * 2);
  if (option) setRegistrationTimeWheelIndex(column, Number(option.dataset.index));
}

function getRegistrationTimeWheelValue(column) {
  updateRegistrationTimeWheel(column);
  const selectedOption = column.querySelector('[aria-selected="true"]');
  return selectedOption ? selectedOption.dataset.value : "00";
}

function renderRegistrationTimeWheel(column) {
  const part = column.dataset.timePart;
  const count = part.endsWith("hour") ? 24 : 60;
  const values = Array.from({ length: count * 3 }, (_, index) => index % count);
  const options = document.createDocumentFragment();

  values.forEach((minute, index) => {
    const value = String(minute).padStart(2, "0");
    const option = document.createElement("div");
    option.className = "registration-time-wheel-option";
    option.id = `registration-time-${part}-${index}-${value}`;
    option.setAttribute("role", "option");
    option.setAttribute("aria-selected", "false");
    option.dataset.index = String(index);
    option.dataset.value = value;
    option.textContent = value;
    options.appendChild(option);
  });

  column.replaceChildren(options);
  column.addEventListener("scroll", () => {
    const selectedOption = updateRegistrationTimeWheel(column);
    if (!selectedOption) return;

    clearTimeout(registrationTimeWheelScrollTimers.get(column));
    registrationTimeWheelScrollTimers.set(column, setTimeout(() => {
      const settledOption = updateRegistrationTimeWheel(column);
      if (!settledOption) return;

      const index = Number(settledOption.dataset.index);
      if (index < count || index >= count * 2) {
        setRegistrationTimeWheelValue(column, settledOption.dataset.value);
      }
    }, 120));
  }, { passive: true });
  column.addEventListener("click", (event) => {
    const option = event.target.closest(".registration-time-wheel-option");
    if (option) setRegistrationTimeWheelIndex(column, Number(option.dataset.index));
  });
  column.addEventListener("keydown", (event) => {
    const optionsInColumn = [...column.querySelectorAll(".registration-time-wheel-option")];
    const currentIndex = optionsInColumn.findIndex((option) => option.getAttribute("aria-selected") === "true");
    let nextIndex = currentIndex;
    if (event.key === "ArrowDown") nextIndex = Math.min(optionsInColumn.length - 1, currentIndex + 1);
    else if (event.key === "ArrowUp") nextIndex = Math.max(0, currentIndex - 1);
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = optionsInColumn.length - 1;
    else return;

    event.preventDefault();
    setRegistrationTimeWheelIndex(column, nextIndex);
  });
}

registrationTimeWheelColumns.forEach(renderRegistrationTimeWheel);
taskResetTimeWheelColumns.forEach(renderRegistrationTimeWheel);

function showRegistrationTimeDialog() {
  registrationCalendarOpen = false;
  taskOptionsCard = null;
  taskOptionsTrigger = registrationTimeToggle;
  taskOptionsView.hidden = true;
  taskEditView.hidden = true;
  taskRepeatView.hidden = true;
  taskRepeatIntervalView.hidden = true;
  taskNotificationView.hidden = true;
  taskCalendarView.hidden = true;
  registrationTimeView.hidden = false;
  taskOptionsDialog.classList.add("registration-time-dialog");
  taskOptionsDialog.setAttribute("aria-labelledby", "registration-time-title");
  taskOptions.hidden = false;

  registrationTimeInputs.forEach((input, index) => {
    const time = input.value || "09:00";
    const [hour, minute] = time.split(":");
    const period = index === 0 ? "start" : "end";
    setRegistrationTimeWheelValue(
      registrationTimeView.querySelector(`[data-time-part="${period}-hour"]`),
      hour,
    );
    setRegistrationTimeWheelValue(
      registrationTimeView.querySelector(`[data-time-part="${period}-minute"]`),
      minute,
    );
  });
  registrationTimeToggle.setAttribute("aria-expanded", "true");
  registrationTimeView.querySelector('[data-time-part="start-hour"]').focus();
}

function showTaskTimeDialog() {
  if (!taskOptionsCard) return;

  const schedule = taskOptionsCard.querySelector(".task-schedule").textContent;
  const time = schedule.match(/\b(\d{1,2}:\d{2})(?:〜(\d{1,2}:\d{2}))?/);
  const times = time ? [time[1], time[2] || "09:00"] : ["09:00", "09:00"];
  taskOptionsView.hidden = true;
  taskEditView.hidden = true;
  taskRepeatView.hidden = true;
  taskRepeatIntervalView.hidden = true;
  taskNotificationView.hidden = true;
  taskCalendarView.hidden = true;
  registrationTimeView.hidden = false;
  taskOptionsDialog.classList.add("registration-time-dialog");
  taskOptionsDialog.setAttribute("aria-labelledby", "registration-time-title");
  taskOptions.hidden = false;

  times.forEach((value, index) => {
    const [hour, minute] = value.split(":");
    const period = index === 0 ? "start" : "end";
    setRegistrationTimeWheelValue(
      registrationTimeView.querySelector(`[data-time-part="${period}-hour"]`),
      hour,
    );
    setRegistrationTimeWheelValue(
      registrationTimeView.querySelector(`[data-time-part="${period}-minute"]`),
      minute,
    );
  });
  registrationTimeView.querySelector('[data-time-part="start-hour"]').focus();
}

function showRegistrationCalendar() {
  registrationCalendarOpen = true;
  taskOptionsCard = null;
  taskOptionsTrigger = registrationDateControl;
  registrationSelectedDate = registrationSelectedDate || getTodayDateValue();
  calendarSelectedDate = registrationSelectedDate;
  const selectedDate = parseDateKey(calendarSelectedDate);
  calendarVisibleMonth = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
  renderCalendar();
  taskOptionsView.hidden = true;
  taskEditView.hidden = true;
  taskRepeatView.hidden = true;
  taskRepeatIntervalView.hidden = true;
  taskNotificationView.hidden = true;
  registrationTimeView.hidden = true;
  taskCalendarView.hidden = false;
  taskOptionsDialog.setAttribute("aria-labelledby", "task-calendar-title");
  taskOptions.hidden = false;
  registrationDateControl.setAttribute("aria-expanded", "true");
  taskCalendarView.querySelector("#task-calendar-title").focus();
}

function showRegistrationScreen() {
  registrationSelectedDate = getTodayDateValue();
  updateRegistrationDate();
  registrationTaskInput.value = "";
  registrationScreen.hidden = false;
  battle.hidden = true;
  taskPanel.hidden = true;
  appShell.classList.add("registration-active");
  registrationTimeFields.hidden = true;
  registrationTimeToggle.setAttribute("aria-expanded", "false");
  registrationRepeatFrequency.hidden = true;
  registrationRepeatToggle.setAttribute("aria-expanded", "false");
  registrationRepeatFrequency.value = "none";
  registrationRepeatInterval = 1;
  registrationRepeatDays = [];
  registrationRepeatMonthDay = "";
  repeatFrequencyTouched = false;
  registrationRepeatEndDate = "";
  registrationRepeatLabel.textContent = "繰り返し設定";
  registrationDifficultyButtons.forEach((button) => {
    button.setAttribute("aria-pressed", "false");
  });
  registrationDifficultyButtons[0].closest(".registration-difficulty-options").classList.remove("touched");
  registrationDifficultyError.hidden = true;
  registrationNotificationEnabled = false;
  registrationNotificationOffset = "start";
  registrationNotificationButton.setAttribute("aria-pressed", "false");
  registrationNotificationLabel.textContent = "個別通知";
  registrationNotificationButton.setAttribute("aria-label", "個別通知");
  registrationTimeInputs.forEach((input) => {
    input.value = "";
  });
  registrationTimeLabel.textContent = "時刻設定";
  registrationScreen.querySelector(".registration-title-row h1").focus();
}

function hideRegistrationScreen() {
  registrationScreen.hidden = true;
  battle.hidden = false;
  taskPanel.hidden = false;
  appShell.classList.remove("registration-active");
  document.querySelector(".add-task").focus();
}

function createTaskCard(name, energyValue, schedule, repeatFrequency, repeatInterval, repeatEndDate, notificationOffset, repeatDays, repeatMonthDay, scheduledDate = "") {
  const card = document.createElement("div");
  card.className = "task-card";
  card.dataset.energy = energyValue;
  card.innerHTML = `
    <button class="task-toggle" type="button" aria-pressed="false">
      <span class="task-copy"><strong></strong><span class="task-meta"><span class="task-schedule">今日</span><svg class="task-notification-icon" viewBox="0 0 24 24" aria-hidden="true" hidden><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4" /><path d="M19 4l2 2" /></svg><span class="task-notification-label" hidden></span></span></span>
      <span class="energy"><img class="energy-icon" src="img/bolt.svg" alt="" /> ${energyValue}</span>
    </button>
    <button class="menu" type="button" aria-label="タスクメニュー">•••</button>
  `;
  card.querySelector(".task-copy strong").textContent = name;
  setNumericText(card.querySelector(".task-schedule"), schedule);
  if (scheduledDate) card.dataset.scheduledDate = scheduledDate;
  if (repeatFrequency !== "none") {
    card.dataset.repeatFrequency = repeatFrequency;
    card.dataset.repeatInterval = String(repeatInterval);
    card.dataset.repeatStartDate = registrationSelectedDate;
    if (repeatDays) card.dataset.repeatDays = repeatDays;
    if (repeatMonthDay) card.dataset.repeatMonthDay = repeatMonthDay;
    if (repeatEndDate) card.dataset.repeatEndDate = repeatEndDate;
  }
  if (notificationOffset) {
    card.dataset.notificationOffset = notificationOffset;
    updateTaskNotificationLabel(card);
  }
  applyNumericFont(card);
  const targetGroup = repeatFrequency === "daily" && repeatInterval === 1
    ? dailyGroup
    : todayGroup;
  targetGroup.appendChild(card);
  cards.push(card);
  bindTaskToggle(card);
  bindTaskMenu(card);
  updateProgress();
  return card;
}

function restoreTasks() {
  const storedTasks = localStorage.getItem(TASKS_STORAGE_KEY);
  if (storedTasks === null) {
    updateProgress();
    return;
  }

  const tasks = JSON.parse(storedTasks);
  if (!Array.isArray(tasks)) {
    throw new Error("Saved task data must be an array.");
  }

  tasks.forEach((task) => {
    if (!task) {
      throw new Error("Saved task data contains an invalid task.");
    }
    const optionalStringFields = [
      task.repeatFrequency,
      task.repeatInterval,
      task.repeatStartDate,
      task.repeatEndDate,
      task.repeatDays || "",
      task.repeatMonthDay || "",
      task.notificationOffset,
      task.postponedDate,
      task.scheduledDate || "",
    ];
    if (
      typeof task.name !== "string"
      || typeof task.energy !== "string"
      || typeof task.schedule !== "string"
      || !["daily", "today"].includes(task.group)
      || typeof task.completed !== "boolean"
      || optionalStringFields.some((value) => typeof value !== "string")
    ) {
      throw new Error("Saved task data contains an invalid task.");
    }

    const card = createTaskCard(
      task.name,
      task.energy,
      task.schedule,
      task.repeatFrequency || "none",
      Number(task.repeatInterval) || 1,
      task.repeatEndDate,
      task.notificationOffset,
      task.repeatDays || "",
      task.repeatMonthDay || "",
      task.scheduledDate || "",
    );
    if (
      task.group === "daily"
      || (task.repeatFrequency === "daily" && Number(task.repeatInterval) === 1)
    ) {
      dailyGroup.appendChild(card);
    }
    card.classList.toggle("done", task.completed);
    card.querySelector(".task-toggle").setAttribute("aria-pressed", String(task.completed));
    if (task.repeatStartDate) card.dataset.repeatStartDate = task.repeatStartDate;
    else delete card.dataset.repeatStartDate;
    if (task.scheduledDate) card.dataset.scheduledDate = task.scheduledDate;
    else if (!task.repeatFrequency && task.group !== "daily") {
      card.dataset.scheduledDate = getLegacyScheduledDate(task.schedule);
    }
    if (task.postponedDate) card.dataset.postponedDate = task.postponedDate;
    if (task.repeatFrequency) card.dataset.repeatFrequency = task.repeatFrequency;
    if (task.repeatInterval) card.dataset.repeatInterval = task.repeatInterval;
  });
  updateProgress();
}

document.querySelector(".add-task").addEventListener("click", showRegistrationScreen);
registrationScreen.querySelector(".registration-cancel").addEventListener("click", hideRegistrationScreen);
registrationScreen.querySelector(".registration-today").addEventListener("click", () => {
  registrationSelectedDate = getTodayDateValue();
  updateRegistrationDate();
});
registrationDateControl.addEventListener("click", showRegistrationCalendar);
registrationTimeToggle.addEventListener("click", showRegistrationTimeDialog);
registrationTimeView.querySelector(".registration-time-close").addEventListener("click", hideTaskOptions);
registrationTimeView.querySelector(".registration-time-apply").addEventListener("click", () => {
  const times = [];
  registrationTimeInputs.forEach((input, index) => {
    const period = index === 0 ? "start" : "end";
    const hour = getRegistrationTimeWheelValue(
      registrationTimeView.querySelector(`[data-time-part="${period}-hour"]`),
    );
    const minute = getRegistrationTimeWheelValue(
      registrationTimeView.querySelector(`[data-time-part="${period}-minute"]`),
    );
    const time = `${hour}:${minute}`;
    times.push(time);
    input.value = time;
  });
  if (taskOptionsCard) {
    const scheduleElement = taskOptionsCard.querySelector(".task-schedule");
    const schedule = scheduleElement.textContent;
    const scheduleWithoutTime = schedule
      .replace(/\b\d{1,2}:\d{2}(?:〜\d{1,2}:\d{2})?/, "")
      .trim();
    setNumericText(
      scheduleElement,
      [scheduleWithoutTime, times.join("〜")].filter(Boolean).join(" "),
    );
    persistTasks();
    hideTaskOptions();
    return;
  }
  registrationTimeLabel.textContent = times.join("〜");
  hideTaskOptions();
});
registrationNotificationButton.addEventListener("click", showRegistrationNotificationSettings);
registrationRepeatToggle.addEventListener("click", showRegistrationRepeatSettings);
registrationDifficultyButtons.forEach((button) => {
  button.addEventListener("click", () => {
    button.closest(".registration-difficulty-options").classList.add("touched");
    registrationDifficultyButtons.forEach((difficultyButton) => {
      difficultyButton.setAttribute("aria-pressed", String(difficultyButton === button));
    });
    registrationDifficultyError.hidden = true;
  });
});
registrationForm.addEventListener("submit", (event) => {
  event.preventDefault();
  registrationTaskInput.value = registrationTaskInput.value.trim();
  if (!registrationForm.reportValidity()) return;

  const selectedDifficulty = registrationDifficultyButtons.find(
    (button) => button.getAttribute("aria-pressed") === "true",
  );
  if (!selectedDifficulty) {
    registrationDifficultyError.hidden = false;
    registrationDifficultyButtons[0].focus();
    return;
  }

  const startTime = registrationScreen.querySelector('[aria-label="開始時刻"]').value;
  const endTime = registrationScreen.querySelector('[aria-label="終了時刻"]').value;

  const selectedDate = registrationSelectedDate;
  const repeatFrequency = registrationRepeatFrequency.value;
  const repeatInterval = registrationRepeatInterval;
  let dateLabel;
  if (repeatFrequency !== "none") {
    dateLabel = getRepeatFrequencySummary(
      repeatFrequency,
      repeatInterval,
      registrationRepeatDays,
      registrationRepeatMonthDay,
    );
  } else if (selectedDate === getTodayDateValue()) {
    dateLabel = "今日";
  } else {
    const date = new Date(`${selectedDate}T00:00:00`);
    dateLabel = `${date.getMonth() + 1}月${date.getDate()}日`;
  }
  const timeLabel = startTime && endTime ? `${startTime}〜${endTime}` : "";
  const schedule = [dateLabel, timeLabel].filter(Boolean).join(" ");
  const card = createTaskCard(
    registrationTaskInput.value,
    selectedDifficulty.dataset.energy,
    schedule,
    repeatFrequency,
    repeatInterval,
    registrationRepeatEndDate,
    registrationNotificationEnabled ? registrationNotificationOffset : "",
    registrationRepeatDays.join(","),
    registrationRepeatMonthDay,
    selectedDate,
  );
  persistTasks();
  hideRegistrationScreen();
  card.querySelector(".task-toggle").focus();
});

restoreTasks();
initializeTaskResetSchedule();
resetTasksForNewDay();
persistTodayRecord();
scheduleNextTaskReset();
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) {
    resetTasksForNewDay();
    scheduleNextTaskReset();
  }
});
