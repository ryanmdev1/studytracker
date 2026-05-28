document.addEventListener("DOMContentLoaded", () => {
  // =============================
  // Elements
  // =============================
  const authScreen = document.getElementById("authScreen");
  const appRoot = document.getElementById("appRoot");
  const loginForm = document.getElementById("loginForm");
  const loginMessage = document.getElementById("loginMessage");
  const btnLogout = document.getElementById("btnLogout");

  const courseFilterEl = document.getElementById("courseFilter");
  const statusFilterEl = document.getElementById("statusFilter");
  const sortAssignmentsEl = document.getElementById("sortAssignments");

  courseFilterEl?.addEventListener("change", renderAssignments);
  statusFilterEl?.addEventListener("change", renderAssignments);
  sortAssignmentsEl?.addEventListener("change", renderAssignments);

  if (!authScreen || !appRoot || !loginForm || !loginMessage) {
    console.error(
      "Missing required login/app elements. Check ids: authScreen, appRoot, loginForm, loginMessage."
    );
    return;
  }

  // =============================
  // Demo user (temp login)
  // =============================
  const DEMO_USER = {
    email: "demo@studytrack.com",
    password: "studytrack",
    name: "Demo User",
  };

  // =============================
  // Navigation
  // =============================
  const pages = {
    dashboard: document.getElementById("page-dashboard"),
    notifications: document.getElementById("page-notifications"),
    courses: document.getElementById("page-courses"),
    assignments: document.getElementById("page-assignments"),
    planner: document.getElementById("page-planner"),
    reports: document.getElementById("page-reports"),
    settings: document.getElementById("page-settings"),
  };

  const titleEl = document.getElementById("pageTitle");
  const subtitleEl = document.getElementById("pageSubtitle");

  const titles = {
    dashboard: ["Dashboard", "Overview of upcoming assignments and events"],
    notifications: ["Notifications", "Review alerts, reminders, and upcoming risks"],
    courses: ["Courses", "Manage your course list"],
    assignments: ["Assignments", "Track deadlines, priority, and status"],
    planner: ["Study Planner", "Plan and log study sessions"],
    reports: ["Reports", "Summaries generated from database queries"],
    settings: ["Settings", "Set your preferences"],
  };

  // =============================
  // Priority color helper (merged)
  // =============================
  function getPriorityColor(priority) {
    const colors = {
      "1": "#4ade80", // green
      "2": "#a3e635", // yellow-green
      "3": "#FAFF00", // updated yellow
      "4": "#fb923c", // orange
      "5": "#ff5a6b", // red
    };
    return colors[String(priority)] || "var(--primary)";
  }

  // =============================
  // Temp data (frontend-only)
  // =============================
  let courses = [];
  let assignments = [];
  let studySessions = [];

  // Editing state
  let editingCourseId = null;
  let editingAssignmentId = null;
  let editingSessionId = null;

  // =============================
  // DOM refs (data views/forms)
  // =============================
  const coursesTableBody = document.getElementById("coursesTableBody");
  const assignmentsTableBody = document.getElementById("assignmentsTableBody");
  const sessionList = document.getElementById("sessionList");

  const assignCourseSelect = document.getElementById("assignCourse");
  const sessionCourseSelect = document.getElementById("sessionCourse");

  // Form refs
  const courseForm = document.getElementById("courseForm");
  const assignmentForm = document.getElementById("assignmentForm");
  const sessionForm = document.getElementById("sessionForm");

  // Register refs
  const btnShowRegister = document.getElementById("btnShowRegister");
  const registerForm = document.getElementById("registerForm");
  const registerMsg = document.getElementById("registerMsg");

  // Buttons
  const btnAddCourse = document.getElementById("btnAddCourse");
  const btnAddAssignment = document.getElementById("btnAddAssignment");
  const btnAddSession = document.getElementById("btnAddSession");
  const btnQuickAdd = document.getElementById("btnQuickAdd");
	
  // Calendar export/import buttons (must exist in HTML)
  const btnExportICS = document.getElementById("btnExportICS");
  const icsFileInput = document.getElementById("icsFileInput");

  // Modal titles + messages
  const courseModalTitle = document.getElementById("courseModalTitle");
  const assignmentModalTitle = document.getElementById("assignmentModalTitle");
  const sessionModalTitle = document.getElementById("sessionModalTitle");

  const courseFormMsg = document.getElementById("courseFormMsg");
  const assignmentFormMsg = document.getElementById("assignmentFormMsg");
  const sessionFormMsg = document.getElementById("sessionFormMsg");

  const sidebarToggle = document.getElementById("btnSidebarToggle");
  const sidebar = document.querySelector(".sidebar");

  //Functions
  async function loadCourses() {
    try {
      const currentUser = JSON.parse(localStorage.getItem("studytrack_user"));

      const res = await fetch(`http://localhost:8080/api/courses?ownerId=${currentUser.id}`);
  
      if (!res.ok) {
        throw new Error("Server error");
      }
  
      courses = await res.json();
      renderCourses();
  
    } catch (error) {
      console.error("Failed to load courses:", error);
      courses = [];
    }
  }

  async function loadAssignments() {
    try {
      const currentUser = JSON.parse(localStorage.getItem("studytrack_user"));

      const res = await fetch(`http://localhost:8080/api/assignments?ownerId=${currentUser.id}`);
  
      if (!res.ok) {
        throw new Error("Server error");
      }
  
      assignments = await res.json();
      renderAssignments();
  
    } catch (error) {
      console.error("Failed to load assignments:", error);
      assignments = [];
    }
  }

  async function loadSessions() {
    try {
      const currentUser = JSON.parse(localStorage.getItem("studytrack_user"));

      const res = await fetch(`http://localhost:8080/api/studysessions?ownerId=${currentUser.id}`);
  
      if (!res.ok) {
        throw new Error("Server error");
      }
  
      studySessions = await res.json();
      renderSessions();
  
    } catch (error) {
      console.error("Failed to load study sessions:", error);
      studySessions = [];
    }
  }

  // =============================
  // Helpers
  // =============================
  function makeId() {
    return window.crypto && crypto.randomUUID
      ? crypto.randomUUID()
      : String(Date.now() + Math.random());
  }

  function escapeHtml(value) {
      const safe = (value === null || value === undefined) ? "" : value;
	  return String(safe)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function formatLocalDateTime(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, "0");
    const d = String(dateObj.getDate()).padStart(2, "0");
    const hh = String(dateObj.getHours()).padStart(2, "0");
    const mm = String(dateObj.getMinutes()).padStart(2, "0");
    const ss = String(dateObj.getSeconds()).padStart(2, "0");
    return `${y}-${m}-${d}T${hh}:${mm}:${ss}`;
  }

  // =============================
  // Settings (theme + time format)
  // =============================
  const settings = {
    theme: "dark",
    timeFormat: "12",
    displayName: "",
    defaultReminderHours: 24,
  };

  function loadSettings() {
    const raw = localStorage.getItem("studytrack_settings");
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw);
      if (parsed.theme) settings.theme = parsed.theme;
      if (parsed.timeFormat) settings.timeFormat = parsed.timeFormat;
      if (typeof parsed.displayName === "string") settings.displayName = parsed.displayName;
      if (parsed.defaultReminderHours != null) settings.defaultReminderHours = Number(parsed.defaultReminderHours);
    } catch {}
  }

  function saveSettings() {
    localStorage.setItem("studytrack_settings", JSON.stringify(settings));
  }

  function applyTheme() {
    document.body.classList.toggle("theme-light", settings.theme === "light");
  }

  function getTimeFormatOptions() {
    const is24 = settings.timeFormat === "24";
    return {
      hour: "2-digit",
      minute: "2-digit",
      hour12: !is24,
    };
  }

  function applyCalendarTimeFormat() {
    if (!dashboardCalendar) return;

    dashboardCalendar.setOption("eventTimeFormat", getTimeFormatOptions());
    dashboardCalendar.setOption("slotLabelFormat", getTimeFormatOptions());
    fixDashboardCalendarLayout();
  }

  function toDisplayDateTime(localDateTimeString) {
    const dt = new Date(localDateTimeString);
    if (Number.isNaN(dt.getTime())) return localDateTimeString;
    return dt.toLocaleString([], {
      month: "short",
      day: "numeric",
      ...getTimeFormatOptions(),
    });
  }

  const settingDisplayName = document.getElementById("settingsDisplayName");
  const settingsReminderHours = document.getElementById("settingsReminderHours");
  const btnSaveSettings = document.getElementById("btnSaveSettings");
  const timeFormatSelect = document.getElementById("timeFormatSelect");

  loadSettings();
  renderPreferredName();

  if (settingDisplayName) settingDisplayName.value = settings.displayName || "";
  if (settingsReminderHours) settingsReminderHours.value = String(settings.defaultReminderHours ?? 24);
  if (timeFormatSelect) timeFormatSelect.value = settings.timeFormat;

  btnSaveSettings?.addEventListener("click", () => {
    settings.displayName = settingDisplayName?.value.trim() || "";
    settings.defaultReminderHours = Number(settingsReminderHours?.value || 24);

    saveSettings();
	renderPreferredName();
  });

  timeFormatSelect?.addEventListener("change", (e) => {
    settings.timeFormat = e.target.value;
    saveSettings();
    applyCalendarTimeFormat();
  });
  

  function applyTheme() {
    document.body.classList.toggle("theme-light", settings.theme === "light");
  }

  // Use this in any display formatting you do
  function getTimeFormatOptions() {
    const is24 = settings.timeFormat === "24";
    return {
      hour: "2-digit",
      minute: "2-digit",
      hour12: !is24,
    };
  }

  // Update FullCalendar time display immediately
  function applyCalendarTimeFormat() {
    if (!dashboardCalendar) return;

    const is24 = settings.timeFormat === "24";

    dashboardCalendar.setOption("eventTimeFormat", getTimeFormatOptions());

    dashboardCalendar.setOption("slotLabelFormat", getTimeFormatOptions());

    fixDashboardCalendarLayout();
  }

  loadSettings();
  if (timeFormatSelect) timeFormatSelect.value = settings.timeFormat;

  timeFormatSelect?.addEventListener("change", (e) => {
    settings.timeFormat = e.target.value;
    saveSettings();
    applyCalendarTimeFormat();
  })

  function toDisplayDateTime(localDateTimeString) {
    const dt = new Date(localDateTimeString);
    if (Number.isNaN(dt.getTime())) return localDateTimeString;
    return dt.toLocaleString([], {
      month: "short",
      day: "numeric",
      ...getTimeFormatOptions(),
    });
  }

  function renderPreferredName() {
  var el = document.getElementById("preferredNameDisplay");
  if (!el) return;

  // show nothing if empty
  if (settings && settings.displayName) {
    el.textContent = settings.displayName;
  } else {
    el.textContent = "";
  }
}
	
  // ===========================
  // ICS Export/Import helpers
  // ===========================

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  // ICS wants UTC timestamps like: 20260323T210000Z
  function toICSDateUTC(dateObj) {
    return (
      dateObj.getUTCFullYear() +
      pad2(dateObj.getUTCMonth() + 1) +
      pad2(dateObj.getUTCDate()) +
      "T" +
      pad2(dateObj.getUTCHours()) +
      pad2(dateObj.getUTCMinutes()) +
      pad2(dateObj.getUTCSeconds()) +
      "Z"
    );
  }

  function icsEscape(text) {
    return String(text ?? "")
      .replace(/\\/g, "\\\\")
      .replace(/\n/g, "\\n")
      .replace(/,/g, "\\,")
      .replace(/;/g, "\\;");
  }

  function buildICS() {
    const now = new Date();
    const dtstamp = toICSDateUTC(now);

    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//StudyTrack//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
    ];

    // Assignments as 1-minute events at due time
    assignments.forEach((a) => {
      const startLocal = new Date(`${a.dueDate}T${a.dueTime}:00`);
      const endLocal = new Date(startLocal);
      endLocal.setMinutes(endLocal.getMinutes() + 1);

      const uid = `studytrack-assignment-${a.id}@studytrack`;
      lines.push(
        "BEGIN:VEVENT",
        `UID:${uid}`,
        `DTSTAMP:${dtstamp}`,
        `DTSTART:${toICSDateUTC(startLocal)}`,
        `DTEND:${toICSDateUTC(endLocal)}`,
        `SUMMARY:${icsEscape(a.title)}`,
        `DESCRIPTION:${icsEscape(
          `Type: Assignment\nStatus: ${a.status}\nPriority: ${a.priority}`
        )}`,
        "END:VEVENT"
      );
    });

    // Study sessions
    studySessions.forEach((s) => {
      const startLocal = new Date(s.start);
      const endLocal = new Date(s.end);

      const uid = `studytrack-session-${s.id}@studytrack`;
      lines.push(
        "BEGIN:VEVENT",
        `UID:${uid}`,
        `DTSTAMP:${dtstamp}`,
        `DTSTART:${toICSDateUTC(startLocal)}`,
        `DTEND:${toICSDateUTC(endLocal)}`,
        `SUMMARY:${icsEscape(s.title)}`,
        `DESCRIPTION:${icsEscape(`Type: Study Session\nNotes: ${s.notes || ""}`)}`,
        "END:VEVENT"
      );
    });

    lines.push("END:VCALENDAR");
    return lines.join("\r\n");
  }

  // Basic ICS parser (enough for imports)
  function parseICS(text) {
    const rawLines = text.replace(/\r\n[ \t]/g, "").split(/\r?\n/);

    const events = [];
    let current = null;

    for (const line of rawLines) {
      if (line === "BEGIN:VEVENT") current = {};
      else if (line === "END:VEVENT") {
        if (current) events.push(current);
        current = null;
      } else if (current) {
        const idx = line.indexOf(":");
        if (idx === -1) continue;
        const left = line.slice(0, idx);
        const value = line.slice(idx + 1);
        const key = left.split(";")[0];
        current[key] = value;
      }
    }
    return events;
  }

  function fromICSDate(value) {
    if (!value) return null;
    const z = value.endsWith("Z");
    const v = z ? value.slice(0, -1) : value;

    const y = Number(v.slice(0, 4));
    const m = Number(v.slice(4, 6)) - 1;
    const d = Number(v.slice(6, 8));
    const hh = Number(v.slice(9, 11));
    const mm = Number(v.slice(11, 13));
    const ss = Number(v.slice(13, 15)) || 0;

    return z ? new Date(Date.UTC(y, m, d, hh, mm, ss)) : new Date(y, m, d, hh, mm, ss);
  }

  // =============================
  // TEMP USER ACCOUNTS (localStorage)
  // NOTE: frontend-only, NOT secure (plain text password). Replace later.
  // =============================
  function loadUsers() {
    return JSON.parse(localStorage.getItem("studytrack_users") || "[]");
  }

  function saveUsers(users) {
    localStorage.setItem("studytrack_users", JSON.stringify(users));
  }

  function tryLogin(email, password) {
    if (email === DEMO_USER.email && password === DEMO_USER.password) {
      return { email: DEMO_USER.email, name: DEMO_USER.name };
    }

    const users = loadUsers();
    const found = users.find((u) => u.email === email && u.password === password);
    if (!found) return null;
    return { email: found.email, name: found.name };
  }

  // =========================
  // Calendar hover tooltip
  // =========================
  let calTip = null;

  function ensureCalTip() {
    if (calTip) return calTip;
    calTip = document.createElement("div");
    calTip.id = "calTooltip";
    calTip.style.position = "fixed";
    calTip.style.zIndex = "9999";
    calTip.style.pointerEvents = "none";
    calTip.style.maxWidth = "320px";
    calTip.style.padding = "10px 12px";
    calTip.style.borderRadius = "12px";
    calTip.style.border = "1px solid var(--border)";
    calTip.style.background = "rgba(21,26,46,.98)";
    calTip.style.color = "var(--text)";
    calTip.style.boxShadow = "0 12px 40px rgba(0,0,0,.35)";
    calTip.style.display = "none";
    document.body.appendChild(calTip);
    return calTip;
  }

  function showCalTip(html, x, y) {
    const tip = ensureCalTip();
    tip.innerHTML = html;
    tip.style.left = Math.min(x + 12, window.innerWidth - 340) + "px";
    tip.style.top = Math.min(y + 12, window.innerHeight - 140) + "px";
    tip.style.display = "block";
  }

  function hideCalTip() {
    if (!calTip) return;
    calTip.style.display = "none";
  }

  // =============================
  // Dashboard Calendar + Filters
  // =============================
  let dashboardCalendar = null;
  let assignmentSource = null;
  let sessionSource = null;

  const filterAssignments = document.getElementById("filterAssignments");
  const filterSessions = document.getElementById("filterSessions");

  function isEndOfDayDeadline(dueTime) {
    const [hh, mm] = dueTime.split(":").map(Number);
    return hh >= 23 || (hh === 22 && mm >= 59);
  }

  function getAssignmentEvents() {
    return assignments.map((a) => {
      const prioColor = getPriorityColor(a.priority);

      if (isEndOfDayDeadline(a.dueTime)) {
        return {
          id: a.id,
          title: `${a.title} (Due ${a.dueTime})`,
          start: a.dueDate,
          allDay: true,
          backgroundColor: prioColor,
          borderColor: prioColor,
          textColor: "#ffffff",
          extendedProps: {
            type: "assignment",
            entityId: a.id,
            courseId: a.courseId,
            dueDate: a.dueDate,
            dueTime: a.dueTime,
            priority: a.priority,
            status: a.status,
          },
        };
      }

      // 2) Timed deadlines -> timeGrid at the actual time
      const due = new Date(`${a.dueDate}T${a.dueTime}:00`);
      const start = new Date(due);
      start.setMinutes(start.getMinutes() - 30);
      const end = due;

      return {
        id: a.id,
        title: a.title,
        start: formatLocalDateTime(start),
        end: formatLocalDateTime(end),
        allDay: false,
        backgroundColor: prioColor,
        borderColor: prioColor,
        textColor: "#ffffff",
        extendedProps: {
          type: "assignment",
          entityId: a.id,
          courseId: a.courseId,
          dueDate: a.dueDate,
          dueTime: a.dueTime,
          priority: a.priority,
          status: a.status,
        },
      };
    });
  }

  function getSessionEvents() {
    return studySessions.map((s) => ({
      id: s.id,
      title: s.title,
      start: s.start,
      end: s.end,
      allDay: false,
      extendedProps: { type: "session", entityId: s.id },
    }));
  }

  function applyCalendarFilters() {
    if (!dashboardCalendar) return;

    const showA = filterAssignments ? filterAssignments.checked : true;
    const showS = filterSessions ? filterSessions.checked : true;

    if (assignmentSource) {
      assignmentSource.remove();
      assignmentSource = null;
    }
    if (sessionSource) {
      sessionSource.remove();
      sessionSource = null;
    }

    if (showA) assignmentSource = dashboardCalendar.addEventSource(getAssignmentEvents());
    if (showS) sessionSource = dashboardCalendar.addEventSource(getSessionEvents());
  }

  function fixDashboardCalendarLayout() {
    if (!dashboardCalendar) return;
    requestAnimationFrame(() => dashboardCalendar.updateSize());
  }

  function initDashboardCalendar() {
    const calEl = document.getElementById("dashboardCalendar");
    if (!calEl || dashboardCalendar) return;

    dashboardCalendar = new FullCalendar.Calendar(calEl, {
      initialView: "dayGridMonth",
      height: "auto",
      headerToolbar: {
        left: "prev,next today",
        center: "title",
        right: "dayGridMonth,timeGridWeek,timeGridDay",
      },
      eventMinHeight: 26,
      eventShortHeight: 26,
      dayMaxEventRows: false,
      displayEventTime: false,
      eventTimeFormat: getTimeFormatOptions(),
      slotLabelFormat: getTimeFormatOptions(),

      nowIndicator: true,
      eventClick(info) {
        const type = info.event.extendedProps.type;
        if (type === "assignment") startEditAssignment(info.event.extendedProps.entityId);
        if (type === "session") startEditSession(info.event.extendedProps.entityId);
      },

      eventMouseEnter(info) {
        const p = info.event.extendedProps || {};
        const type = p.type;

        if (type === "assignment") {
          const courseName = courses.find((c) => c.id === p.courseId)?.name || "Unassigned";

          const html = `
      		<div style="font-weight:800; margin-bottom:4px;">${escapeHtml(info.event.title)}</div>
      		<div class="muted" style="font-size:12px;">
        		Due: ${escapeHtml(p.dueDate)} ${escapeHtml(p.dueTime)}<br/>
        		Course: ${escapeHtml(courseName)}<br/>
        		Priority: ${escapeHtml(p.priority)} - Status: ${escapeHtml(p.status)}
      		</div>
    		`;

          showCalTip(html, info.jsEvent.clientX, info.jsEvent.clientY);
        }

        if (type === "session") {
          const html = `
      		<div style="font-weight:800; margin-bottom:4px;">${escapeHtml(info.event.title)}</div>
      		<div class="muted" style="font-size:12px;">
				${escapeHtml(toDisplayDateTime(info.event.startStr))}
      		</div>
		`;
          showCalTip(html, info.jsEvent.clientX, info.jsEvent.clientY);
        }
      },

      eventMouseLeave() {
        hideCalTip();
      },
    });

    dashboardCalendar.render();

    filterAssignments?.addEventListener("change", () => {
      applyCalendarFilters();
      renderAssignments();
      fixDashboardCalendarLayout();
    });

    filterSessions?.addEventListener("change", () => {
      applyCalendarFilters();
      renderSessions();
      fixDashboardCalendarLayout();
    });

    applyCalendarFilters();
  }

  function refreshDashboardCalendar() {
    if (!dashboardCalendar) return;
    applyCalendarFilters();
  }

  //Mobile open/close
  sidebarToggle?.addEventListener("click", () => {
    appRoot.classList.toggle("sidebar-open");
  });

  document.addEventListener("click", (e) => {
    if (!appRoot.classList.contains("sidebar-open")) return;

    const clickedInsideSidebar = sidebar?.contains(e.target);
    const clickedToggle = sidebarToggle?.contains(e.target);
    if (!clickedInsideSidebar && !clickedToggle) {
      appRoot.classList.remove("sidebar-open");
    }
  });

  document.getElementById("btnSidebarCollapse")?.addEventListener("click", () => {
    appRoot.classList.toggle("sidebar-collapsed");
  });

  // =============================
  // Auth + Page show/hide
  // =============================
  function showPage(key) {
    Object.values(pages).forEach((el) => el && el.classList.add("hidden"));
    if (pages[key]) pages[key].classList.remove("hidden");

    if (titleEl && subtitleEl && titles[key]) {
      titleEl.textContent = titles[key][0];
      subtitleEl.textContent = titles[key][1];
    }

    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.page === key);
    });

    if (key === "dashboard") {
      initDashboardCalendar();
      fixDashboardCalendarLayout();
    }

    appRoot.classList.remove("sidebar-open");
  }

  async function showApp() {
    authScreen.classList.add("hidden");
    appRoot.classList.remove("hidden");
    await loadCourses();
    await loadAssignments();
    await loadSessions();

    showPage("dashboard");

    refreshDashboardCalendar();
    fixDashboardCalendarLayout();
  }

  function showLogin() {
    appRoot.classList.add("hidden");
    authScreen.classList.remove("hidden");
  }

  function logout() {
    localStorage.removeItem("studytrack_user");
    showLogin();
  }

  const saved = localStorage.getItem("studytrack_user");
  if (saved) showApp();
  else showLogin();

  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => showPage(btn.dataset.page));
  });

  // =============================
  // Modal helpers
  // =============================
  function openModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove("hidden");
    el.setAttribute("aria-hidden", "false");
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add("hidden");
    el.setAttribute("aria-hidden", "true");
    fixDashboardCalendarLayout();
  }

  btnQuickAdd?.addEventListener("click", () => {
    openModal("quickAddModal");
  });

  document.getElementById("quickAddCourse")?.addEventListener("click", () => {
    closeModal("quickAddModal");

    editingCourseId = null;
    courseModalTitle.textContent = "Add Course";
    courseForm?.reset();
    if (courseFormMsg) courseFormMsg.textContent = "";

    const submitBtn = courseForm?.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.textContent = "Save Course";

    openModal("courseModal");
  });

  document.getElementById("quickAddAssignment")?.addEventListener("click", () => {
    closeModal("quickAddModal");

    if (courses.length === 0) {
      alert("Add a course first so you can attach the assignment to it.");
      return;
    }

    editingAssignmentId = null;
    assignmentModalTitle.textContent = "Add Assignment";
    assignmentForm?.reset();
    if (assignmentFormMsg) assignmentFormMsg.textContent = "";

    document.getElementById("assignDueTime").value = "23:59";
    document.getElementById("assignPriority").value = "3";
    document.getElementById("assignStatus").value = "Not Started";

    const submitBtn = assignmentForm?.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.textContent = "Save Assignment";

    openModal("assignmentModal");
  });

  document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () => closeModal(btn.dataset.close));
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    ["registerModal", "courseModal", "assignmentModal", "sessionModal"].forEach((id) => {
      const el = document.getElementById(id);
      if (el && !el.classList.contains("hidden")) closeModal(id);
    });
  });

  // =============================
  // Register (create account)
  // =============================
  btnShowRegister?.addEventListener("click", () => {
    registerForm?.reset();
    if (registerMsg) registerMsg.textContent = "";
    openModal("registerModal");
  });

  registerForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
  
    const name = document.getElementById("regName").value.trim();
    const email = document.getElementById("regEmail").value
      .trim()
      .toLowerCase();
    const password = document.getElementById("regPassword").value;
  
    if (!name || !email || password.length < 4) {
      if (registerMsg) {
        registerMsg.textContent =
          "Please enter a name, email, and a password (4+ characters).";
      }
  
      return;
    }
  
    try {
      const res = await fetch("http://localhost:8080/api/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name,
          email,
          password
        })
      });
  
      if (!res.ok) {
        throw new Error("Failed to create account");
      }
  
      closeModal("registerModal");
      loginMessage.textContent = "Account created! Please log in.";
  
    } catch (error) {
      console.error("Registration failed:", error);
  
      if (registerMsg) {
        registerMsg.textContent =
          "Could not create account. Email may already exist.";
      }
    }
  });

  // =============================
  // Login submit (demo OR registered users)
  // =============================
  loginForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
  
    const email = (
      document.getElementById("loginEmail")?.value || ""
    )
      .trim()
      .toLowerCase();
  
    const password =
      document.getElementById("loginPassword")?.value || "";
  
    try {
      const res = await fetch("http://localhost:8080/api/users/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email,
          password
        })
      });
  
      if (!res.ok) {
        throw new Error("Invalid login");
      }
  
      const user = await res.json();
  
      localStorage.setItem(
        "studytrack_user",
        JSON.stringify(user)
      );
  
      loginMessage.textContent = "";
  
      showApp();
  
    } catch (error) {
      console.error("Login failed:", error);
  
      loginMessage.textContent =
        "Invalid login. Try again or create an account.";
    }
  });

  btnLogout?.addEventListener("click", logout);

  // =============================
  // Render functions
  // =============================
  function renderCourseOptions() {
    if (assignCourseSelect) {
      assignCourseSelect.innerHTML = `<option value="">Select a course...</option>`;
      courses.forEach((c) => {
        const opt = document.createElement("option");
        opt.value = c.id;
        opt.textContent = c.name;
        assignCourseSelect.appendChild(opt);
      });
    }

    // End of DOMContentLoaded

    if (sessionCourseSelect) {
      sessionCourseSelect.innerHTML = `<option value="">(Optional) Select a course...</option>`;
      courses.forEach((c) => {
        const opt = document.createElement("option");
        opt.value = c.id;
        opt.textContent = c.name;
        sessionCourseSelect.appendChild(opt);
      });
    }

    if(courseFilter) {
      courseFilter.innerHTML = `<option>All Courses</option>`;
      courses.forEach((c) => {
        const opt = document.createElement("option");
        opt.value = String(c.id);
        opt.textContent = c.name;
        courseFilter.appendChild(opt);
      });
    }
  }

  function renderCourses() {
    if (!coursesTableBody) return;
    coursesTableBody.innerHTML = "";

    if (courses.length === 0) {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td colspan="4" class="muted">No courses yet. Add your first course.</td>`;
      coursesTableBody.appendChild(tr);
    } else {
      courses.forEach((c) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>${escapeHtml(c.name)}</td>
          <td>${escapeHtml(c.instructor || "")}</td>
          <td>${escapeHtml(c.term || "")}</td>
          <td><button class="secondary small" type="button" data-edit-course="${c.id}">Edit</button></td>
        `;
        coursesTableBody.appendChild(tr);
      });
    }

    renderCourseOptions();
  }

  function renderAssignments() {
    if (!assignmentsTableBody) return;
    assignmentsTableBody.innerHTML = "";

    if (assignments.length === 0) {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td colspan="6" class="muted">No assignments yet. Add your first assignment.</td>`;
      assignmentsTableBody.appendChild(tr);
      return;
    }

    let filtered = assignments;

    const selectedStatus = document.getElementById("statusFilter")?.value;
    const selectedCourse = document.getElementById("courseFilter")?.value;
    const sortValue = document.getElementById("sortAssignments")?.value;

    if(selectedStatus && selectedStatus !== "All Statuses") {
      filtered = filtered.filter(a => a.status === selectedStatus);
    }

    if(selectedCourse && selectedCourse !== "All Courses") {
      filtered = filtered.filter(a => String(a.course?.id) === selectedCourse);
    }

    filtered
      .slice()
      .sort((a, b) => {
        if (sortValue === "Sort: Priority") {
          return Number(b.priority) - Number(a.priority);
        }
        return new Date(`${a.dueDate}T${a.dueTime}`) - new Date(`${b.dueDate}T${b.dueTime}`);
      })
      .forEach((a) => {
        const courseName = a.course?.name || "";
        const dueDisplay = `${a.dueDate} ${a.dueTime}`;

        const prioColor = getPriorityColor(a.priority);
        const isHighPriority = String(a.priority) === "5";

        const priorityContent = isHighPriority
          ? `<span style="color: ${prioColor}; font-weight: 800;">High (5)</span>`
          : `<span style="color: ${prioColor}; font-weight: 700;">${escapeHtml(a.priority)}</span>`;

        const tr = document.createElement("tr");

        // left accent bar + at-risk highlight
        tr.style.boxShadow = `inset 6px 0 0 0 ${prioColor}`;
        if (isHighPriority) {
          tr.style.backgroundColor = "rgba(255, 90, 107, 0.12)";
        }

        tr.innerHTML = `
          <td style="padding-left: 18px;">${escapeHtml(a.title)}</td>
          <td>${escapeHtml(courseName)}</td>
          <td>${escapeHtml(dueDisplay)}</td>
          <td>${priorityContent}</td>
          <td><span class="pill ${isHighPriority ? "danger" : "info"}">${escapeHtml(a.status)}</span></td>
          <td><button class="secondary small" type="button" data-edit-assignment="${a.id}">Edit</button></td>
        `;
        assignmentsTableBody.appendChild(tr);
      });
  }

  function renderSessions() {
    if (!sessionList) return;
    sessionList.innerHTML = "";

    if (studySessions.length === 0) {
      const li = document.createElement("li");
      li.className = "list-item";
      li.innerHTML = `<div class="muted">No study sessions planned yet.</div>`;
      sessionList.appendChild(li);
      return;
    }

    studySessions
      .slice()
      .sort((a, b) => new Date(a.start) - new Date(b.start))
      .forEach((s) => {
        const courseName = courses.find((c) => c.id === s.courseId)?.name || "";
        const pretty = toDisplayDateTime(s.start);

        const li = document.createElement("li");
        li.className = "list-item";
        li.innerHTML = `
          <div>
            <strong>${escapeHtml(s.title)}</strong>
            <div class="muted">${escapeHtml(pretty)}${courseName ? " • " + escapeHtml(courseName) : ""}</div>
          </div>
          <div style="display:flex; gap:8px;">
            <button class="secondary small" type="button" data-edit-session="${s.id}">Edit</button>
            <button class="secondary small" type="button" data-complete-session="${s.id}">Complete</button>
          </div>
        `;
        sessionList.appendChild(li);
      });
  }

  // =============================
  // Dashboard mini lists (basic)
  // =============================
  function renderDashboardLists() {
    const upcomingList = document.getElementById("upcomingList");
    const overdueList = document.getElementById("overdueList");
    const reminderList = document.getElementById("reminderList");
    if (!upcomingList || !overdueList || !reminderList) return;

    upcomingList.innerHTML = "";
    overdueList.innerHTML = "";
    reminderList.innerHTML = "";

    const now = new Date();
    const reminderHours = Number(settings.defaultReminderHours) || 24;
	const inWindow = new Date(now.getTime() + reminderHours * 60 * 60* 1000);
    const in7d = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    const sorted = assignments
      .slice()
      .sort(
        (a, b) => new Date(`${a.dueDate}T${a.dueTime}`) - new Date(`${b.dueDate}T${b.dueTime}`)
      );

    const addItem = (ul, text, when) => {
      const li = document.createElement("li");
      li.className = "list-item";
      li.innerHTML = `<div>${escapeHtml(text)}</div>${when ? `<span class="muted">${escapeHtml(when)}</span>` : "" }`;
      ul.appendChild(li);
    };

    let up = 0, od = 0, rem = 0;

    sorted.forEach((a) => {
      const due = new Date(`${a.dueDate}T${a.dueTime}`);
      const courseName = courses.find((c) => c.id === a.courseId)?.name || "";
      const label = `${a.title}${courseName ? " - " + courseName : ""}`;

      if (a.status !== "Complete" && a.status !== "Submitted") {
        if (due < now) {
          od++;
          if (od <= 5) addItem(overdueList, label, toDisplayDateTime(due));
        } else if (due <= in7d) {
          up++;
          if (up <= 5) addItem(upcomingList, label, toDisplayDateTime(due));
        }

        if (due >= now && due <= inWindow) {
          rem++;
          if (rem <= 5) addItem(reminderList, label, toDisplayDateTime(due));
        }
      }
    });

    if (up === 0) addItem(upcomingList, "No upcoming assignments in the next 7 days.");
    if (od === 0) addItem(overdueList, "No overdue assignments.");
    if (rem === 0) addItem(reminderList, "No reminders.");
  }

  function renderNotifications() {
    const notifList = document.getElementById("notificationsList");
    if (!notifList) return;

    const now = new Date();
    const reminderHours = Number(settings.defaultReminderHours) || 24;
	const inWindow = new Date(now.getTime() + reminderHours * 60 * 60 * 1000);

    let alertsHTML = "";

    // 1. The "Risk of Failure" Placeholder
    // Just one static critical alert for the demo, TODO: REMOVE LATER
    alertsHTML += `
    <div class="alert-card critical">
        <div class="alert-icon"></div>
        <div class="alert-content">
            <h3 style="margin-top:0;">Risk of Failure: CSCI 4230</h3>
            <p class="muted">Alert description details go here...</p>
            <span class="alert-time">Static Demo</span>
        </div>
        <button class="action-btn dismiss">Dismiss</button>
    </div>
  `;

    // 2. Dynamic Overdue & Reminder Alerts
    // Sort by Due Date first, then loop
    assignments
      .slice()
      .sort((a, b) => new Date(`${a.dueDate}T${a.dueTime}`) - new Date(`${b.dueDate}T${b.dueTime}`))
      .forEach((a) => {
        // Ignore assignments that are already done
        if (a.status === "Complete" || a.status === "Submitted") return;

        const due = new Date(`${a.dueDate}T${a.dueTime}`);
        const courseName = courses.find((c) => c.id === a.courseId)?.name || "Unknown Course";

        if (due < now) {
          // OVERDUE ALERT
          alertsHTML += `
        <div class="alert-card warning" style="margin-top: 15px;">
            <div class="alert-icon">🕒</div>
            <div class="alert-content">
                <h3 style="margin-top:0; color:#fff;">Overdue: ${escapeHtml(a.title)}</h3>
                <p style="color:#b0b0c0;">Due for ${escapeHtml(courseName)}. Submit as soon as possible for partial credit.</p>
                <span class="alert-time">Past Due</span>
            </div>
            <button class="action-btn view" data-edit-assignment="${a.id}">View Assignment</button>
        	</div>
		</div>
      `;
        } else if (due <= inWindow) {
          // REMINDER ALERT (For stuff due in < 24 hours)
          alertsHTML += `
        <div class="alert-card standard" style="margin-top: 15px;">
            <div class="alert-icon">📅</div>
            <div class="alert-content">
                <h3 style="margin-top:0; color:#fff;">Due Soon: ${escapeHtml(a.title)}</h3>
                <p style="color:#b0b0c0;">Due for ${escapeHtml(courseName)} on ${toDisplayDateTime(due)}.</p>
                <span class="alert-time">Upcoming</span>
            </div>
            <button class="action-btn view" data-edit-assignment="${a.id}">View Assignment</button>
        </div>
      `;
        }
      });

    notifList.innerHTML = alertsHTML;
  }

  // =============================
  // ICS Export/Import event listeners
  // =============================
  btnExportICS?.addEventListener("click", () => {
    const ics = buildICS();
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "studytrack-calendar.ics";
    document.body.appendChild(a);
    a.click();
    a.remove();

    URL.revokeObjectURL(url);
  });

  icsFileInput?.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const text = await file.text();
    const events = parseICS(text);

    // If no courses exist, make an "Imported" course so imported assignments have somewhere to go.
    let importedCourseId = courses.find((c) => c.name === "Imported")?.id || null;
    if (!importedCourseId) {
      importedCourseId = makeId();
      courses.push({
        id: importedCourseId,
        name: "Imported",
        instructor: "",
        term: "",
      });
    }

    events.forEach((ev) => {
      const start = fromICSDate(ev.DTSTART);
      const end = fromICSDate(ev.DTEND);
      const summary = ev.SUMMARY ? ev.SUMMARY.replace(/\\n/g, "\n") : "Imported Event";
      const uid = ev.UID || "";

      if (!start) return;

      // If it looks like one of ours, keep type:
      if (uid.includes("studytrack-session")) {
        const durationMin = end ? Math.max(15, Math.round((end - start) / 60000)) : 60;

        const startLocal = formatLocalDateTime(start);
        const endLocal = formatLocalDateTime(end || new Date(start.getTime() + 60 * 60000));

        studySessions.push({
          id: makeId(),
          rawTitle: summary,
          title: summary,
          courseId: null,
          start: startLocal,
          end: endLocal,
          notes: "(Imported from calendar)",
          type: "Imported",
          durationMin,
          status: "Planned",
        });
      } else {
        // Import as an "assignment-like" due event at the start time
        const yyyy = start.getFullYear();
        const mm = String(start.getMonth() + 1).padStart(2, "0");
        const dd = String(start.getDate()).padStart(2, "0");
        const hh = String(start.getHours()).padStart(2, "0");
        const mi = String(start.getMinutes()).padStart(2, "0");

        assignments.push({
          id: makeId(),
          title: summary,
          courseId: importedCourseId,
          dueDate: `${yyyy}-${mm}-${dd}`,
          dueTime: `${hh}:${mi}`,
          priority: "3",
          status: "Not Started",
          estHours: null,
        });
      }
    });

    // Update UI
    renderCourses();
    renderAssignments();
    renderSessions();
    renderDashboardLists();
    refreshDashboardCalendar();
    fixDashboardCalendarLayout();

    // allow importing same file again
    e.target.value = "";
  });

  // =============================
  // Edit starters (populate forms)
  // =============================
  function startEditCourse(courseId) {
    const c = courses.find((x) => x.id == courseId);
    if (!c || !courseForm) return;

    editingCourseId = c.id;
    courseModalTitle.textContent = "Edit Course";
    if (courseFormMsg) courseFormMsg.textContent = "";

    document.getElementById("courseName").value = c.name || "";
    document.getElementById("courseInstructor").value = c.instructor || "";
    document.getElementById("courseTerm").value = c.term || "";

    const submitBtn = courseForm.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.textContent = "Save Changes";

    document.getElementById("btnDeleteCourse").classList.remove("hidden");

    openModal("courseModal");
  }

  function startEditAssignment(assignmentId) {
    const a = assignments.find((x) => x.id == assignmentId);
    if (!a || !assignmentForm) return;

    editingAssignmentId = a.id;
    assignmentModalTitle.textContent = "Edit Assignment";
    if (assignmentFormMsg) assignmentFormMsg.textContent = "";

    document.getElementById("assignTitle").value = a.title || "";
    document.getElementById("assignCourse").value = a.courseId || "";
    document.getElementById("assignDueDate").value = a.dueDate || "";
    document.getElementById("assignDueTime").value = a.dueTime || "23:59";
    document.getElementById("assignPriority").value = String(a.priority ?? "3");
    document.getElementById("assignStatus").value = a.status || "Not Started";
    document.getElementById("assignEstHours").value = a.estHours ?? "";

    const submitBtn = assignmentForm.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.textContent = "Save Changes";

    document.getElementById("btnDeleteAssignment").classList.remove("hidden");

    openModal("assignmentModal");
  }

  function startEditSession(sessionId) {
    const s = studySessions.find((x) => x.id == sessionId);
    if (!s || !sessionForm) return;

    editingSessionId = s.id;
    sessionModalTitle.textContent = "Edit Study Session";
    if (sessionFormMsg) sessionFormMsg.textContent = "";

    const startDateObj = new Date(s.start);

    document.getElementById("sessionTitle").value = s.rawTitle || s.title || "";
    document.getElementById("sessionCourse").value = s.courseId || "";
    document.getElementById("sessionDate").value = formatLocalDateTime(startDateObj).slice(0, 10);
    document.getElementById("sessionStartTime").value = formatLocalDateTime(startDateObj).slice(11, 16);
    document.getElementById("sessionDuration").value = s.durationMin || 60;
    document.getElementById("sessionType").value = s.type || "Study";
    document.getElementById("sessionNotes").value = s.notes || "";

    const submitBtn = sessionForm.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.textContent = "Save Changes";

    document.getElementById("btnDeleteSession").classList.remove("hidden");

    openModal("sessionModal");
  }

  // =============================
  // Open modal buttons (new items)
  // =============================
  btnAddCourse?.addEventListener("click", () => {
    editingCourseId = null;
    courseModalTitle.textContent = "Add Course";
    if (courseFormMsg) courseFormMsg.textContent = "";
    courseForm?.reset();

    const submitBtn = courseForm?.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.textContent = "Save Course";

    document.getElementById("btnDeleteCourse").classList.add("hidden");

    openModal("courseModal");
  });

  btnAddAssignment?.addEventListener("click", () => {
    if (courses.length === 0) {
      alert("Add a course first so you can attach the assignment to it.");
      closeModal("assignmentModal");
      return;
    }

    editingAssignmentId = null;
    assignmentModalTitle.textContent = "Add Assignment";
    if (assignmentFormMsg) assignmentFormMsg.textContent = "";
    assignmentForm?.reset();

    document.getElementById("assignDueTime").value = "23:59";
    document.getElementById("assignPriority").value = "3";
    document.getElementById("assignStatus").value = "Not Started";

    const submitBtn = assignmentForm?.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.textContent = "Save Assignment";

    document.getElementById("btnDeleteAssignment").classList.add("hidden");

    openModal("assignmentModal");
  });

  btnAddSession?.addEventListener("click", () => {
    editingSessionId = null;
    sessionModalTitle.textContent = "Plan Study Session";
    if (sessionFormMsg) sessionFormMsg.textContent = "";
    sessionForm?.reset();

    const todayStr = formatLocalDateTime(new Date()).slice(0, 10);
    document.getElementById("sessionDate").value = todayStr;
    document.getElementById("sessionStartTime").value = "18:00";
    document.getElementById("sessionDuration").value = "60";
    document.getElementById("sessionType").value = "Study";

    const submitBtn = sessionForm?.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.textContent = "Save Session";

    document.getElementById("btnDeleteSession").classList.add("hidden");

    openModal("sessionModal");
  });

  // =============================
  // Form submits (create + edit)
  // =============================
  courseForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (courseFormMsg) courseFormMsg.textContent = "";

    const name = document.getElementById("courseName").value.trim();
    const instructor = document.getElementById("courseInstructor").value.trim();
    const term = document.getElementById("courseTerm").value.trim();

    if (!name) {
      if (courseFormMsg) courseFormMsg.textContent = "Course name is required.";
      return;
    }

    const currentUser= JSON.parse(
      localStorage.getItem("studytrack_user")
    );

    const courseData = { name, instructor, term, ownerId: currentUser.id};

    if (editingCourseId) {
      await fetch(`http://localhost:8080/api/courses/${editingCourseId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(courseData)
      });

      editingCourseId = null;
    } else {
      await fetch("http://localhost:8080/api/courses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(courseData)
      });
    }

    await loadCourses();
    await loadAssignments();
    await loadSessions();
    renderAssignments();
    renderSessions();
    renderCourses();
    renderCourseOptions();
    renderDashboardLists();
    refreshDashboardCalendar();
    fixDashboardCalendarLayout();
    closeModal("courseModal");
  });

  assignmentForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (assignmentFormMsg) assignmentFormMsg.textContent = "";

    const title = document.getElementById("assignTitle").value.trim();
    const courseId = document.getElementById("assignCourse").value;
    const dueDate = document.getElementById("assignDueDate").value;
    const dueTime = document.getElementById("assignDueTime").value;
    const priority = document.getElementById("assignPriority").value;
    const status = document.getElementById("assignStatus").value;
    const estHoursRaw = document.getElementById("assignEstHours").value;

    if (!title || !courseId || !dueDate || !dueTime) {
      if (assignmentFormMsg) assignmentFormMsg.textContent = "Please fill out title, course, due date, and due time.";
      return;
    }

    const currentUser = JSON.parse(
      localStorage.getItem("studytrack_user")
    );

    const payload = {
      title,
      course: { id: Number(courseId)},
      dueDate,
      dueTime,
      priority,
      status,
      estHours: estHoursRaw ? Number(estHoursRaw) : null,
      ownerId: currentUser.id
    };

    if(editingAssignmentId) {
      await fetch(`http://localhost:8080/api/assignments/${editingAssignmentId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      editingAssignmentId = null;

    } else {
      await fetch("http://localhost:8080/api/assignments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });
    }

    await loadAssignments();
    renderAssignments();
    renderDashboardLists();
    refreshDashboardCalendar();
    fixDashboardCalendarLayout();
    renderNotifications();
    closeModal("assignmentModal");
  });

  sessionForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (sessionFormMsg) sessionFormMsg.textContent = "";

    const rawTitle = document.getElementById("sessionTitle").value.trim();
    const courseId = document.getElementById("sessionCourse").value || null;
    const date = document.getElementById("sessionDate").value;
    const startTime = document.getElementById("sessionStartTime").value;
    const durationMin = Number(document.getElementById("sessionDuration").value);
    const type = document.getElementById("sessionType").value;
    const notes = document.getElementById("sessionNotes").value.trim();

    if (!rawTitle || !date || !startTime || !durationMin) {
      if (sessionFormMsg) sessionFormMsg.textContent = "Please fill out title, date, start time, and duration.";
      return;
    }

    const startDateObj = new Date(`${date}T${startTime}:00`);
    if (Number.isNaN(startDateObj.getTime())) {
      if (sessionFormMsg) sessionFormMsg.textContent = "Invalid date/time.";
      return;
    }

    const endDateObj = new Date(startDateObj);
    endDateObj.setMinutes(endDateObj.getMinutes() + durationMin);

    const start = formatLocalDateTime(startDateObj);
    const end = formatLocalDateTime(endDateObj);

    const currentUser = JSON.parse(
      localStorage.getItem("studytrack_user")
    );
    const payload = {
      rawTitle,
      title: `${type}: ${rawTitle}`,
      courseId,
      start,
      end,
      notes,
      type,
      durationMin,
      status: "Planned",
      ownerId: currentUser.id
    };

    if (editingSessionId) {
      await fetch(`http://localhost:8080/api/studysessions/${editingSessionId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      editingSessionId = null;
    } else {
      await fetch("http://localhost:8080/api/studysessions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });
    }
    await loadSessions();
    renderSessions();
    refreshDashboardCalendar();
    fixDashboardCalendarLayout();
    closeModal("sessionModal");
  });

  // =============================
  // Delegated click handlers (Edit/Complete)
  // =============================
  document.addEventListener("click", (e) => {
    const target = e.target;
    if (!(target instanceof HTMLElement)) return;

    const editCourseId = target.getAttribute("data-edit-course");
    if (editCourseId) return startEditCourse(editCourseId);

    const editAssignmentId = target.getAttribute("data-edit-assignment");
    if (editAssignmentId) return startEditAssignment(editAssignmentId);

    const editSessionId = target.getAttribute("data-edit-session");
    if (editSessionId) return startEditSession(editSessionId);

    const completeSessionId = target.getAttribute("data-complete-session");
    if (completeSessionId) {
      const idx = studySessions.findIndex((s) => s.id === completeSessionId);
      if (idx !== -1) {
        studySessions.splice(idx, 1);
        renderSessions();
        refreshDashboardCalendar();
        fixDashboardCalendarLayout();
      }
    }
  });

  // =============================
  // Initial renders
  // =============================
  renderCourses();
  renderAssignments();
  renderSessions();
  renderDashboardLists();
  renderNotifications();

  if (!appRoot.classList.contains("hidden")) {
    initDashboardCalendar();
    fixDashboardCalendarLayout();
  }

  // =============================
  // Theme Manager
  // =============================

  window.setTheme = function(themeName) {
    if (themeName === 'default') {
      document.documentElement.removeAttribute('data-theme');
    } else {
      document.documentElement.setAttribute('data-theme', themeName);
    }

    // Save to localStorage so it persists
    localStorage.setItem('studyTrackTheme', themeName);
  };

  // Automatically load the user's saved theme from localStorage when the app starts
  const savedUserTheme = localStorage.getItem('studyTrackTheme');
  if (savedUserTheme) {
    window.setTheme(savedUserTheme);
  }

  // =============================
  // Delete Buttons
  // =============================
  document.getElementById("btnDeleteCourse")?.addEventListener("click", async () => {
    if(!editingCourseId) return;

    if (confirm("Delete this course?")) {

      const response = await fetch(`http://localhost:8080/api/courses/${editingCourseId}`, {
        method: "DELETE"
    });
      if(!response.ok) {
        if(courseFormMsg) {
          courseFormMsg.textContent = "Active assignments or study sessions for course, cannot delete.";
        }
        return;
      }

      editingCourseId = null;

      await loadCourses();
      await loadAssignments();
      await loadSessions();

      // Update the screen
      renderCourses();
      renderCourseOptions();
      renderAssignments();
      renderSessions();
      renderDashboardLists();
      refreshDashboardCalendar();
      fixDashboardCalendarLayout();
      closeModal("courseModal");
    }
  });

  document.getElementById("btnDeleteAssignment")?.addEventListener("click", async () => {
    if(!editingAssignmentId) return;

    if (confirm("Are you sure you want to delete this assignment?")) {
      await fetch(`http://localhost:8080/api/assignments/${editingAssignmentId}`, {
        method: "DELETE"
      });

      editingAssignmentId = null;

      await loadAssignments();
      
      renderAssignments();
      renderDashboardLists();
      refreshDashboardCalendar();
      fixDashboardCalendarLayout();
      renderNotifications();
      closeModal("assignmentModal");
    }
  });

  document.getElementById("btnDeleteSession")?.addEventListener("click", async () => {
    if(!editingSessionId) return;

    if (confirm("Are you sure you want to delete this study session?")) {
      await fetch(`http://localhost:8080/api/studysessions/${editingSessionId}`, {
        method: "DELETE"
      });

      editingSessionId = null;

      await loadSessions();

      renderSessions();
      renderDashboardLists();
      refreshDashboardCalendar();
      fixDashboardCalendarLayout();
      closeModal("sessionModal");
    }
  });

});