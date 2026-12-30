const SESSIONS_KEY = "study-diary-sessions";
const LEGACY_SESSIONS_KEY = "diario-de-estudio-sesiones";

const form = document.querySelector("#session-form");
const dateField = document.querySelector("#date");
const topicField = document.querySelector("#topic");
const minutesField = document.querySelector("#minutes");
const errorMessage = document.querySelector("#error");
const sessionList = document.querySelector("#session-list");
const noSessions = document.querySelector("#no-sessions");
const streakNumber = document.querySelector("#streak");
const daysText = document.querySelector("#days-text");

// Build the date from local components instead of converting it to UTC.
function localDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

let storageReady = true;

function validSession(session) {
  return session && typeof session.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(session.date) &&
    typeof session.topic === "string" && typeof session.minutes === "number" &&
    Number.isFinite(session.minutes) && session.minutes > 0;
}

function loadSessions() {
  try {
    const savedData = localStorage.getItem(SESSIONS_KEY);
    if (savedData !== null) {
      const savedSessions = JSON.parse(savedData);
      if (!Array.isArray(savedSessions) || !savedSessions.every(validSession)) {
        throw new Error("Invalid saved sessions");
      }
      return savedSessions;
    }

    const legacyData = localStorage.getItem(LEGACY_SESSIONS_KEY);
    if (legacyData === null) return [];

    const legacySessions = JSON.parse(legacyData);
    if (!Array.isArray(legacySessions)) throw new Error("Invalid saved sessions");

    // Keep the original data as a backup after copying it to the new format.
    const migratedSessions = legacySessions.map((session) => ({
      date: session.fecha,
      topic: session.tema,
      minutes: session.minutos
    }));
    if (!migratedSessions.every(validSession)) throw new Error("Invalid saved sessions");
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(migratedSessions));
    return migratedSessions;
  } catch (error) {
    storageReady = false;
    errorMessage.textContent = "Could not load saved sessions. Your existing data has not been changed.";
    return [];
  }
}

let sessions = loadSessions();
dateField.value = localDate(new Date());

function calculateStreak() {
  const studyDays = new Set(sessions.map((session) => session.date));
  const day = new Date();
  day.setHours(0, 0, 0, 0);

  // If there is no session today, start counting from yesterday.
  if (!studyDays.has(localDate(day))) {
    day.setDate(day.getDate() - 1);
  }

  let streak = 0;
  while (studyDays.has(localDate(day))) {
    streak++;
    day.setDate(day.getDate() - 1);
  }
  return streak;
}

function showSessions() {
  sessionList.replaceChildren();
  noSessions.hidden = sessions.length > 0;

  // Dates in YYYY-MM-DD format can be sorted as text.
  const sortedSessions = [...sessions].sort((a, b) => b.date.localeCompare(a.date));

  for (const session of sortedSessions) {
    const item = document.createElement("li");
    item.className = "session";

    const details = document.createElement("div");
    const topic = document.createElement("p");
    topic.className = "session-topic";
    topic.textContent = session.topic;

    const date = document.createElement("p");
    date.className = "session-date";
    const [year, month, day] = session.date.split("-");
    date.textContent = `${day}/${month}/${year}`;

    const minutes = document.createElement("span");
    minutes.className = "session-minutes";
    minutes.textContent = `${session.minutes} min`;

    details.append(topic, date);
    item.append(details, minutes);
    sessionList.append(item);
  }

  const streak = calculateStreak();
  streakNumber.textContent = streak;
  daysText.textContent = streak === 1 ? "day" : "days";
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!storageReady) return;
  errorMessage.textContent = "";

  const topic = topicField.value.trim();
  const minutes = Number(minutesField.value);
  if (!topic || !Number.isFinite(minutes) || minutes <= 0) {
    errorMessage.textContent = "Enter a topic and a number of minutes greater than 0.";
    return;
  }

  const newSession = { date: dateField.value, topic, minutes };
  const updatedSessions = [newSession, ...sessions];

  try {
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(updatedSessions));
  } catch (error) {
    errorMessage.textContent = "Could not save the session in this browser.";
    return;
  }

  sessions = updatedSessions;
  form.reset();
  dateField.value = localDate(new Date());
  showSessions();
});

showSessions();
