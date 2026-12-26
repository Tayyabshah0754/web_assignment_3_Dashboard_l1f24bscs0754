/*
  store.js - all data work happens in this file.
  Accounts are saved in this browser (localStorage).
  To use a real server later, only this file has to change.
*/
export const Store = (function () {

  const DATA_KEY = "ucp-society-data";
  const SESSION_KEY = "ucp-society-session";

  const INTERESTS = ["Machine learning", "Web development", "Data science"];

  /* ---------- Reading and saving ---------- */

  /* 250 dummy students */
  const FIRST = ["Ali", "Ayesha", "Hamza", "Fatima", "Usman", "Zainab", "Bilal",
    "Maryam", "Ahmed", "Sana", "Hassan", "Hira", "Danish", "Noor", "Saad",
    "Iqra", "Umar", "Amna", "Talha", "Mahnoor", "Zain", "Laiba", "Faizan",
    "Areeba", "Shahzaib"];
  const LAST = ["Raza", "Khan", "Ahmed", "Malik", "Tariq", "Hussain", "Iqbal",
    "Sheikh", "Qureshi", "Butt"];

  // name, semester, interest, level, status, joined (days ago)
  const SAMPLES = Array.from({ length: 250 }, (_, i) => [
    FIRST[i % 25] + " " + LAST[Math.floor(i / 25)],
    (i * 3) % 8 + 1,
    (i * 7) % 11 % 3,
    i % 3 === 0 ? "advanced" : "beginner",
    i % 13 === 5 ? "blocked" : "active",
    (i * 17) % 120
  ]);

  function load() {
    const text = localStorage.getItem(DATA_KEY);
    const data = text ? JSON.parse(text) : { nextId: 1, users: [] };
    if (!data.seeded250) {
      SAMPLES.forEach(([name, semester, interest, level, status, days]) => {
        const email = name.toLowerCase().replace(" ", ".") + "@example.com";
        const students = data.users.filter((u) => u.role === "student").length;
        if (students >= 250 || data.users.some((u) => u.email === email)) return;
        data.users.push({
          id: "UCP-" + String(data.nextId++).padStart(4, "0"),
          name, semester, level, status, role: "student",
          email,
          interest: INTERESTS[interest],
          skill: level === "advanced" ? 8 : 4,
          colour: "#6C5CE7", dob: "", site: "", time: "", why: "",
          salt: "sample", hash: "", // cannot log in until an admin sets a password
          joined: new Date(Date.now() - days * 86400000).toISOString()
        });
      });
      data.seeded250 = true;
      save(data);
    }
    return data;
  }

  function save(data) {
    try {
      localStorage.setItem(DATA_KEY, JSON.stringify(data));
    } catch (error) {
      throw new Error("Could not save: browser storage is full or blocked.", { cause: error });
    }
  }

  /* ---------- Passwords: only a salted hash is saved ---------- */

  function toHex(bytes) {
    return Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("");
  }

  async function hashPassword(password, salt) {
    if (!window.crypto || !crypto.subtle) {
      throw new Error("Passwords need https, localhost or opening the file directly.");
    }
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      "raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
    const bits = await crypto.subtle.deriveBits(
      { name: "PBKDF2", hash: "SHA-256", salt: encoder.encode(salt), iterations: 200000 },
      key, 256);
    return toHex(new Uint8Array(bits));
  }

  async function makePassword(password) {
    if (!password || password.length < 8) {
      throw new Error("Password must contain at least 8 characters.");
    }
    const salt = toHex(crypto.getRandomValues(new Uint8Array(16)));
    return { salt: salt, hash: await hashPassword(password, salt) };
  }

  /* ---------- Checking form values ---------- */

  function clean(input) {
    const text = key => String(input[key] || "").trim();
    const user = {
      name: text("name"),
      email: text("email").toLowerCase(),
      dob: text("dob"),
      site: text("site"),
      colour: /^#[0-9a-f]{6}$/i.test(text("colour")) ? text("colour") : "#6C5CE7",
      semester: Number(input.semester),
      time: text("time"),
      skill: Number(input.skill) || 5,
      interest: text("interest"),
      level: text("level") === "advanced" ? "advanced" : "beginner",
      why: text("why").slice(0, 200)
    };

    if (user.name.length < 3 || user.name.length > 40) {
      throw new Error("Name must contain 3 to 40 characters.");
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user.email)) {
      throw new Error("Please enter a valid email.");
    }
    if (!Number.isInteger(user.semester) || user.semester < 1 || user.semester > 8) {
      throw new Error("Semester must be between 1 and 8.");
    }
    if (!INTERESTS.includes(user.interest)) {
      throw new Error("Please choose an interest.");
    }
    if (user.site && !/^https?:\/\//i.test(user.site)) {
      throw new Error("Website must start with http:// or https://");
    }
    return user;
  }

  function checkEmailFree(data, email, ownId) {
    if (data.users.some(u => u.email === email && u.id !== ownId)) {
      throw new Error("This email is already registered.");
    }
  }

  function find(data, id) {
    const user = data.users.find(u => u.id === id);
    if (!user) throw new Error("This account no longer exists.");
    return user;
  }

  function insert(fields, password, role, status) {
    const data = load();              // read again: hashing takes a moment
    checkEmailFree(data, fields.email);
    const user = Object.assign({}, fields, password, {
      id: "UCP-" + String(data.nextId).padStart(4, "0"),
      role: role,
      status: status,
      joined: new Date().toISOString()
    });
    data.nextId++;
    data.users.push(user);
    save(data);
    return user;
  }

  /* ---------- Login ---------- */

  function hasAdmin() {
    return load().users.some(u => u.role === "admin");
  }

  function currentUser() {
    const id = sessionStorage.getItem(SESSION_KEY);
    return load().users.find(u => u.id === id && u.status === "active") || null;
  }

  async function login(email, password) {
    const address = email.trim().toLowerCase();
    const user = load().users.find(u => u.email === address);
    if (!user || await hashPassword(password, user.salt) !== user.hash) {
      throw new Error("Wrong email or password.");
    }
    if (user.status !== "active") {
      throw new Error("This account is blocked. Please contact an admin.");
    }
    sessionStorage.setItem(SESSION_KEY, user.id);
  }

  function logout() {
    sessionStorage.removeItem(SESSION_KEY);
  }

  /* Used once, when the site has no admin yet */
  async function createFirstAdmin(input) {
    const fields = clean(Object.assign({ semester: 1, interest: INTERESTS[0] }, input));
    const password = await makePassword(input.password);
    if (hasAdmin()) throw new Error("An admin already exists. Please log in.");
    sessionStorage.setItem(SESSION_KEY, insert(fields, password, "admin", "active").id);
  }

  /* ---------- Admin actions ---------- */

  function requireAdmin() {
    const user = currentUser();
    if (!user || user.role !== "admin") throw new Error("Only an admin can do this.");
    return user;
  }

  function checkRoleAndStatus(role, status) {
    if (!["admin", "student"].includes(role)) throw new Error("Unknown role.");
    if (!["active", "blocked"].includes(status)) throw new Error("Unknown status.");
  }

  function list() {
    requireAdmin();
    return load().users;
  }

  async function add(input) {
    requireAdmin();
    checkRoleAndStatus(input.role, input.status);
    const fields = clean(input);
    checkEmailFree(load(), fields.email);
    return insert(fields, await makePassword(input.password), input.role, input.status);
  }

  /* An admin can update anyone; a student only their own details */
  async function update(id, input) {
    const me = currentUser();
    if (!me) throw new Error("Please log in again.");
    const own = me.id === id;
    if (!own) requireAdmin();

    const changes = clean(input);
    if (input.password) {
      if (own && await hashPassword(input.currentPassword || "", me.salt) !== me.hash) {
        throw new Error("Current password is wrong.");
      }
      Object.assign(changes, await makePassword(input.password));
    }
    if (!own) {
      checkRoleAndStatus(input.role, input.status);
      changes.role = input.role;
      changes.status = input.status;
    }

    const data = load();
    checkEmailFree(data, changes.email, id);
    Object.assign(find(data, id), changes);
    save(data);
  }

  /* Admins cannot change their own role or status, or remove themselves,
     so there is always at least one working admin. */
  function setAccess(id, role, status) {
    if (requireAdmin().id === id) {
      throw new Error("You cannot change your own role or status.");
    }
    checkRoleAndStatus(role, status);
    const data = load();
    Object.assign(find(data, id), { role: role, status: status });
    save(data);
  }

  function remove(id) {
    if (requireAdmin().id === id) {
      throw new Error("You cannot remove your own account.");
    }
    const data = load();
    find(data, id);
    data.users = data.users.filter(u => u.id !== id);
    save(data);
  }

  /* ---------- Events (dummy data) ---------- */

  const EVENTS = [
    { id: "ml", title: "Machine Learning Bootcamp", date: "2027-01-09", place: "Lab 1" },
    { id: "ai", title: "AI Agents Workshop", date: "2027-01-16", place: "Seminar Hall" },
    { id: "web", title: "React Web Development Session", date: "2027-01-23", place: "Lab 3" },
    { id: "hack", title: "AI & Code Hackathon", date: "2027-02-06", place: "Auditorium" },
    { id: "data", title: "Data Science Seminar", date: "2027-02-20", place: "Seminar Hall" }
  ];

  // students who have not chosen yet start with two sample events
  function myEvents() {
    const me = currentUser();
    return me ? me.events || ["ml", "ai"] : [];
  }

  function toggleEvent(eventId) {
    const me = currentUser();
    if (!me) throw new Error("Please log in again.");
    const mine = myEvents();
    const data = load();
    find(data, me.id).events = mine.includes(eventId)
      ? mine.filter(e => e !== eventId)
      : [...mine, eventId];
    save(data);
  }

  return {
    EVENTS, myEvents, toggleEvent,
    DATA_KEY, INTERESTS, hasAdmin, currentUser, login, logout,
    createFirstAdmin, list, add, update, setAccess, remove
  };
})();
