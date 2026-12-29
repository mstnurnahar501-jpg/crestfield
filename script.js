/* ==========================================================================
   Crestfield Registrar — Standalone Vanilla JavaScript
   Pure ES6+ | Local Storage Persistence | Zero Dependencies
   ========================================================================== */
(function () {
  "use strict";

  const STORAGE_KEY = "crestfield_srs_students_v1";
  const META_KEY = "crestfield_srs_meta_v1";
  const VALID_STATUSES = ["Enrolled", "Pending", "On Leave", "Withdrawn"];
  const VALID_YEARS = ["Year 1", "Year 2", "Year 3", "Year 4", "Graduate"];
  const YEAR_ORDER = { "Year 1": 1, "Year 2": 2, "Year 3": 3, "Year 4": 4, Graduate: 5 };
  const PROGRAMS = [
    "Computer Science",
    "Electrical Engineering",
    "Business Administration",
    "Biology",
    "Architecture",
    "Economics",
    "Psychology",
    "Mechanical Engineering",
    "Graphic Design",
    "Undeclared",
  ];

  const COURSE_CATALOG = {
    "Computer Science": [
      { code: "CS-101", title: "Introduction to Programming", credits: 4 },
      { code: "CS-204", title: "Data Structures and Algorithms", credits: 4 },
      { code: "CS-240", title: "Computer Systems Organization", credits: 3 },
      { code: "CS-310", title: "Operating Systems", credits: 4 },
      { code: "CS-335", title: "Database Systems", credits: 3 },
    ],
    "Electrical Engineering": [
      { code: "EE-110", title: "Circuit Analysis I", credits: 4 },
      { code: "EE-215", title: "Signals and Systems", credits: 4 },
      { code: "EE-260", title: "Digital Logic Design", credits: 3 },
      { code: "EE-340", title: "Electromagnetics", credits: 3 },
    ],
    "Business Administration": [
      { code: "BUS-105", title: "Principles of Management", credits: 3 },
      { code: "ACC-201", title: "Financial Accounting", credits: 3 },
      { code: "FIN-240", title: "Corporate Finance", credits: 3 },
      { code: "MKT-220", title: "Marketing Strategy", credits: 3 },
    ],
    Biology: [
      { code: "BIO-102", title: "Cell Biology and Genetics", credits: 4 },
      { code: "BIO-210", title: "Molecular Biology", credits: 4 },
      { code: "CHM-115", title: "Organic Chemistry I", credits: 4 },
      { code: "BIO-305", title: "Ecology and Evolution", credits: 3 },
    ],
    Architecture: [
      { code: "ARC-101", title: "Architectural Design Studio I", credits: 5 },
      { code: "ARC-212", title: "Structural Systems", credits: 3 },
      { code: "ARC-230", title: "History of Modern Architecture", credits: 3 },
      { code: "ARC-315", title: "Environmental Building Design", credits: 4 },
    ],
    Economics: [
      { code: "ECN-101", title: "Principles of Microeconomics", credits: 3 },
      { code: "ECN-102", title: "Principles of Macroeconomics", credits: 3 },
      { code: "ECN-250", title: "Econometrics", credits: 4 },
      { code: "ECN-320", title: "International Trade Policy", credits: 3 },
    ],
    Psychology: [
      { code: "PSY-101", title: "Introduction to Psychology", credits: 3 },
      { code: "PSY-210", title: "Cognitive Psychology", credits: 3 },
      { code: "PSY-245", title: "Research Methods in Psychology", credits: 4 },
      { code: "PSY-318", title: "Developmental Psychology", credits: 3 },
    ],
    "Mechanical Engineering": [
      { code: "ME-120", title: "Engineering Statics", credits: 3 },
      { code: "ME-215", title: "Thermodynamics I", credits: 4 },
      { code: "ME-250", title: "Mechanics of Materials", credits: 3 },
      { code: "ME-330", title: "Fluid Dynamics", credits: 4 },
    ],
    "Graphic Design": [
      { code: "GD-104", title: "Typography Foundations", credits: 3 },
      { code: "GD-208", title: "Editorial and Print Layout", credits: 3 },
      { code: "GD-240", title: "Interactive Interface Design", credits: 4 },
      { code: "GD-312", title: "Visual Identity Systems", credits: 4 },
    ],
    Undeclared: [
      { code: "GEN-101", title: "Academic Writing Seminar", credits: 3 },
      { code: "MTH-110", title: "Calculus I", credits: 4 },
      { code: "STA-120", title: "Introduction to Statistics", credits: 3 },
      { code: "HIS-140", title: "Modern World History", credits: 3 },
    ],
  };

  const SHARED_ELECTIVES = [
    { code: "GEN-101", title: "Academic Writing Seminar", credits: 3 },
    { code: "MTH-110", title: "Calculus I", credits: 4 },
    { code: "STA-120", title: "Introduction to Statistics", credits: 3 },
  ];

  // =========================================================================
  // Application State
  // =========================================================================
  const state = {
    students: [],
    view: "directory",
    storageAvailable: true,
    filters: {
      search: "",
      status: "all",
      program: "all",
      year: "all",
      sort: "newest",
    },
    pagination: {
      page: 1,
      pageSize: 10,
    },
    selectedIds: new Set(),
    editingId: null,
    formCourses: [],
    formDirty: false,
    formTouched: false,
    drawerStudentId: null,
    pendingImport: null,
    confirmCallback: null,
    lastDeleted: null,
    lastFocusedElement: null,
  };

  // =========================================================================
  // Sample Seed Cohort (only inserted on very first visit or user request)
  // =========================================================================
  function createSampleStudents() {
    const now = Date.now();
    const day = 86400000;
    return [
      {
        id: "STU-2026-001",
        firstName: "Amara",
        lastName: "Okafor",
        dob: "2005-04-12",
        gender: "Female",
        email: "amara.okafor@crestfield.edu",
        phone: "+1 (503) 555-0142",
        address: "412 Maple Avenue, Apt 3B",
        city: "Portland",
        postalCode: "97205",
        program: "Computer Science",
        year: "Year 2",
        term: "Fall 2026",
        status: "Enrolled",
        gpa: 3.86,
        creditsEarned: 46,
        advisor: "Dr. Hannah Gallagher",
        courses: [
          { code: "CS-204", title: "Data Structures and Algorithms", credits: 4 },
          { code: "CS-240", title: "Computer Systems Organization", credits: 3 },
          { code: "STA-120", title: "Introduction to Statistics", credits: 3 },
        ],
        emergencyName: "Samuel Okafor",
        emergencyPhone: "+1 (503) 555-0198",
        notes: "Undergraduate teaching assistant for CS-101.",
        createdAt: new Date(now - 2 * day).toISOString(),
        updatedAt: new Date(now - 2 * day).toISOString(),
      },
      {
        id: "STU-2026-002",
        firstName: "Daniel",
        lastName: "Park",
        dob: "2004-09-23",
        gender: "Male",
        email: "daniel.park@crestfield.edu",
        phone: "+1 (503) 555-0167",
        address: "880 Cedar Ridge Road",
        city: "Beaverton",
        postalCode: "97006",
        program: "Electrical Engineering",
        year: "Year 3",
        term: "Fall 2026",
        status: "Enrolled",
        gpa: 3.62,
        creditsEarned: 78,
        advisor: "Prof. Raymond Ortiz",
        courses: [
          { code: "EE-215", title: "Signals and Systems", credits: 4 },
          { code: "EE-340", title: "Electromagnetics", credits: 3 },
          { code: "MTH-110", title: "Calculus I", credits: 4 },
        ],
        emergencyName: "Grace Park",
        emergencyPhone: "+1 (503) 555-0174",
        notes: "Approved for Robotics Lab evening access.",
        createdAt: new Date(now - 5 * day).toISOString(),
        updatedAt: new Date(now - 4 * day).toISOString(),
      },
      {
        id: "STU-2026-003",
        firstName: "Sofia",
        lastName: "Alvarez",
        dob: "2006-01-30",
        gender: "Female",
        email: "sofia.alvarez@crestfield.edu",
        phone: "+1 (503) 555-0129",
        address: "1945 Alder Street",
        city: "Eugene",
        postalCode: "97401",
        program: "Architecture",
        year: "Year 1",
        term: "Fall 2026",
        status: "Pending",
        gpa: 3.45,
        creditsEarned: 15,
        advisor: "Prof. Claire Bennett",
        courses: [
          { code: "ARC-101", title: "Architectural Design Studio I", credits: 5 },
          { code: "GEN-101", title: "Academic Writing Seminar", credits: 3 },
        ],
        emergencyName: "Mateo Alvarez",
        emergencyPhone: "+1 (503) 555-0183",
        notes: "Awaiting final immunization clearance before enrollment lock.",
        createdAt: new Date(now - 1 * day).toISOString(),
        updatedAt: new Date(now - 1 * day).toISOString(),
      },
      {
        id: "STU-2026-004",
        firstName: "Liam",
        lastName: "Henderson",
        dob: "2003-07-08",
        gender: "Male",
        email: "liam.henderson@crestfield.edu",
        phone: "+1 (503) 555-0155",
        address: "74 Harbor View Terrace",
        city: "Portland",
        postalCode: "97209",
        program: "Economics",
        year: "Year 4",
        term: "Fall 2026",
        status: "Enrolled",
        gpa: 3.74,
        creditsEarned: 108,
        advisor: "Dr. Miriam Chen",
        courses: [
          { code: "ECN-250", title: "Econometrics", credits: 4 },
          { code: "ECN-320", title: "International Trade Policy", credits: 3 },
          { code: "STA-120", title: "Introduction to Statistics", credits: 3 },
        ],
        emergencyName: "Katherine Henderson",
        emergencyPhone: "+1 (503) 555-0118",
        notes: "Senior thesis defense scheduled for Spring 2027.",
        createdAt: new Date(now - 9 * day).toISOString(),
        updatedAt: new Date(now - 6 * day).toISOString(),
      },
      {
        id: "STU-2026-005",
        firstName: "Nadia",
        lastName: "Haddad",
        dob: "2001-11-19",
        gender: "Female",
        email: "nadia.haddad@crestfield.edu",
        phone: "+1 (503) 555-0188",
        address: "230 Laurelhurst Lane",
        city: "Portland",
        postalCode: "97232",
        program: "Biology",
        year: "Graduate",
        term: "Fall 2026",
        status: "Enrolled",
        gpa: 3.94,
        creditsEarned: 36,
        advisor: "Dr. Kenneth Brooks",
        courses: [
          { code: "BIO-210", title: "Molecular Biology", credits: 4 },
          { code: "BIO-305", title: "Ecology and Evolution", credits: 3 },
        ],
        emergencyName: "Tariq Haddad",
        emergencyPhone: "+1 (503) 555-0133",
        notes: "Graduate research fellow in Cellular Imaging.",
        createdAt: new Date(now - 12 * day).toISOString(),
        updatedAt: new Date(now - 3 * day).toISOString(),
      },
      {
        id: "STU-2026-006",
        firstName: "Owen",
        lastName: "McAllister",
        dob: "2004-03-04",
        gender: "Male",
        email: "owen.mcallister@crestfield.edu",
        phone: "+1 (503) 555-0171",
        address: "615 Birchwood Drive",
        city: "Lake Oswego",
        postalCode: "97034",
        program: "Business Administration",
        year: "Year 3",
        term: "Fall 2026",
        status: "On Leave",
        gpa: 3.21,
        creditsEarned: 62,
        advisor: "Prof. Denise Patel",
        courses: [
          { code: "FIN-240", title: "Corporate Finance", credits: 3 },
        ],
        emergencyName: "Fiona McAllister",
        emergencyPhone: "+1 (503) 555-0149",
        notes: "Medical leave approved through end of Fall 2026.",
        createdAt: new Date(now - 16 * day).toISOString(),
        updatedAt: new Date(now - 10 * day).toISOString(),
      },
      {
        id: "STU-2026-007",
        firstName: "Priya",
        lastName: "Nair",
        dob: "2005-08-27",
        gender: "Female",
        email: "priya.nair@crestfield.edu",
        phone: "+1 (503) 555-0160",
        address: "1120 Oak Street, Unit 204",
        city: "Salem",
        postalCode: "97301",
        program: "Computer Science",
        year: "Year 2",
        term: "Fall 2026",
        status: "Pending",
        gpa: 3.58,
        creditsEarned: 42,
        advisor: "Dr. Hannah Gallagher",
        courses: [
          { code: "CS-204", title: "Data Structures and Algorithms", credits: 4 },
          { code: "CS-335", title: "Database Systems", credits: 3 },
        ],
        emergencyName: "Arjun Nair",
        emergencyPhone: "+1 (503) 555-0124",
        notes: "Transfer transcript evaluation in progress.",
        createdAt: new Date(now - 3 * day).toISOString(),
        updatedAt: new Date(now - 3 * day).toISOString(),
      },
      {
        id: "STU-2026-008",
        firstName: "Jonas",
        lastName: "Lindholm",
        dob: "2003-12-15",
        gender: "Male",
        email: "jonas.lindholm@crestfield.edu",
        phone: "+1 (503) 555-0192",
        address: "508 Spruce Court",
        city: "Vancouver",
        postalCode: "98660",
        program: "Graphic Design",
        year: "Year 4",
        term: "Fall 2025",
        status: "Withdrawn",
        gpa: 2.95,
        creditsEarned: 92,
        advisor: "Prof. Tessa Kowalski",
        courses: [],
        emergencyName: "Ingrid Lindholm",
        emergencyPhone: "+1 (503) 555-0107",
        notes: "Transferred out to pursue industrial design abroad.",
        createdAt: new Date(now - 24 * day).toISOString(),
        updatedAt: new Date(now - 14 * day).toISOString(),
      },
    ];
  }

  // =========================================================================
  // DOM Helpers (Safe escaping & lookup)
  // =========================================================================
  const $ = (id) => document.getElementById(id);

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function statusClass(status) {
    switch (status) {
      case "Enrolled":
        return "status-enrolled";
      case "Pending":
        return "status-pending";
      case "On Leave":
        return "status-on-leave";
      case "Withdrawn":
        return "status-withdrawn";
      default:
        return "status-on-leave";
    }
  }

  function getInitials(firstName, lastName) {
    const f = (firstName || "").trim().charAt(0).toUpperCase();
    const l = (lastName || "").trim().charAt(0).toUpperCase();
    return (f + l) || "ST";
  }

  function formatDate(iso) {
    if (!iso) return "—";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }

  function formatDob(ymd) {
    if (!ymd) return "—";
    const parts = ymd.split("-");
    if (parts.length !== 3) return ymd;
    const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    if (Number.isNaN(d.getTime())) return ymd;
    return d.toLocaleDateString(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }

  function termCredits(student) {
    if (!Array.isArray(student.courses)) return 0;
    return student.courses.reduce((sum, c) => sum + (Number(c.credits) || 0), 0);
  }

  // =========================================================================
  // Local Storage Layer
  // =========================================================================
  function testStorage() {
    try {
      const k = "__crestfield_test__";
      window.localStorage.setItem(k, "1");
      window.localStorage.removeItem(k);
      return true;
    } catch {
      return false;
    }
  }

  function showStorageAlert(msg) {
    const el = $("storage-alert");
    if (!el) return;
    if (!msg) {
      el.hidden = true;
      el.textContent = "";
    } else {
      el.hidden = false;
      el.textContent = msg;
    }
  }

  function loadData() {
    state.storageAvailable = testStorage();
    if (!state.storageAvailable) {
      showStorageAlert(
        "Browser Local Storage is unavailable or blocked. Changes made in this session cannot persist after closing the page."
      );
      state.students = createSampleStudents();
      return;
    }

    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const metaRaw = window.localStorage.getItem(META_KEY);
      const meta = metaRaw ? JSON.parse(metaRaw) : null;

      if (raw === null && (!meta || !meta.initialized)) {
        state.students = createSampleStudents();
        saveData();
        window.localStorage.setItem(META_KEY, JSON.stringify({ initialized: true, version: 1 }));
        return;
      }

      const parsed = raw ? JSON.parse(raw) : [];
      state.students = Array.isArray(parsed)
        ? parsed.map(normalizeStudent).filter(Boolean)
        : [];
    } catch {
      showStorageAlert("Stored data could not be read cleanly. Starting with an empty directory.");
      state.students = [];
    }
  }

  function saveData() {
    if (!state.storageAvailable) return false;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.students));
      window.localStorage.setItem(
        META_KEY,
        JSON.stringify({ initialized: true, version: 1, updatedAt: new Date().toISOString() })
      );
      showStorageAlert("");
      return true;
    } catch (err) {
      const isQuota = err && (err.name === "QuotaExceededError" || err.code === 22);
      showStorageAlert(
        isQuota
          ? "Local Storage is full. Export a JSON backup and remove unneeded records to save changes."
          : "Unable to save changes to browser Local Storage."
      );
      return false;
    }
  }

  function normalizeStudent(raw) {
    if (!raw || typeof raw !== "object") return null;
    const firstName = String(raw.firstName || "").trim();
    const lastName = String(raw.lastName || "").trim();
    const id = String(raw.id || "").trim().toUpperCase();
    const email = String(raw.email || "").trim().toLowerCase();
    if (!id || !firstName || !lastName || !email) return null;

    const gpaNum =
      raw.gpa === "" || raw.gpa === null || raw.gpa === undefined
        ? null
        : Number(raw.gpa);
    const creditsNum =
      raw.creditsEarned === "" || raw.creditsEarned === null || raw.creditsEarned === undefined
        ? 0
        : Math.max(0, Math.min(180, Math.round(Number(raw.creditsEarned) || 0)));

    const courses = Array.isArray(raw.courses)
      ? raw.courses
          .filter((c) => c && c.code && c.title)
          .map((c) => ({
            code: String(c.code).trim().toUpperCase().slice(0, 16),
            title: String(c.title).trim().slice(0, 80),
            credits: Math.max(1, Math.min(6, Math.round(Number(c.credits) || 3))),
          }))
      : [];

    const status = VALID_STATUSES.includes(raw.status) ? raw.status : "Pending";
    const year = VALID_YEARS.includes(raw.year) ? raw.year : "Year 1";
    const program = String(raw.program || "Undeclared").trim() || "Undeclared";

    return {
      id,
      firstName,
      lastName,
      dob: String(raw.dob || "").trim(),
      gender: String(raw.gender || "Prefer not to say").trim(),
      email,
      phone: String(raw.phone || "").trim(),
      address: String(raw.address || "").trim(),
      city: String(raw.city || "").trim(),
      postalCode: String(raw.postalCode || "").trim(),
      program,
      year,
      term: String(raw.term || "Fall 2026").trim(),
      status,
      gpa:
        gpaNum !== null && !Number.isNaN(gpaNum)
          ? Math.max(0, Math.min(4, Number(gpaNum.toFixed(2))))
          : null,
      creditsEarned: creditsNum,
      advisor: String(raw.advisor || "").trim(),
      courses,
      emergencyName: String(raw.emergencyName || "").trim(),
      emergencyPhone: String(raw.emergencyPhone || "").trim(),
      notes: String(raw.notes || "").trim(),
      createdAt: raw.createdAt || new Date().toISOString(),
      updatedAt: raw.updatedAt || new Date().toISOString(),
    };
  }

  function generateStudentId() {
    const year = new Date().getFullYear();
    const prefix = `STU-${year}-`;
    let maxSeq = 0;
    state.students.forEach((s) => {
      if (s.id.startsWith(prefix)) {
        const tail = parseInt(s.id.slice(prefix.length), 10);
        if (!Number.isNaN(tail) && tail > maxSeq) maxSeq = tail;
      }
    });
    let next = maxSeq + 1;
    let candidate = `${prefix}${String(next).padStart(3, "0")}`;
    const existing = new Set(state.students.map((s) => s.id.toUpperCase()));
    while (existing.has(candidate)) {
      next += 1;
      candidate = `${prefix}${String(next).padStart(3, "0")}`;
    }
    return candidate;
  }

  // =========================================================================
  // Filtering & Sorting
  // =========================================================================
  function getFilteredStudents() {
    const { search, status, program, year, sort } = state.filters;
    const q = search.trim().toLowerCase();

    const filtered = state.students.filter((s) => {
      if (status !== "all" && s.status !== status) return false;
      if (program !== "all" && s.program !== program) return false;
      if (year !== "all" && s.year !== year) return false;
      if (q) {
        const fullName = `${s.firstName} ${s.lastName}`.toLowerCase();
        const courseText = (s.courses || [])
          .map((c) => `${c.code} ${c.title}`.toLowerCase())
          .join(" ");
        const haystack = `${fullName} ${s.id} ${s.email} ${s.phone} ${s.program} ${s.advisor} ${courseText}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    const dirSort = sort || "newest";
    filtered.sort((a, b) => {
      switch (dirSort) {
        case "name-asc":
          return `${a.lastName} ${a.firstName}`.localeCompare(`${b.lastName} ${b.firstName}`);
        case "name-desc":
          return `${b.lastName} ${b.firstName}`.localeCompare(`${a.lastName} ${a.firstName}`);
        case "id-asc":
          return a.id.localeCompare(b.id);
        case "id-desc":
          return b.id.localeCompare(a.id);
        case "program-asc":
          return a.program.localeCompare(b.program) || a.lastName.localeCompare(b.lastName);
        case "program-desc":
          return b.program.localeCompare(a.program) || a.lastName.localeCompare(b.lastName);
        case "credits-desc":
          return b.creditsEarned - a.creditsEarned;
        case "credits-asc":
          return a.creditsEarned - b.creditsEarned;
        case "gpa-desc":
          return (b.gpa ?? -1) - (a.gpa ?? -1);
        case "gpa-asc":
          return (a.gpa ?? 99) - (b.gpa ?? 99);
        case "year-asc":
          return (YEAR_ORDER[a.year] || 99) - (YEAR_ORDER[b.year] || 99);
        case "status-asc":
          return a.status.localeCompare(b.status);
        case "status-desc":
          return b.status.localeCompare(a.status);
        case "newest":
        default:
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });

    return filtered;
  }

  // =========================================================================
  // View Navigation
  // =========================================================================
  function switchView(viewName, options = {}) {
    if (state.view === "register" && viewName !== "register" && state.formDirty && !options.skipDirtyCheck) {
      openConfirm({
        title: "Discard unsaved changes?",
        message: "You have unsaved edits on this registration form. Leaving now will discard those changes.",
        confirmLabel: "Discard Changes",
        onConfirm: () => {
          state.formDirty = false;
          switchView(viewName, { ...options, skipDirtyCheck: true });
        },
      });
      return;
    }

    state.view = viewName;
    ["directory", "register", "summary", "backup"].forEach((name) => {
      const section = $(`view-${name}`);
      if (section) section.hidden = name !== viewName;
    });

    document.querySelectorAll("[data-nav]").forEach((btn) => {
      const active = btn.getAttribute("data-nav") === viewName;
      btn.classList.toggle("is-active", active);
      if (active) {
        btn.setAttribute("aria-current", "page");
      } else {
        btn.removeAttribute("aria-current");
      }
    });

    if (viewName === "directory") {
      renderDirectory();
    } else if (viewName === "register") {
      if (!options.keepForm) {
        initRegistrationForm(options.editId || null);
      }
    } else if (viewName === "summary") {
      renderSummary();
    } else if (viewName === "backup") {
      renderBackupView();
    }

    window.scrollTo({ top: 0, behavior: "auto" });
  }

  // =========================================================================
  // Render: Shared Selects & Footer
  // =========================================================================
  function populateProgramSelects() {
    const filterProgram = $("filter-program");
    const formProgram = $("program");
    const currentFilter = filterProgram.value;

    // Collect catalog + any custom programs present in stored students
    const allPrograms = Array.from(
      new Set([...PROGRAMS, ...state.students.map((s) => s.program).filter(Boolean)])
    ).sort((a, b) => a.localeCompare(b));

    filterProgram.innerHTML =
      '<option value="all">All Programs</option>' +
      allPrograms.map((p) => `<option value="${escapeHtml(p)}">${escapeHtml(p)}</option>`).join("");
    if (allPrograms.includes(currentFilter)) {
      filterProgram.value = currentFilter;
    } else {
      filterProgram.value = "all";
      state.filters.program = "all";
    }

    const currentFormProgram = formProgram.value;
    formProgram.innerHTML =
      '<option value="">Select a program…</option>' +
      PROGRAMS.map((p) => `<option value="${escapeHtml(p)}">${escapeHtml(p)}</option>`).join("");
    if (PROGRAMS.includes(currentFormProgram)) {
      formProgram.value = currentFormProgram;
    }
  }

  function updateFooterCount() {
    const n = state.students.length;
    $("footer-count").textContent = `${n} student ${n === 1 ? "record" : "records"}`;
  }

  // =========================================================================
  // Render: Directory View
  // =========================================================================
  function renderDirectory() {
    populateProgramSelects();
    updateFooterCount();

    // Update KPI Strip & Status Tab Counts
    const total = state.students.length;
    const statusCounts = { Enrolled: 0, Pending: 0, "On Leave": 0, Withdrawn: 0 };
    let gpaSum = 0;
    let gpaCount = 0;

    state.students.forEach((s) => {
      if (statusCounts[s.status] !== undefined) statusCounts[s.status] += 1;
      if (typeof s.gpa === "number" && !Number.isNaN(s.gpa)) {
        gpaSum += s.gpa;
        gpaCount += 1;
      }
    });

    $("kpi-total").textContent = String(total);
    $("kpi-total-note").textContent =
      total === 0 ? "No records yet" : `${new Set(state.students.map((s) => s.program)).size} programs`;
    $("kpi-enrolled").textContent = String(statusCounts.Enrolled);
    const enrolledPct = total > 0 ? Math.round((statusCounts.Enrolled / total) * 100) : 0;
    $("kpi-enrolled-note").textContent = `${enrolledPct}% of directory`;
    $("kpi-pending").textContent = String(statusCounts.Pending);
    $("kpi-pending-note").textContent =
      statusCounts.Pending === 0 ? "All caught up" : "Awaiting confirmation";
    $("kpi-gpa").textContent = gpaCount > 0 ? (gpaSum / gpaCount).toFixed(2) : "—";
    $("kpi-gpa-note").textContent = gpaCount > 0 ? `${gpaCount} graded records` : "4.00 scale";

    $("count-all").textContent = String(total);
    $("count-enrolled").textContent = String(statusCounts.Enrolled);
    $("count-pending").textContent = String(statusCounts.Pending);
    $("count-onleave").textContent = String(statusCounts["On Leave"]);
    $("count-withdrawn").textContent = String(statusCounts.Withdrawn);

    // Sync status tab visual state
    document.querySelectorAll("[data-status-filter]").forEach((btn) => {
      const isMatch = btn.getAttribute("data-status-filter") === state.filters.status;
      btn.classList.toggle("is-active", isMatch);
      btn.setAttribute("aria-selected", isMatch ? "true" : "false");
    });

    // Search clear button & Reset button visibility
    $("search-clear-btn").hidden = !state.filters.search;
    const hasActiveFilter =
      Boolean(state.filters.search.trim()) ||
      state.filters.status !== "all" ||
      state.filters.program !== "all" ||
      state.filters.year !== "all";
    $("reset-filters-btn").hidden = !hasActiveFilter;

    // Sort indicators in headers
    document.querySelectorAll(".sort-btn").forEach((btn) => {
      const key = btn.getAttribute("data-sort");
      const ind = btn.querySelector(".sort-indicator");
      if (!ind) return;
      if (state.filters.sort === `${key}-asc`) ind.textContent = "▲";
      else if (state.filters.sort === `${key}-desc`) ind.textContent = "▼";
      else ind.textContent = "";
    });

    // Filter & paginate
    const filtered = getFilteredStudents();
    const { pageSize } = state.pagination;
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    if (state.pagination.page > totalPages) state.pagination.page = totalPages;
    const page = state.pagination.page;
    const startIdx = (page - 1) * pageSize;
    const pageRows = filtered.slice(startIdx, startIdx + pageSize);

    // Print meta line
    $("print-meta").textContent = `Generated ${new Date().toLocaleDateString()} · ${filtered.length} student record${filtered.length === 1 ? "" : "s"}`;

    // Clean stale selection IDs
    const existingIds = new Set(state.students.map((s) => s.id));
    state.selectedIds.forEach((id) => {
      if (!existingIds.has(id)) state.selectedIds.delete(id);
    });

    const tbody = $("student-tbody");
    const tableWrap = $("table-wrap");
    const emptyState = $("empty-state");
    const paginationBar = $("pagination-bar");

    if (filtered.length === 0) {
      tbody.innerHTML = "";
      tableWrap.hidden = true;
      paginationBar.hidden = true;
      emptyState.hidden = false;

      if (total === 0) {
        $("empty-title").textContent = "No students registered yet";
        $("empty-text").textContent =
          "Add your first student record to start tracking enrollments, or load the sample cohort to explore features.";
        $("empty-actions").innerHTML = `
          <button type="button" class="btn btn-primary" id="empty-register-btn">Register First Student</button>
          <button type="button" class="btn btn-secondary" id="empty-sample-btn">Load Sample Data</button>
        `;
        $("empty-register-btn").addEventListener("click", () => switchView("register"));
        $("empty-sample-btn").addEventListener("click", loadSampleData);
      } else {
        $("empty-title").textContent = "No matching student records";
        $("empty-text").textContent =
          "No students match the current search and filter selections. Clear filters to view the full directory.";
        $("empty-actions").innerHTML = `
          <button type="button" class="btn btn-secondary" id="empty-reset-btn">Clear Filters</button>
        `;
        $("empty-reset-btn").addEventListener("click", resetFilters);
      }
    } else {
      tableWrap.hidden = false;
      emptyState.hidden = true;
      paginationBar.hidden = false;

      tbody.innerHTML = pageRows
        .map((s) => {
          const checked = state.selectedIds.has(s.id);
          const gpaDisplay = s.gpa !== null ? s.gpa.toFixed(2) : "—";
          const safeId = escapeHtml(s.id);
          const fullName = escapeHtml(`${s.firstName} ${s.lastName}`);
          return `
            <tr data-row-id="${safeId}" class="${checked ? "is-selected" : ""}">
              <td class="col-check">
                <input
                  type="checkbox"
                  class="row-checkbox"
                  data-id="${safeId}"
                  ${checked ? "checked" : ""}
                  aria-label="Select ${fullName}"
                />
              </td>
              <td class="col-id">
                <span class="student-id-text">${safeId}</span>
              </td>
              <td class="col-student">
                <button type="button" class="student-name-btn" data-action="view" data-id="${safeId}">${fullName}</button>
                <span class="cell-secondary">${escapeHtml(s.email)}</span>
              </td>
              <td class="col-program">
                <span>${escapeHtml(s.program)}</span>
                <span class="meta-sep" aria-hidden="true">·</span>
                <span>${escapeHtml(s.year)}</span>
                <span class="cell-secondary">${escapeHtml(s.term)}${s.courses.length ? ` · ${s.courses.length} course${s.courses.length === 1 ? "" : "s"}` : ""}</span>
              </td>
              <td class="col-num tabular-nums">${s.creditsEarned}</td>
              <td class="col-num tabular-nums">${gpaDisplay}</td>
              <td class="col-status">
                <span class="status-label ${statusClass(s.status)}">${escapeHtml(s.status)}</span>
              </td>
              <td class="col-actions">
                <div class="row-actions">
                  <button type="button" class="icon-btn" data-action="view" data-id="${safeId}" aria-label="View ${fullName}" title="View details">
                    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <path d="M1.5 8s2.4-4.5 6.5-4.5S14.5 8 14.5 8s-2.4 4.5-6.5 4.5S1.5 8 1.5 8Z" stroke="currentColor" stroke-width="1.4" />
                      <circle cx="8" cy="8" r="2" stroke="currentColor" stroke-width="1.4" />
                    </svg>
                  </button>
                  <button type="button" class="icon-btn" data-action="edit" data-id="${safeId}" aria-label="Edit ${fullName}" title="Edit record">
                    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <path d="M11.3 2.7a1.5 1.5 0 0 1 2.1 2.1L5.8 12.4l-2.9.7.7-2.9 7.7-7.5Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" />
                    </svg>
                  </button>
                  <button type="button" class="icon-btn is-danger" data-action="delete" data-id="${safeId}" aria-label="Delete ${fullName}" title="Delete record">
                    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <path d="M2.5 4h11M6 4V2.8c0-.44.36-.8.8-.8h2.4c.44 0 .8.36.8.8V4m1.8 0-.6 9a1.2 1.2 0 0 1-1.2 1H6a1.2 1.2 0 0 1-1.2-1L4.2 4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                  </button>
                </div>
              </td>
            </tr>
          `;
        })
        .join("");

      const endIdx = Math.min(startIdx + pageSize, filtered.length);
      $("pagination-info").textContent = `Showing ${startIdx + 1}–${endIdx} of ${filtered.length}`;
      $("page-indicator").textContent = `${page} / ${totalPages}`;
      $("prev-page-btn").disabled = page <= 1;
      $("next-page-btn").disabled = page >= totalPages;
    }

    // Select-all header checkbox state
    const selectAll = $("select-all-checkbox");
    const pageSelectedCount = pageRows.filter((s) => state.selectedIds.has(s.id)).length;
    selectAll.checked = pageRows.length > 0 && pageSelectedCount === pageRows.length;
    selectAll.indeterminate = pageSelectedCount > 0 && pageSelectedCount < pageRows.length;

    // Bulk bar visibility
    const selCount = state.selectedIds.size;
    $("bulk-bar").hidden = selCount === 0;
    $("bulk-count").textContent = `${selCount} selected`;
  }

  function resetFilters() {
    state.filters = {
      search: "",
      status: "all",
      program: "all",
      year: "all",
      sort: "newest",
    };
    state.pagination.page = 1;
    $("search-input").value = "";
    $("filter-program").value = "all";
    $("filter-year").value = "all";
    $("sort-select").value = "newest";
    renderDirectory();
  }

  // =========================================================================
  // Registration / Edit Form
  // =========================================================================
  function initRegistrationForm(editId) {
    populateProgramSelects();
    clearFormErrors();
    state.formTouched = false;
    state.formDirty = false;
    $("dirty-indicator").hidden = true;
    $("custom-course-code").value = "";
    $("custom-course-title").value = "";
    $("custom-course-credits").value = "3";

    const form = $("student-form");

    if (editId) {
      const student = state.students.find((s) => s.id === editId);
      if (!student) {
        initRegistrationForm(null);
        return;
      }
      state.editingId = student.id;
      $("register-heading").textContent = "Edit Student Record";
      $("register-subtitle").textContent = `Updating record ${student.id} — ${student.firstName} ${student.lastName}.`;
      $("form-submit-btn").textContent = "Update Student";
      $("form-save-another-btn").hidden = true;
      $("regenerate-id-btn").hidden = true;

      $("first-name").value = student.firstName;
      $("last-name").value = student.lastName;
      $("dob").value = student.dob;
      $("gender").value = student.gender || "Prefer not to say";
      $("email").value = student.email;
      $("phone").value = student.phone;
      $("address").value = student.address || "";
      $("city").value = student.city || "";
      $("postal-code").value = student.postalCode || "";
      $("student-id").value = student.id;

      // Ensure custom program appears if editing an imported record
      const progSelect = $("program");
      if (!Array.from(progSelect.options).some((opt) => opt.value === student.program)) {
        const opt = document.createElement("option");
        opt.value = student.program;
        opt.textContent = student.program;
        progSelect.appendChild(opt);
      }
      progSelect.value = student.program;

      $("academic-year").value = student.year;
      $("term").value = student.term;
      $("status").value = student.status;
      $("gpa").value = student.gpa !== null ? String(student.gpa) : "";
      $("credits-earned").value = student.creditsEarned !== undefined ? String(student.creditsEarned) : "";
      $("advisor").value = student.advisor || "";
      $("emergency-name").value = student.emergencyName || "";
      $("emergency-phone").value = student.emergencyPhone || "";
      $("notes").value = student.notes || "";

      state.formCourses = (student.courses || []).map((c) => ({ ...c }));
    } else {
      state.editingId = null;
      form.reset();
      $("register-heading").textContent = "Register New Student";
      $("register-subtitle").textContent =
        "Complete the required fields marked with an asterisk to add a new record to the local directory.";
      $("form-submit-btn").textContent = "Save Student";
      $("form-save-another-btn").hidden = false;
      $("regenerate-id-btn").hidden = false;

      $("student-id").value = generateStudentId();
      $("academic-year").value = "Year 1";
      $("term").value = "Fall 2026";
      $("status").value = "Enrolled";
      $("gender").value = "Prefer not to say";
      state.formCourses = [];
    }

    updateCourseCatalogOptions();
    renderFormCourses();
  }

  function updateCourseCatalogOptions() {
    const program = $("program").value || "Undeclared";
    const select = $("course-catalog-select");
    const progCourses = COURSE_CATALOG[program] || [];
    const seen = new Set();
    const merged = [];

    [...progCourses, ...SHARED_ELECTIVES].forEach((c) => {
      if (!seen.has(c.code)) {
        seen.add(c.code);
        merged.push(c);
      }
    });

    select.innerHTML =
      '<option value="">Choose a course to add…</option>' +
      merged
        .map(
          (c) =>
            `<option value="${escapeHtml(c.code)}" data-title="${escapeHtml(c.title)}" data-credits="${c.credits}">${escapeHtml(c.code)} — ${escapeHtml(c.title)} (${c.credits} cr)</option>`
        )
        .join("");
  }

  function renderFormCourses() {
    const list = $("registered-courses-list");
    const totalCredits = state.formCourses.reduce((sum, c) => sum + (Number(c.credits) || 0), 0);
    $("form-total-credits").textContent = `${totalCredits} term ${totalCredits === 1 ? "credit" : "credits"}`;

    if (state.formCourses.length === 0) {
      list.innerHTML = '<div class="course-empty">No courses added for this term yet.</div>';
      return;
    }

    list.innerHTML = state.formCourses
      .map(
        (c, idx) => `
          <div class="course-row">
            <div class="course-row-info">
              <span class="course-code">${escapeHtml(c.code)}</span>
              <span class="course-title">${escapeHtml(c.title)}</span>
              <span class="course-credits tabular-nums">${c.credits} ${c.credits === 1 ? "credit" : "credits"}</span>
            </div>
            <button
              type="button"
              class="icon-btn is-danger"
              data-remove-course="${idx}"
              aria-label="Remove ${escapeHtml(c.code)}"
              title="Remove course"
            >
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="m4 4 8 8m0-8-8 8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
              </svg>
            </button>
          </div>
        `
      )
      .join("");
  }

  function addCourseToForm(code, title, credits) {
    const errEl = $("err-course");
    errEl.textContent = "";
    const cleanCode = String(code || "").trim().toUpperCase();
    const cleanTitle = String(title || "").trim();
    const cleanCredits = Math.round(Number(credits));

    if (!cleanCode || !cleanTitle) {
      errEl.textContent = "Enter both a course code and title.";
      return false;
    }
    if (!/^[A-Z]{2,5}-?[0-9]{2,4}[A-Z]?$/.test(cleanCode)) {
      errEl.textContent = "Use a valid course code format such as CS-310.";
      return false;
    }
    if (Number.isNaN(cleanCredits) || cleanCredits < 1 || cleanCredits > 6) {
      errEl.textContent = "Course credits must be between 1 and 6.";
      return false;
    }
    if (state.formCourses.some((c) => c.code === cleanCode)) {
      errEl.textContent = `${cleanCode} is already in this student's registered courses.`;
      return false;
    }
    const currentTotal = state.formCourses.reduce((sum, c) => sum + c.credits, 0);
    if (currentTotal + cleanCredits > 24) {
      errEl.textContent = "Term course load cannot exceed 24 credits.";
      return false;
    }

    state.formCourses.push({ code: cleanCode, title: cleanTitle, credits: cleanCredits });
    markFormDirty();
    renderFormCourses();
    return true;
  }

  function markFormDirty() {
    state.formDirty = true;
    $("dirty-indicator").hidden = false;
  }

  function clearFormErrors() {
    $("form-error-summary").hidden = true;
    $("form-error-summary").textContent = "";
    $("err-course").textContent = "";
    ["firstName", "lastName", "dob", "email", "phone", "id", "program", "gpa", "creditsEarned"].forEach(
      (field) => {
        const err = $(`err-${field}`);
        if (err) err.textContent = "";
      }
    );
    document.querySelectorAll("#student-form [aria-invalid]").forEach((el) => {
      el.removeAttribute("aria-invalid");
    });
  }

  function setFieldError(errKey, inputId, message) {
    const errEl = $(`err-${errKey}`);
    const inputEl = $(inputId);
    if (errEl) errEl.textContent = message;
    if (inputEl) {
      if (message) {
        inputEl.setAttribute("aria-invalid", "true");
        inputEl.setAttribute("aria-describedby", `err-${errKey}`);
      } else {
        inputEl.removeAttribute("aria-invalid");
      }
    }
  }

  function validateForm() {
    clearFormErrors();
    const errors = [];

    const firstName = $("first-name").value.trim();
    const lastName = $("last-name").value.trim();
    const dob = $("dob").value.trim();
    const email = $("email").value.trim().toLowerCase();
    const phone = $("phone").value.trim();
    const id = $("student-id").value.trim().toUpperCase();
    const program = $("program").value.trim();
    const gpaRaw = $("gpa").value.trim();
    const creditsRaw = $("credits-earned").value.trim();

    if (!firstName) {
      errors.push({ key: "firstName", inputId: "first-name", msg: "First name is required." });
    }
    if (!lastName) {
      errors.push({ key: "lastName", inputId: "last-name", msg: "Last name is required." });
    }
    if (!dob) {
      errors.push({ key: "dob", inputId: "dob", msg: "Date of birth is required." });
    } else {
      const dobDate = new Date(dob);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const ageYears = (today.getTime() - dobDate.getTime()) / (365.25 * 86400000);
      if (Number.isNaN(dobDate.getTime()) || dobDate > today) {
        errors.push({ key: "dob", inputId: "dob", msg: "Date of birth must be in the past." });
      } else if (ageYears < 13 || ageYears > 110) {
        errors.push({ key: "dob", inputId: "dob", msg: "Student age must be between 13 and 110 years." });
      }
    }

    if (!email) {
      errors.push({ key: "email", inputId: "email", msg: "Email address is required." });
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      errors.push({ key: "email", inputId: "email", msg: "Enter a valid email address." });
    } else {
      const dupEmail = state.students.find(
        (s) => s.email.toLowerCase() === email && s.id !== state.editingId
      );
      if (dupEmail) {
        errors.push({
          key: "email",
          inputId: "email",
          msg: `This email is already assigned to ${dupEmail.id}.`,
        });
      }
    }

    const digits = phone.replace(/\D/g, "");
    if (!phone) {
      errors.push({ key: "phone", inputId: "phone", msg: "Phone number is required." });
    } else if (digits.length < 7 || digits.length > 15) {
      errors.push({ key: "phone", inputId: "phone", msg: "Enter a valid phone number (7–15 digits)." });
    }

    if (!id) {
      errors.push({ key: "id", inputId: "student-id", msg: "Student ID is required." });
    } else if (!/^[A-Z0-9-]{4,24}$/.test(id)) {
      errors.push({
        key: "id",
        inputId: "student-id",
        msg: "Use letters, numbers, and hyphens only (4–24 characters).",
      });
    } else {
      const dupId = state.students.find((s) => s.id.toUpperCase() === id && s.id !== state.editingId);
      if (dupId) {
        errors.push({
          key: "id",
          inputId: "student-id",
          msg: "A student with this ID already exists.",
        });
      }
    }

    if (!program) {
      errors.push({ key: "program", inputId: "program", msg: "Select a program or major." });
    }

    if (gpaRaw !== "") {
      const gpaNum = Number(gpaRaw);
      if (Number.isNaN(gpaNum) || gpaNum < 0 || gpaNum > 4) {
        errors.push({ key: "gpa", inputId: "gpa", msg: "GPA must be between 0.00 and 4.00." });
      }
    }

    if (creditsRaw !== "") {
      const crNum = Number(creditsRaw);
      if (Number.isNaN(crNum) || crNum < 0 || crNum > 180 || !Number.isInteger(crNum)) {
        errors.push({
          key: "creditsEarned",
          inputId: "credits-earned",
          msg: "Credits must be a whole number from 0 to 180.",
        });
      }
    }

    errors.forEach((e) => setFieldError(e.key, e.inputId, e.msg));

    if (errors.length > 0) {
      const summary = $("form-error-summary");
      summary.hidden = false;
      summary.textContent = `Please review ${errors.length} ${errors.length === 1 ? "field" : "fields"} highlighted below before saving.`;
      const firstInput = $(errors[0].inputId);
      if (firstInput) {
        firstInput.focus();
        firstInput.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return false;
    }

    return true;
  }

  function handleFormSubmit(addAnother) {
    state.formTouched = true;
    if (!validateForm()) return;

    const nowIso = new Date().toISOString();
    const existing = state.editingId
      ? state.students.find((s) => s.id === state.editingId)
      : null;

    const gpaVal = $("gpa").value.trim();
    const creditsVal = $("credits-earned").value.trim();

    const record = normalizeStudent({
      id: $("student-id").value.trim().toUpperCase(),
      firstName: $("first-name").value.trim(),
      lastName: $("last-name").value.trim(),
      dob: $("dob").value.trim(),
      gender: $("gender").value,
      email: $("email").value.trim().toLowerCase(),
      phone: $("phone").value.trim(),
      address: $("address").value.trim(),
      city: $("city").value.trim(),
      postalCode: $("postal-code").value.trim(),
      program: $("program").value.trim(),
      year: $("academic-year").value,
      term: $("term").value,
      status: $("status").value,
      gpa: gpaVal === "" ? null : Number(gpaVal),
      creditsEarned: creditsVal === "" ? 0 : Number(creditsVal),
      advisor: $("advisor").value.trim(),
      courses: state.formCourses.map((c) => ({ ...c })),
      emergencyName: $("emergency-name").value.trim(),
      emergencyPhone: $("emergency-phone").value.trim(),
      notes: $("notes").value.trim(),
      createdAt: existing ? existing.createdAt : nowIso,
      updatedAt: nowIso,
    });

    if (!record) return;

    if (existing) {
      const idx = state.students.findIndex((s) => s.id === existing.id);
      if (idx !== -1) state.students[idx] = record;
      if (state.selectedIds.has(existing.id) && existing.id !== record.id) {
        state.selectedIds.delete(existing.id);
        state.selectedIds.add(record.id);
      }
      saveData();
      state.formDirty = false;
      showToast(`Updated record for ${record.firstName} ${record.lastName}.`);
      switchView("directory", { skipDirtyCheck: true });
    } else {
      state.students.unshift(record);
      saveData();
      state.formDirty = false;
      showToast(`Registered ${record.firstName} ${record.lastName} (${record.id}).`);
      if (addAnother) {
        initRegistrationForm(null);
        $("first-name").focus();
      } else {
        state.pagination.page = 1;
        switchView("directory", { skipDirtyCheck: true });
      }
    }
  }

  // =========================================================================
  // Student Detail Drawer
  // =========================================================================
  function openDrawer(studentId) {
    const student = state.students.find((s) => s.id === studentId);
    if (!student) return;

    state.lastFocusedElement = document.activeElement;
    state.drawerStudentId = student.id;

    $("drawer-monogram").textContent = getInitials(student.firstName, student.lastName);
    $("drawer-student-name").textContent = `${student.firstName} ${student.lastName}`;
    $("drawer-meta").innerHTML =
      `<span class="mono">${escapeHtml(student.id)}</span>` +
      `<span class="meta-sep" aria-hidden="true">·</span>` +
      `<span>${escapeHtml(student.program)}</span>` +
      `<span class="meta-sep" aria-hidden="true">·</span>` +
      `<span>${escapeHtml(student.year)}</span>`;

    const fullAddress = [student.address, student.city, student.postalCode].filter(Boolean).join(", ");
    const enrolledCredits = termCredits(student);

    const coursesHtml =
      student.courses.length === 0
        ? '<p class="cell-secondary">No courses registered for this term.</p>'
        : `<div class="registered-courses-list">${student.courses
            .map(
              (c) => `
              <div class="course-row">
                <div class="course-row-info">
                  <span class="course-code">${escapeHtml(c.code)}</span>
                  <span class="course-title">${escapeHtml(c.title)}</span>
                </div>
                <span class="course-credits tabular-nums">${c.credits} cr</span>
              </div>
            `
            )
            .join("")}</div>`;

    $("drawer-body").innerHTML = `
      <div class="drawer-status-row">
        <div>
          <span class="detail-label">Enrollment status</span>
          <span class="status-label ${statusClass(student.status)}" id="drawer-status-badge">${escapeHtml(student.status)}</span>
        </div>
        <select id="drawer-status-select" class="select select-sm" aria-label="Change enrollment status">
          ${VALID_STATUSES.map(
            (st) => `<option value="${escapeHtml(st)}" ${student.status === st ? "selected" : ""}>${escapeHtml(st)}</option>`
          ).join("")}
        </select>
      </div>

      <section class="drawer-section">
        <h3 class="drawer-section-title">Contact &amp; Personal</h3>
        <div class="detail-grid">
          <div class="detail-item detail-item-full">
            <span class="detail-label">Email</span>
            <span class="detail-value">${escapeHtml(student.email)}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Phone</span>
            <span class="detail-value tabular-nums">${escapeHtml(student.phone || "—")}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Date of birth</span>
            <span class="detail-value tabular-nums">${escapeHtml(formatDob(student.dob))}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Gender</span>
            <span class="detail-value">${escapeHtml(student.gender || "—")}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Term</span>
            <span class="detail-value">${escapeHtml(student.term)}</span>
          </div>
          <div class="detail-item detail-item-full">
            <span class="detail-label">Address</span>
            <span class="detail-value">${escapeHtml(fullAddress || "—")}</span>
          </div>
        </div>
      </section>

      <section class="drawer-section">
        <h3 class="drawer-section-title">Academic Standing</h3>
        <div class="detail-grid">
          <div class="detail-item">
            <span class="detail-label">Cumulative GPA</span>
            <span class="detail-value tabular-nums">${student.gpa !== null ? `${student.gpa.toFixed(2)} / 4.00` : "Not recorded"}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Credits earned</span>
            <span class="detail-value tabular-nums">${student.creditsEarned} credits</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Registered term load</span>
            <span class="detail-value tabular-nums">${enrolledCredits} credits</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Academic advisor</span>
            <span class="detail-value">${escapeHtml(student.advisor || "Unassigned")}</span>
          </div>
        </div>
      </section>

      <section class="drawer-section">
        <h3 class="drawer-section-title">Registered Courses (${student.courses.length})</h3>
        ${coursesHtml}
      </section>

      <section class="drawer-section">
        <h3 class="drawer-section-title">Emergency Contact &amp; Notes</h3>
        <div class="detail-grid">
          <div class="detail-item">
            <span class="detail-label">Contact name</span>
            <span class="detail-value">${escapeHtml(student.emergencyName || "—")}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Contact phone</span>
            <span class="detail-value tabular-nums">${escapeHtml(student.emergencyPhone || "—")}</span>
          </div>
          <div class="detail-item detail-item-full">
            <span class="detail-label">Notes</span>
            <span class="detail-value">${escapeHtml(student.notes || "No registrar notes recorded.")}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Registered on</span>
            <span class="detail-value tabular-nums">${escapeHtml(formatDate(student.createdAt))}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Last updated</span>
            <span class="detail-value tabular-nums">${escapeHtml(formatDate(student.updatedAt))}</span>
          </div>
        </div>
      </section>
    `;

    $("drawer-status-select").addEventListener("change", (e) => {
      const nextStatus = e.target.value;
      const target = state.students.find((s) => s.id === state.drawerStudentId);
      if (!target || !VALID_STATUSES.includes(nextStatus)) return;
      target.status = nextStatus;
      target.updatedAt = new Date().toISOString();
      saveData();
      const badge = $("drawer-status-badge");
      if (badge) {
        badge.className = `status-label ${statusClass(nextStatus)}`;
        badge.textContent = nextStatus;
      }
      renderDirectory();
      showToast(`Status updated to ${nextStatus}.`);
    });

    $("drawer-backdrop").hidden = false;
    $("detail-drawer").hidden = false;
    document.body.style.overflow = "hidden";
    $("drawer-close-btn").focus();
  }

  function closeDrawer() {
    $("drawer-backdrop").hidden = true;
    $("detail-drawer").hidden = true;
    document.body.style.overflow = "";
    state.drawerStudentId = null;
    if (state.lastFocusedElement && typeof state.lastFocusedElement.focus === "function") {
      state.lastFocusedElement.focus();
    }
  }

  // =========================================================================
  // Deletion & Undo
  // =========================================================================
  function promptDeleteStudent(studentId) {
    const student = state.students.find((s) => s.id === studentId);
    if (!student) return;
    openConfirm({
      title: "Delete student record?",
      message: `Remove ${student.firstName} ${student.lastName} (${student.id}) from the local directory? You can undo right after deleting.`,
      confirmLabel: "Delete Record",
      onConfirm: () => {
        const index = state.students.findIndex((s) => s.id === studentId);
        if (index === -1) return;
        const [removed] = state.students.splice(index, 1);
        state.selectedIds.delete(studentId);
        state.lastDeleted = { record: removed, index };
        saveData();
        if (state.drawerStudentId === studentId) closeDrawer();
        renderDirectory();
        showToast(`Deleted ${removed.firstName} ${removed.lastName}.`, {
          undoLabel: "Undo",
          onUndo: () => {
            if (!state.lastDeleted) return;
            const { record, index: idx } = state.lastDeleted;
            if (!state.students.some((s) => s.id === record.id)) {
              state.students.splice(Math.min(idx, state.students.length), 0, record);
              saveData();
              renderDirectory();
              showToast(`Restored ${record.firstName} ${record.lastName}.`);
            }
            state.lastDeleted = null;
          },
        });
      },
    });
  }

  function promptBulkDelete() {
    const count = state.selectedIds.size;
    if (count === 0) return;
    openConfirm({
      title: `Delete ${count} selected ${count === 1 ? "record" : "records"}?`,
      message: "This removes the selected students from browser Local Storage.",
      confirmLabel: "Delete Selected",
      onConfirm: () => {
        state.students = state.students.filter((s) => !state.selectedIds.has(s.id));
        state.selectedIds.clear();
        saveData();
        renderDirectory();
        showToast(`Deleted ${count} ${count === 1 ? "record" : "records"}.`);
      },
    });
  }

  // =========================================================================
  // Render: Summary View
  // =========================================================================
  function renderSummary() {
    updateFooterCount();
    const total = state.students.length;
    const statusCounts = { Enrolled: 0, Pending: 0, "On Leave": 0, Withdrawn: 0 };
    const programMap = new Map();
    const yearMap = new Map(VALID_YEARS.map((y) => [y, 0]));
    const courseMap = new Map();
    let totalSeats = 0;
    let gradCount = 0;

    state.students.forEach((s) => {
      if (statusCounts[s.status] !== undefined) statusCounts[s.status] += 1;
      programMap.set(s.program, (programMap.get(s.program) || 0) + 1);
      yearMap.set(s.year, (yearMap.get(s.year) || 0) + 1);
      if (s.year === "Year 4" || s.year === "Graduate") gradCount += 1;
      (s.courses || []).forEach((c) => {
        totalSeats += 1;
        const entry = courseMap.get(c.code) || {
          code: c.code,
          title: c.title,
          credits: c.credits,
          count: 0,
        };
        entry.count += 1;
        courseMap.set(c.code, entry);
      });
    });

    const rate = total > 0 ? Math.round((statusCounts.Enrolled / total) * 100) : 0;
    $("sum-rate").textContent = `${rate}%`;
    $("sum-rate-note").textContent = `${statusCounts.Enrolled} of ${total} students`;
    $("sum-programs").textContent = String(programMap.size);
    $("sum-seats").textContent = String(totalSeats);
    $("sum-seats-note").textContent = `${courseMap.size} unique courses`;
    $("sum-graduating").textContent = String(gradCount);
    $("status-total-label").textContent = `${total} total`;

    // Program bars (clickable to filter Directory)
    const programBars = $("program-bars");
    if (programMap.size === 0) {
      programBars.innerHTML = '<p class="cell-secondary">No student records yet.</p>';
    } else {
      const sortedPrograms = Array.from(programMap.entries()).sort((a, b) => b[1] - a[1]);
      const maxProg = sortedPrograms[0][1] || 1;
      programBars.innerHTML = sortedPrograms
        .map(([prog, count]) => {
          const pct = total > 0 ? Math.round((count / total) * 100) : 0;
          const widthRatio = Math.max(0.04, count / maxProg);
          return `
            <button type="button" class="bar-row" data-jump-program="${escapeHtml(prog)}">
              <div class="bar-row-top">
                <span class="bar-label">${escapeHtml(prog)}</span>
                <span class="bar-value tabular-nums">${count} (${pct}%)</span>
              </div>
              <div class="bar-track">
                <div class="bar-fill" style="transform: scaleX(${widthRatio.toFixed(3)})"></div>
              </div>
            </button>
          `;
        })
        .join("");

      programBars.querySelectorAll("[data-jump-program]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const prog = btn.getAttribute("data-jump-program");
          state.filters.program = prog;
          state.filters.status = "all";
          state.pagination.page = 1;
          populateProgramSelects();
          $("filter-program").value = prog;
          switchView("directory");
        });
      });
    }

    // Status stacked bar + breakdown
    const stacked = $("status-stacked-bar");
    const breakdown = $("status-breakdown-list");
    const statusMeta = [
      { key: "Enrolled", segClass: "stacked-seg-enrolled", colorVar: "var(--ok-bar)" },
      { key: "Pending", segClass: "stacked-seg-pending", colorVar: "var(--warn-bar)" },
      { key: "On Leave", segClass: "stacked-seg-on-leave", colorVar: "var(--neutral-bar)" },
      { key: "Withdrawn", segClass: "stacked-seg-withdrawn", colorVar: "var(--danger-bar)" },
    ];

    if (total === 0) {
      stacked.innerHTML = "";
    } else {
      stacked.innerHTML = statusMeta
        .filter((m) => statusCounts[m.key] > 0)
        .map(
          (m) =>
            `<div class="${m.segClass}" style="flex-grow: ${statusCounts[m.key]}" title="${escapeHtml(m.key)}: ${statusCounts[m.key]}"></div>`
        )
        .join("");
    }

    breakdown.innerHTML = statusMeta
      .map((m) => {
        const count = statusCounts[m.key];
        const pct = total > 0 ? Math.round((count / total) * 100) : 0;
        return `
          <div class="breakdown-row">
            <div class="breakdown-left">
              <span class="swatch" style="background: ${m.colorVar}" aria-hidden="true"></span>
              <span>${escapeHtml(m.key)}</span>
            </div>
            <span class="breakdown-val tabular-nums">${count} (${pct}%)</span>
          </div>
        `;
      })
      .join("");

    // Academic year bars
    const yearBars = $("year-bars");
    const maxYear = Math.max(1, ...Array.from(yearMap.values()));
    yearBars.innerHTML = VALID_YEARS.map((yr) => {
      const count = yearMap.get(yr) || 0;
      const pct = total > 0 ? Math.round((count / total) * 100) : 0;
      const widthRatio = count === 0 ? 0 : Math.max(0.04, count / maxYear);
      return `
        <div class="bar-row">
          <div class="bar-row-top">
            <span class="bar-label">${escapeHtml(yr)}</span>
            <span class="bar-value tabular-nums">${count} (${pct}%)</span>
          </div>
          <div class="bar-track">
            <div class="bar-fill" style="transform: scaleX(${widthRatio.toFixed(3)})"></div>
          </div>
        </div>
      `;
    }).join("");

    // Popular courses table
    const coursesTbody = $("popular-courses-tbody");
    const topCourses = Array.from(courseMap.values())
      .sort((a, b) => b.count - a.count || a.code.localeCompare(b.code))
      .slice(0, 8);

    if (topCourses.length === 0) {
      coursesTbody.innerHTML =
        '<tr><td colspan="4" class="cell-secondary">No courses registered yet.</td></tr>';
    } else {
      coursesTbody.innerHTML = topCourses
        .map(
          (c) => `
          <tr>
            <td class="mono">${escapeHtml(c.code)}</td>
            <td>${escapeHtml(c.title)}</td>
            <td class="col-num tabular-nums">${c.credits}</td>
            <td class="col-num tabular-nums">${c.count}</td>
          </tr>
        `
        )
        .join("");
    }
  }

  // =========================================================================
  // Backup, Import & Export
  // =========================================================================
  function renderBackupView() {
    updateFooterCount();
    $("backup-count").textContent = String(state.students.length);
    const bytes = new Blob([JSON.stringify(state.students)]).size;
    $("backup-size").textContent =
      bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`;
    if (!state.pendingImport) {
      $("import-preview").hidden = true;
    }
  }

  function downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function csvCell(value) {
    let str = String(value ?? "");
    // Mitigate spreadsheet formula injection
    if (/^[=+\-@\t\r]/.test(str)) {
      str = `'${str}`;
    }
    if (/[",\r\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }

  function exportCsv(records, label) {
    if (!records || records.length === 0) {
      showToast("No records available to export.", { error: true });
      return;
    }
    const headers = [
      "Student ID",
      "First Name",
      "Last Name",
      "Email",
      "Phone",
      "Date of Birth",
      "Gender",
      "Program",
      "Academic Year",
      "Term",
      "Status",
      "GPA",
      "Credits Earned",
      "Advisor",
      "Registered Courses",
      "Address",
      "City",
      "Postal Code",
      "Emergency Contact",
      "Emergency Phone",
      "Notes",
    ];
    const lines = [headers.map(csvCell).join(",")];
    records.forEach((s) => {
      const courseList = (s.courses || []).map((c) => `${c.code} (${c.credits} cr)`).join("; ");
      lines.push(
        [
          s.id,
          s.firstName,
          s.lastName,
          s.email,
          s.phone,
          s.dob,
          s.gender,
          s.program,
          s.year,
          s.term,
          s.status,
          s.gpa !== null ? s.gpa.toFixed(2) : "",
          s.creditsEarned,
          s.advisor,
          courseList,
          s.address,
          s.city,
          s.postalCode,
          s.emergencyName,
          s.emergencyPhone,
          s.notes,
        ]
          .map(csvCell)
          .join(",")
      );
    });
    const stamp = new Date().toISOString().slice(0, 10);
    downloadFile(`\uFEFF${lines.join("\r\n")}`, `crestfield-students-${stamp}.csv`, "text/csv;charset=utf-8");
    showToast(`Exported ${records.length} ${label || "student"} ${records.length === 1 ? "record" : "records"} to CSV.`);
  }

  function exportJson() {
    if (state.students.length === 0) {
      showToast("No records available to back up.", { error: true });
      return;
    }
    const payload = {
      app: "Crestfield Registrar",
      version: 1,
      exportedAt: new Date().toISOString(),
      recordCount: state.students.length,
      students: state.students,
    };
    const stamp = new Date().toISOString().slice(0, 10);
    downloadFile(
      JSON.stringify(payload, null, 2),
      `crestfield-backup-${stamp}.json`,
      "application/json;charset=utf-8"
    );
    showToast(`Downloaded JSON backup (${state.students.length} records).`);
  }

  function handleImportFile(file) {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showToast("File is too large (maximum 5 MB).", { error: true });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const list = Array.isArray(parsed) ? parsed : parsed && Array.isArray(parsed.students) ? parsed.students : null;
        if (!list) {
          throw new Error("Invalid format");
        }
        const normalized = list.map(normalizeStudent).filter(Boolean);
        if (normalized.length === 0) {
          showToast("No valid student records found in that file.", { error: true });
          return;
        }
        const existingIds = new Set(state.students.map((s) => s.id.toUpperCase()));
        const existingEmails = new Set(state.students.map((s) => s.email.toLowerCase()));
        let duplicates = 0;
        normalized.forEach((s) => {
          if (existingIds.has(s.id.toUpperCase()) || existingEmails.has(s.email.toLowerCase())) {
            duplicates += 1;
          }
        });
        const skippedInvalid = list.length - normalized.length;
        state.pendingImport = normalized;
        $("import-preview-text").textContent =
          `Ready to import ${normalized.length} valid ${normalized.length === 1 ? "record" : "records"} from "${file.name}"` +
          (duplicates ? ` (${duplicates} duplicate ID/email detected)` : "") +
          (skippedInvalid ? ` · ${skippedInvalid} invalid skipped.` : ".");
        $("import-preview").hidden = false;
      } catch {
        showToast("Could not read JSON backup file. Check that it is valid JSON.", { error: true });
      }
    };
    reader.readAsText(file);
  }

  function applyImportMerge() {
    if (!state.pendingImport) return;
    const existingIds = new Set(state.students.map((s) => s.id.toUpperCase()));
    const existingEmails = new Set(state.students.map((s) => s.email.toLowerCase()));
    let added = 0;
    state.pendingImport.forEach((rec) => {
      if (!existingIds.has(rec.id.toUpperCase()) && !existingEmails.has(rec.email.toLowerCase())) {
        state.students.push(rec);
        existingIds.add(rec.id.toUpperCase());
        existingEmails.add(rec.email.toLowerCase());
        added += 1;
      }
    });
    state.pendingImport = null;
    $("import-preview").hidden = true;
    $("import-file-input").value = "";
    saveData();
    populateProgramSelects();
    renderBackupView();
    showToast(`Imported ${added} new ${added === 1 ? "record" : "records"}.`);
  }

  function applyImportReplace() {
    if (!state.pendingImport) return;
    const incoming = state.pendingImport;
    openConfirm({
      title: "Replace all existing records?",
      message: `This will replace your current ${state.students.length} records with ${incoming.length} imported records.`,
      confirmLabel: "Replace Data",
      onConfirm: () => {
        state.students = incoming;
        state.selectedIds.clear();
        state.pendingImport = null;
        $("import-preview").hidden = true;
        $("import-file-input").value = "";
        saveData();
        populateProgramSelects();
        renderBackupView();
        showToast(`Replaced directory with ${incoming.length} imported records.`);
      },
    });
  }

  function loadSampleData() {
    const samples = createSampleStudents();
    const existingIds = new Set(state.students.map((s) => s.id.toUpperCase()));
    const existingEmails = new Set(state.students.map((s) => s.email.toLowerCase()));
    let added = 0;
    samples.forEach((s) => {
      if (!existingIds.has(s.id.toUpperCase()) && !existingEmails.has(s.email.toLowerCase())) {
        state.students.push(s);
        added += 1;
      }
    });
    saveData();
    populateProgramSelects();
    if (state.view === "directory") renderDirectory();
    if (state.view === "summary") renderSummary();
    if (state.view === "backup") renderBackupView();
    showToast(
      added > 0
        ? `Loaded ${added} sample student ${added === 1 ? "record" : "records"}.`
        : "All sample records are already in the directory."
    );
  }

  function promptClearAll() {
    if (state.students.length === 0) {
      showToast("The directory is already empty.");
      return;
    }
    openConfirm({
      title: "Clear all student records?",
      message: `This permanently removes all ${state.students.length} records from Local Storage. Consider downloading a JSON backup first.`,
      confirmLabel: "Clear Everything",
      onConfirm: () => {
        state.students = [];
        state.selectedIds.clear();
        state.pagination.page = 1;
        saveData();
        populateProgramSelects();
        renderBackupView();
        showToast("Cleared all student records from Local Storage.");
      },
    });
  }

  // =========================================================================
  // Confirm Modal & Toast System
  // =========================================================================
  function openConfirm({ title, message, confirmLabel, onConfirm }) {
    state.lastFocusedElement = document.activeElement;
    state.confirmCallback = onConfirm;
    $("confirm-title").textContent = title;
    $("confirm-message").textContent = message;
    $("confirm-ok-btn").textContent = confirmLabel || "Confirm";
    $("modal-backdrop").hidden = false;
    $("confirm-modal").hidden = false;
    $("confirm-cancel-btn").focus();
  }

  function closeConfirm() {
    $("modal-backdrop").hidden = true;
    $("confirm-modal").hidden = true;
    state.confirmCallback = null;
    if (state.lastFocusedElement && typeof state.lastFocusedElement.focus === "function") {
      state.lastFocusedElement.focus();
    }
  }

  function showToast(message, options = {}) {
    const region = $("toast-region");
    const toast = document.createElement("div");
    toast.className = `toast${options.error ? " is-error" : ""}`;
    const span = document.createElement("span");
    span.textContent = message;
    toast.appendChild(span);

    if (options.undoLabel && typeof options.onUndo === "function") {
      const undoBtn = document.createElement("button");
      undoBtn.type = "button";
      undoBtn.className = "toast-undo";
      undoBtn.textContent = options.undoLabel;
      undoBtn.addEventListener("click", () => {
        options.onUndo();
        toast.remove();
      });
      toast.appendChild(undoBtn);
    }

    region.appendChild(toast);
    const delay = options.onUndo ? 6000 : 3400;
    window.setTimeout(() => {
      if (toast.parentNode) toast.remove();
    }, delay);
  }

  // =========================================================================
  // Event Wiring
  // =========================================================================
  function bindEvents() {
    // Top bar navigation
    document.querySelectorAll("[data-nav]").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.getAttribute("data-nav")));
    });
    document.querySelector("[data-nav-target='directory']").addEventListener("click", (e) => {
      e.preventDefault();
      switchView("directory");
    });
    $("header-register-btn").addEventListener("click", () => {
      switchView("register", { editId: null });
    });

    // Status filter segmented tabs
    document.querySelectorAll("[data-status-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.filters.status = btn.getAttribute("data-status-filter");
        state.pagination.page = 1;
        renderDirectory();
      });
    });

    // Search & filter controls
    $("search-input").addEventListener("input", (e) => {
      state.filters.search = e.target.value;
      state.pagination.page = 1;
      renderDirectory();
    });
    $("search-clear-btn").addEventListener("click", () => {
      state.filters.search = "";
      $("search-input").value = "";
      state.pagination.page = 1;
      renderDirectory();
      $("search-input").focus();
    });
    $("filter-program").addEventListener("change", (e) => {
      state.filters.program = e.target.value;
      state.pagination.page = 1;
      renderDirectory();
    });
    $("filter-year").addEventListener("change", (e) => {
      state.filters.year = e.target.value;
      state.pagination.page = 1;
      renderDirectory();
    });
    $("sort-select").addEventListener("change", (e) => {
      state.filters.sort = e.target.value;
      renderDirectory();
    });
    $("reset-filters-btn").addEventListener("click", resetFilters);

    // Table header sort toggles
    document.querySelectorAll(".sort-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-sort");
        const nextSort = state.filters.sort === `${key}-asc` ? `${key}-desc` : `${key}-asc`;
        state.filters.sort = nextSort;
        const sortSelect = $("sort-select");
        if (Array.from(sortSelect.options).some((o) => o.value === nextSort)) {
          sortSelect.value = nextSort;
        }
        renderDirectory();
      });
    });

    // Table row delegation
    $("student-tbody").addEventListener("click", (e) => {
      const actionBtn = e.target.closest("[data-action]");
      if (!actionBtn) return;
      const action = actionBtn.getAttribute("data-action");
      const id = actionBtn.getAttribute("data-id");
      if (action === "view") openDrawer(id);
      else if (action === "edit") switchView("register", { editId: id });
      else if (action === "delete") promptDeleteStudent(id);
    });

    $("student-tbody").addEventListener("change", (e) => {
      if (!e.target.classList.contains("row-checkbox")) return;
      const id = e.target.getAttribute("data-id");
      if (e.target.checked) state.selectedIds.add(id);
      else state.selectedIds.delete(id);
      renderDirectory();
    });

    // Select all checkbox (current page)
    $("select-all-checkbox").addEventListener("change", (e) => {
      const filtered = getFilteredStudents();
      const start = (state.pagination.page - 1) * state.pagination.pageSize;
      const pageRows = filtered.slice(start, start + state.pagination.pageSize);
      if (e.target.checked) {
        pageRows.forEach((s) => state.selectedIds.add(s.id));
      } else {
        pageRows.forEach((s) => state.selectedIds.delete(s.id));
      }
      renderDirectory();
    });

    // Bulk bar actions
    $("bulk-clear-btn").addEventListener("click", () => {
      state.selectedIds.clear();
      renderDirectory();
    });
    $("bulk-status-select").addEventListener("change", (e) => {
      const status = e.target.value;
      if (!status || !VALID_STATUSES.includes(status)) return;
      let changed = 0;
      const nowIso = new Date().toISOString();
      state.students.forEach((s) => {
        if (state.selectedIds.has(s.id)) {
          s.status = status;
          s.updatedAt = nowIso;
          changed += 1;
        }
      });
      e.target.value = "";
      saveData();
      renderDirectory();
      showToast(`Updated ${changed} ${changed === 1 ? "record" : "records"} to ${status}.`);
    });
    $("bulk-export-btn").addEventListener("click", () => {
      const selected = state.students.filter((s) => state.selectedIds.has(s.id));
      exportCsv(selected, "selected");
    });
    $("bulk-delete-btn").addEventListener("click", promptBulkDelete);

    // Pagination controls
    $("page-size-select").addEventListener("change", (e) => {
      state.pagination.pageSize = Number(e.target.value) || 10;
      state.pagination.page = 1;
      renderDirectory();
    });
    $("prev-page-btn").addEventListener("click", () => {
      if (state.pagination.page > 1) {
        state.pagination.page -= 1;
        renderDirectory();
      }
    });
    $("next-page-btn").addEventListener("click", () => {
      state.pagination.page += 1;
      renderDirectory();
    });

    // Export & Print buttons
    $("directory-export-csv-btn").addEventListener("click", () => {
      exportCsv(getFilteredStudents(), "filtered");
    });
    $("summary-export-csv-btn").addEventListener("click", () => {
      exportCsv(state.students, "student");
    });
    $("directory-print-btn").addEventListener("click", () => {
      document.body.classList.remove("print-drawer-mode");
      window.print();
    });

    // Registration form events
    const form = $("student-form");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      handleFormSubmit(false);
    });
    $("form-save-another-btn").addEventListener("click", () => handleFormSubmit(true));
    $("form-cancel-btn").addEventListener("click", () => switchView("directory"));
    $("form-cancel-top-btn").addEventListener("click", () => switchView("directory"));
    $("form-reset-btn").addEventListener("click", () => {
      initRegistrationForm(state.editingId);
      showToast("Form reset.");
    });
    $("regenerate-id-btn").addEventListener("click", () => {
      $("student-id").value = generateStudentId();
      markFormDirty();
    });
    $("program").addEventListener("change", updateCourseCatalogOptions);
    form.addEventListener("input", () => {
      markFormDirty();
      if (state.formTouched) validateForm();
    });
    form.addEventListener("change", markFormDirty);

    // Course adder buttons
    $("add-catalog-course-btn").addEventListener("click", () => {
      const sel = $("course-catalog-select");
      const opt = sel.options[sel.selectedIndex];
      if (!opt || !opt.value) {
        $("err-course").textContent = "Choose a course from the dropdown first.";
        return;
      }
      if (addCourseToForm(opt.value, opt.getAttribute("data-title"), opt.getAttribute("data-credits"))) {
        sel.value = "";
      }
    });
    $("add-custom-course-btn").addEventListener("click", () => {
      const code = $("custom-course-code").value;
      const title = $("custom-course-title").value;
      const credits = $("custom-course-credits").value;
      if (addCourseToForm(code, title, credits)) {
        $("custom-course-code").value = "";
        $("custom-course-title").value = "";
        $("custom-course-credits").value = "3";
      }
    });
    $("registered-courses-list").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-remove-course]");
      if (!btn) return;
      const idx = Number(btn.getAttribute("data-remove-course"));
      if (!Number.isNaN(idx)) {
        state.formCourses.splice(idx, 1);
        markFormDirty();
        renderFormCourses();
      }
    });

    // Detail drawer actions
    $("drawer-close-btn").addEventListener("click", closeDrawer);
    $("drawer-backdrop").addEventListener("click", closeDrawer);
    $("drawer-edit-btn").addEventListener("click", () => {
      const id = state.drawerStudentId;
      closeDrawer();
      if (id) switchView("register", { editId: id });
    });
    $("drawer-delete-btn").addEventListener("click", () => {
      if (state.drawerStudentId) promptDeleteStudent(state.drawerStudentId);
    });
    $("drawer-print-btn").addEventListener("click", () => {
      document.body.classList.add("print-drawer-mode");
      window.print();
      window.setTimeout(() => document.body.classList.remove("print-drawer-mode"), 500);
    });

    // Backup & data management events
    $("backup-export-json-btn").addEventListener("click", exportJson);
    $("backup-export-csv-btn").addEventListener("click", () => exportCsv(state.students, "student"));
    $("backup-print-btn").addEventListener("click", () => {
      document.body.classList.remove("print-drawer-mode");
      switchView("directory");
      window.setTimeout(() => window.print(), 100);
    });

    const fileInput = $("import-file-input");
    const dropzone = $("import-dropzone");
    fileInput.addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      handleImportFile(file);
    });
    ["dragenter", "dragover"].forEach((evt) => {
      dropzone.addEventListener(evt, (e) => {
        e.preventDefault();
        dropzone.classList.add("is-dragover");
      });
    });
    ["dragleave", "drop"].forEach((evt) => {
      dropzone.addEventListener(evt, (e) => {
        e.preventDefault();
        dropzone.classList.remove("is-dragover");
      });
    });
    dropzone.addEventListener("drop", (e) => {
      const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      handleImportFile(file);
    });
    $("import-merge-btn").addEventListener("click", applyImportMerge);
    $("import-replace-btn").addEventListener("click", applyImportReplace);
    $("import-cancel-btn").addEventListener("click", () => {
      state.pendingImport = null;
      $("import-preview").hidden = true;
      fileInput.value = "";
    });
    $("load-samples-btn").addEventListener("click", loadSampleData);
    $("clear-all-btn").addEventListener("click", promptClearAll);

    // Confirm modal actions
    $("confirm-cancel-btn").addEventListener("click", closeConfirm);
    $("modal-backdrop").addEventListener("click", closeConfirm);
    $("confirm-ok-btn").addEventListener("click", () => {
      const cb = state.confirmCallback;
      closeConfirm();
      if (typeof cb === "function") cb();
    });

    // Global keyboard shortcuts
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (!$("confirm-modal").hidden) {
          closeConfirm();
        } else if (!$("detail-drawer").hidden) {
          closeDrawer();
        }
      } else if (
        e.key === "/" &&
        state.view === "directory" &&
        $("confirm-modal").hidden &&
        $("detail-drawer").hidden &&
        !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)
      ) {
        e.preventDefault();
        $("search-input").focus();
      }
    });
  }

  // =========================================================================
  // Boot
  // =========================================================================
  function init() {
    loadData();
    bindEvents();
    switchView("directory");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
