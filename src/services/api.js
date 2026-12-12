/* =========================================================
   SI PENGMAS - API.JS
   DEMO MODE
   LocalStorage - Tanpa Backend / Database
========================================================= */

const STORAGE_KEYS = {
  USERS: "sipengmas_demo_users",
  COMPLAINTS: "sipengmas_demo_complaints",
  WORK_REPORTS: "sipengmas_demo_work_reports",
  USER: "user",
  TOKEN: "token",
};

const CHANGE_EVENT = "sipengmas-data-change";

/* =========================================================
   GENERAL HELPERS
========================================================= */

const makeId = (prefix = "ID") =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const toId = (value) =>
  value === null || value === undefined ? "" : String(value);

export const normalizeRole = (role) => {
  const value = String(role || "").toLowerCase().trim();

  if (["admin", "administrator"].includes(value)) return "admin";

  if (["dinas", "petugas", "staff"].includes(value)) return "dinas";

  if (
    ["masyarakat", "masyrakat", "warga", "user", "pelanggan"].includes(value)
  ) {
    return "masyarakat";
  }

  return value;
};

const readStorage = (key, fallback = []) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch (error) {
    console.error("Gagal membaca localStorage:", error);
    return fallback;
  }
};

const emitChange = (detail = {}) => {
  if (typeof window === "undefined") return;

  window.dispatchEvent(
    new CustomEvent(CHANGE_EVENT, { detail })
  );
};

const writeStorage = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
  emitChange({ key });
};

const getUsersStorage = () => readStorage(STORAGE_KEYS.USERS, []);
const getComplaintsStorage = () =>
  readStorage(STORAGE_KEYS.COMPLAINTS, []);
const getReportsStorage = () =>
  readStorage(STORAGE_KEYS.WORK_REPORTS, []);

/* =========================================================
   DEFAULT ACCOUNTS
========================================================= */

export const ensureDefaultAccounts = () => {
  const users = getUsersStorage();

  const defaultUsers = [
    {
      id: "admin-001",
      nama: "Administrator",
      name: "Administrator",
      email: "admin@sipengmas.local",
      password: "admin123",
      role: "admin",
      telepon: "081234567890",
      status: "aktif",
      created_at: new Date().toISOString(),
    },
    {
      id: "dinas-001",
      nama: "Petugas Dinas",
      name: "Petugas Dinas",
      email: "dinas@sipengmas.local",
      password: "dinas123",
      role: "dinas",
      telepon: "081234567891",
      status: "aktif",
      created_at: new Date().toISOString(),
    },
    {
      id: "masyarakat-001",
      nama: "Masyarakat",
      name: "Masyarakat",
      email: "masyarakat@sipengmas.local",
      password: "warga123",
      role: "masyarakat",
      telepon: "081234567892",
      status: "aktif",
      created_at: new Date().toISOString(),
    },
  ];

  let changed = false;

  defaultUsers.forEach((defaultUser) => {
    const exists = users.some(
      (user) =>
        String(user.email).toLowerCase() ===
        defaultUser.email.toLowerCase()
    );

    if (!exists) {
      users.push(defaultUser);
      changed = true;
    }
  });

  if (changed || !localStorage.getItem(STORAGE_KEYS.USERS)) {
    writeStorage(STORAGE_KEYS.USERS, users);
  }

  return users;
};

/* Kompatibilitas dengan Login.jsx */
export const ensureDefaultAdmin = () => {
  return ensureDefaultAccounts();
};

/* =========================================================
   AUTHENTICATION
========================================================= */

export const getCurrentUser = () => {
  const sessionUser = readStorage(STORAGE_KEYS.USER, null);

  if (!sessionUser) return null;

  const users = getUsersStorage();

  const latestUser = users.find(
    (user) =>
      toId(user.id) === toId(sessionUser.id) ||
      String(user.email).toLowerCase() ===
        String(sessionUser.email).toLowerCase()
  );

  if (!latestUser) return sessionUser;

  return {
    ...latestUser,
    role: normalizeRole(latestUser.role),
  };
};

export const isLoggedIn = () => {
  return Boolean(
    localStorage.getItem(STORAGE_KEYS.TOKEN) &&
    getCurrentUser()
  );
};

export const loginUser = (credentials = {}) => {
  ensureDefaultAccounts();

  const email = String(credentials.email || "")
    .trim()
    .toLowerCase();

  const password = String(credentials.password || "");

  const requestedRole = credentials.role
    ? normalizeRole(credentials.role)
    : "";

  if (!email || !password) {
    throw new Error("Email dan password wajib diisi.");
  }

  const users = getUsersStorage();

  const user = users.find(
    (item) =>
      String(item.email).toLowerCase() === email &&
      String(item.password) === password
  );

  if (!user) {
    throw new Error("Email atau password salah.");
  }

  if (
    requestedRole &&
    normalizeRole(user.role) !== requestedRole
  ) {
    throw new Error("Role akun tidak sesuai.");
  }

  if (user.status === "nonaktif") {
    throw new Error("Akun sedang dinonaktifkan.");
  }

  const safeUser = {
    ...user,
    role: normalizeRole(user.role),
  };

  localStorage.setItem(
    STORAGE_KEYS.USER,
    JSON.stringify(safeUser)
  );

  localStorage.setItem(
    STORAGE_KEYS.TOKEN,
    `demo-token-${Date.now()}`
  );

  emitChange({ type: "login" });

  return safeUser;
};

export const logoutUser = () => {
  localStorage.removeItem(STORAGE_KEYS.USER);
  localStorage.removeItem(STORAGE_KEYS.TOKEN);

  emitChange({ type: "logout" });

  return true;
};

export const registerUser = (payload = {}) => {
  const users = getUsersStorage();

  const email = String(payload.email || "")
    .trim()
    .toLowerCase();

  const nama = payload.nama || payload.name;

  if (!nama || !email || !payload.password) {
    throw new Error("Nama, email, dan password wajib diisi.");
  }

  if (
    users.some(
      (user) => String(user.email).toLowerCase() === email
    )
  ) {
    throw new Error("Email sudah terdaftar.");
  }

  const newUser = {
    id: makeId("masyarakat"),
    nama,
    name: nama,
    email,
    password: String(payload.password),
    role: "masyarakat",
    telepon: payload.telepon || payload.phone || "",
    alamat: payload.alamat || payload.address || "",
    status: "aktif",
    created_at: new Date().toISOString(),
  };

  users.push(newUser);
  writeStorage(STORAGE_KEYS.USERS, users);

  const { password, ...safeUser } = newUser;
  return safeUser;
};

/* =========================================================
   USER MANAGEMENT
========================================================= */

export const updateUserProfile = (payload = {}) => {
  const currentUser = getCurrentUser();

  if (!currentUser) {
    throw new Error("Silakan login terlebih dahulu.");
  }

  const users = getUsersStorage();

  const index = users.findIndex(
    (user) => toId(user.id) === toId(currentUser.id)
  );

  if (index === -1) {
    throw new Error("Pengguna tidak ditemukan.");
  }

  const updated = {
    ...users[index],
    ...payload,
    id: users[index].id,
    role: users[index].role,
    updated_at: new Date().toISOString(),
  };

  if (payload.nama || payload.name) {
    updated.nama = payload.nama || payload.name;
    updated.name = updated.nama;
  }

  if (payload.telepon || payload.phone) {
    updated.telepon = payload.telepon || payload.phone;
    updated.phone = updated.telepon;
  }

  users[index] = updated;
  writeStorage(STORAGE_KEYS.USERS, users);

  localStorage.setItem(
    STORAGE_KEYS.USER,
    JSON.stringify(updated)
  );

  emitChange({ type: "profile-updated" });

  return updated;
};

export const getAllUsers = () => {
  const currentUser = getCurrentUser();

  if (!currentUser || normalizeRole(currentUser.role) !== "admin") {
    return [];
  }

  return getUsersStorage().map(({ password, ...user }) => ({
    ...user,
    role: normalizeRole(user.role),
  }));
};

export const getDinasUsers = () =>
  getUsersStorage()
    .filter((user) => normalizeRole(user.role) === "dinas")
    .map(({ password, ...user }) => user);

export const getMasyarakatUsers = () =>
  getUsersStorage()
    .filter((user) => normalizeRole(user.role) === "masyarakat")
    .map(({ password, ...user }) => user);

export const createStaffUser = (payload = {}) => {
  const currentUser = getCurrentUser();

  if (!currentUser || normalizeRole(currentUser.role) !== "admin") {
    throw new Error("Hanya admin yang dapat membuat akun Dinas.");
  }

  const users = getUsersStorage();
  const email = String(payload.email || "").trim().toLowerCase();

  if (!email || !payload.password) {
    throw new Error("Email dan password wajib diisi.");
  }

  if (
    users.some(
      (user) => String(user.email).toLowerCase() === email
    )
  ) {
    throw new Error("Email sudah digunakan.");
  }

  const nama = payload.nama || payload.name || "Petugas Dinas";

  const newUser = {
    id: makeId("dinas"),
    nama,
    name: nama,
    email,
    password: String(payload.password),
    role: "dinas",
    telepon: payload.telepon || payload.phone || "",
    alamat: payload.alamat || payload.address || "",
    status: "aktif",
    created_at: new Date().toISOString(),
  };

  users.push(newUser);
  writeStorage(STORAGE_KEYS.USERS, users);

  const { password, ...safeUser } = newUser;
  return safeUser;
};

export const deleteUser = (userId) => {
  const currentUser = getCurrentUser();

  if (!currentUser || normalizeRole(currentUser.role) !== "admin") {
    throw new Error("Hanya admin yang dapat menghapus pengguna.");
  }

  if (toId(currentUser.id) === toId(userId)) {
    throw new Error("Tidak dapat menghapus akun sendiri.");
  }

  const users = getUsersStorage().filter(
    (user) => toId(user.id) !== toId(userId)
  );

  writeStorage(STORAGE_KEYS.USERS, users);

  return true;
};

/* =========================================================
   COMPLAINT HELPERS
========================================================= */

const getComplaintOwnerId = (item) =>
  item.user_id ||
  item.userId ||
  item.masyarakat_id ||
  item.pelapor_id ||
  item.created_by ||
  item.createdBy ||
  "";

const getComplaintDinasId = (item) =>
  item.dinas_id ||
  item.dinasId ||
  item.assigned_to ||
  item.assignedTo ||
  "";

const enrichComplaint = (complaint) => {
  const users = getUsersStorage();

  const ownerId = getComplaintOwnerId(complaint);
  const dinasId = getComplaintDinasId(complaint);

  const owner = users.find(
    (user) => toId(user.id) === toId(ownerId)
  );

  const dinas = users.find(
    (user) => toId(user.id) === toId(dinasId)
  );

  return {
    ...complaint,

    user_id: ownerId,
    userId: ownerId,
    masyarakat_id: ownerId,

    nama_pelapor:
      complaint.nama_pelapor ||
      complaint.nama ||
      complaint.name ||
      owner?.nama ||
      owner?.name ||
      "Masyarakat",

    nama:
      complaint.nama ||
      complaint.nama_pelapor ||
      owner?.nama ||
      owner?.name ||
      "Masyarakat",

    dinas_id: dinasId,
    dinasId,
    assigned_to: dinasId,
    assignedTo: dinasId,

    nama_dinas:
      complaint.nama_dinas ||
      complaint.dinas_name ||
      dinas?.nama ||
      dinas?.name ||
      "",

    title: complaint.title || complaint.judul || "",
    judul: complaint.judul || complaint.title || "",

    description:
      complaint.description || complaint.deskripsi || "",

    deskripsi:
      complaint.deskripsi || complaint.description || "",

    location:
      complaint.location ||
      complaint.lokasi ||
      complaint.alamat ||
      "",

    lokasi:
      complaint.lokasi ||
      complaint.location ||
      complaint.alamat ||
      "",
  };
};

/* =========================================================
   CREATE COMPLAINT
========================================================= */

export const createComplaint = (payload = {}) => {
  const currentUser = getCurrentUser();

  if (!currentUser) {
    throw new Error("Silakan login terlebih dahulu.");
  }

  if (normalizeRole(currentUser.role) !== "masyarakat") {
    throw new Error("Hanya masyarakat yang dapat membuat pengaduan.");
  }

  const title = payload.title || payload.judul || "";
  const description = payload.description || payload.deskripsi || "";

  if (!String(title).trim() || !String(description).trim()) {
    throw new Error("Judul dan deskripsi wajib diisi.");
  }

  const complaints = getComplaintsStorage();

  const newComplaint = {
    id: makeId("pengaduan"),

    title: String(title).trim(),
    judul: String(title).trim(),

    category: payload.category || payload.kategori || "Umum",
    kategori: payload.kategori || payload.category || "Umum",

    description: String(description).trim(),
    deskripsi: String(description).trim(),

    location:
      payload.location || payload.lokasi || payload.alamat || "",

    lokasi:
      payload.lokasi || payload.location || payload.alamat || "",

    alamat:
      payload.alamat || payload.location || payload.lokasi || "",

    tanggal_kejadian:
      payload.tanggal_kejadian ||
      payload.tanggalKejadian ||
      "",

    photo: payload.photo || payload.foto || null,
    foto: payload.foto || payload.photo || null,

    user_id: currentUser.id,
    userId: currentUser.id,
    masyarakat_id: currentUser.id,
    created_by: currentUser.id,

    nama_pelapor: currentUser.nama || currentUser.name,
    nama: currentUser.nama || currentUser.name,
    email_pelapor: currentUser.email,

    status: "Menunggu",

    dinas_id: null,
    dinasId: null,
    assigned_to: null,
    assignedTo: null,
    nama_dinas: "",

    hasil_pengerjaan_dinas: "",

    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  complaints.unshift(newComplaint);
  writeStorage(STORAGE_KEYS.COMPLAINTS, complaints);

  return enrichComplaint(newComplaint);
};

/* =========================================================
   GET COMPLAINTS
========================================================= */

export const getComplaints = () => {
  const currentUser = getCurrentUser();

  if (!currentUser) return [];

  const complaints = getComplaintsStorage();
  const role = normalizeRole(currentUser.role);

  if (role === "admin") {
    return complaints.map(enrichComplaint);
  }

  if (role === "dinas") {
    return complaints
      .filter(
        (item) =>
          toId(getComplaintDinasId(item)) === toId(currentUser.id)
      )
      .map(enrichComplaint);
  }

  if (role === "masyarakat") {
    return complaints
      .filter(
        (item) =>
          toId(getComplaintOwnerId(item)) === toId(currentUser.id)
      )
      .map(enrichComplaint);
  }

  return [];
};

export const getMyComplaints = () => {
  const currentUser = getCurrentUser();

  if (!currentUser) return [];

  return getComplaintsStorage()
    .filter(
      (item) =>
        toId(getComplaintOwnerId(item)) === toId(currentUser.id)
    )
    .map(enrichComplaint);
};

export const getAllComplaints = () => {
  const currentUser = getCurrentUser();

  if (!currentUser || normalizeRole(currentUser.role) !== "admin") {
    return [];
  }

  return getComplaintsStorage().map(enrichComplaint);
};

export const getDinasComplaints = () => {
  const currentUser = getCurrentUser();

  if (!currentUser || normalizeRole(currentUser.role) !== "dinas") {
    return [];
  }

  return getComplaintsStorage()
    .filter(
      (item) =>
        toId(getComplaintDinasId(item)) === toId(currentUser.id)
    )
    .map(enrichComplaint);
};

export const getComplaintById = (complaintId) => {
  const currentUser = getCurrentUser();

  if (!currentUser) return null;

  const complaint = getComplaintsStorage().find(
    (item) => toId(item.id) === toId(complaintId)
  );

  if (!complaint) return null;

  const role = normalizeRole(currentUser.role);

  if (
    role === "masyarakat" &&
    toId(getComplaintOwnerId(complaint)) !== toId(currentUser.id)
  ) {
    return null;
  }

  if (
    role === "dinas" &&
    toId(getComplaintDinasId(complaint)) !== toId(currentUser.id)
  ) {
    return null;
  }

  return enrichComplaint(complaint);
};

/* =========================================================
   UPDATE COMPLAINT
========================================================= */

export const updateComplaint = (complaintId, payload = {}) => {
  const currentUser = getCurrentUser();

  if (!currentUser) {
    throw new Error("Silakan login terlebih dahulu.");
  }

  const complaints = getComplaintsStorage();

  const index = complaints.findIndex(
    (item) => toId(item.id) === toId(complaintId)
  );

  if (index === -1) {
    throw new Error("Pengaduan tidak ditemukan.");
  }

  const complaint = complaints[index];
  const role = normalizeRole(currentUser.role);

  if (
    role === "masyarakat" &&
    toId(getComplaintOwnerId(complaint)) !== toId(currentUser.id)
  ) {
    throw new Error("Kamu tidak memiliki akses ke pengaduan ini.");
  }

  if (
    role === "dinas" &&
    toId(getComplaintDinasId(complaint)) !== toId(currentUser.id)
  ) {
    throw new Error("Pengaduan bukan tugas Dinas kamu.");
  }

  if (!["admin", "dinas", "masyarakat"].includes(role)) {
    throw new Error("Akses tidak diizinkan.");
  }

  const updated = {
    ...complaint,
    ...payload,
    id: complaint.id,
    updated_at: new Date().toISOString(),
  };

  if (role !== "admin") {
    const ownerId = getComplaintOwnerId(complaint);

    updated.user_id = ownerId;
    updated.userId = ownerId;
    updated.masyarakat_id = ownerId;
  }

  if (role === "dinas") {
    const dinasId = getComplaintDinasId(complaint);

    updated.dinas_id = dinasId;
    updated.dinasId = dinasId;
    updated.assigned_to = dinasId;
    updated.assignedTo = dinasId;
  }

  complaints[index] = updated;
  writeStorage(STORAGE_KEYS.COMPLAINTS, complaints);

  return enrichComplaint(updated);
};

/* =========================================================
   ASSIGN COMPLAINT TO DINAS
========================================================= */

export const assignComplaintToDinas = (complaintId, dinasId) => {
  const currentUser = getCurrentUser();

  if (!currentUser || normalizeRole(currentUser.role) !== "admin") {
    throw new Error("Hanya admin yang dapat menugaskan Dinas.");
  }

  const dinas = getUsersStorage().find(
    (user) =>
      toId(user.id) === toId(dinasId) &&
      normalizeRole(user.role) === "dinas"
  );

  if (!dinas) {
    throw new Error("Akun Dinas tidak ditemukan.");
  }

  const complaints = getComplaintsStorage();

  const index = complaints.findIndex(
    (item) => toId(item.id) === toId(complaintId)
  );

  if (index === -1) {
    throw new Error("Pengaduan tidak ditemukan.");
  }

  const updated = {
    ...complaints[index],

    dinas_id: dinas.id,
    dinasId: dinas.id,
    assigned_to: dinas.id,
    assignedTo: dinas.id,

    nama_dinas: dinas.nama || dinas.name,
    dinas_name: dinas.nama || dinas.name,

    status: "Ditugaskan",
    updated_at: new Date().toISOString(),
  };

  complaints[index] = updated;
  writeStorage(STORAGE_KEYS.COMPLAINTS, complaints);

  return enrichComplaint(updated);
};

export const unassignComplaint = (complaintId) => {
  const currentUser = getCurrentUser();

  if (!currentUser || normalizeRole(currentUser.role) !== "admin") {
    throw new Error("Hanya admin yang dapat membatalkan penugasan.");
  }

  const complaints = getComplaintsStorage();

  const index = complaints.findIndex(
    (item) => toId(item.id) === toId(complaintId)
  );

  if (index === -1) {
    throw new Error("Pengaduan tidak ditemukan.");
  }

  const updated = {
    ...complaints[index],
    dinas_id: null,
    dinasId: null,
    assigned_to: null,
    assignedTo: null,
    nama_dinas: "",
    dinas_name: "",
    status: "Menunggu",
    updated_at: new Date().toISOString(),
  };

  complaints[index] = updated;
  writeStorage(STORAGE_KEYS.COMPLAINTS, complaints);

  return enrichComplaint(updated);
};

/* =========================================================
   DELETE COMPLAINT
========================================================= */

export const deleteComplaint = (complaintId) => {
  const currentUser = getCurrentUser();

  if (!currentUser || normalizeRole(currentUser.role) !== "admin") {
    throw new Error("Hanya admin yang dapat menghapus pengaduan.");
  }

  if (!complaintId) {
    throw new Error("ID pengaduan tidak valid.");
  }

  const complaints = getComplaintsStorage();
  const exists = complaints.some(
    (item) => toId(item.id) === toId(complaintId)
  );

  if (!exists) {
    throw new Error("Pengaduan tidak ditemukan.");
  }

  const nextComplaints = complaints.filter(
    (item) => toId(item.id) !== toId(complaintId)
  );
  writeStorage(STORAGE_KEYS.COMPLAINTS, nextComplaints);

  const reports = getReportsStorage();
  const nextReports = reports.filter(
    (rep) =>
      toId(rep.complaint_id || rep.complaintId) !== toId(complaintId)
  );
  if (nextReports.length !== reports.length) {
    writeStorage(STORAGE_KEYS.WORK_REPORTS, nextReports);
  }

  return true;
};

/* =========================================================
   WORK REPORT HELPERS
========================================================= */

const enrichWorkReport = (report) => {
  const users = getUsersStorage();

  const dinasId =
    report.dinas_id ||
    report.dinasId ||
    report.created_by ||
    "";

  const dinas = users.find(
    (user) => toId(user.id) === toId(dinasId)
  );

  const complaint = getComplaintsStorage().find(
    (item) =>
      toId(item.id) ===
      toId(report.complaint_id || report.complaintId)
  );

  return {
    ...report,

    dinas_id: dinasId,
    dinasId,

    nama_dinas:
      report.nama_dinas ||
      dinas?.nama ||
      dinas?.name ||
      "Petugas Dinas",

    complaint_id:
      report.complaint_id || report.complaintId || "",

    complaintId:
      report.complaintId || report.complaint_id || "",

    complaint_title:
      report.complaint_title ||
      report.title_pengaduan ||
      complaint?.title ||
      complaint?.judul ||
      "",

    hasil:
      report.hasil ||
      report.result ||
      report.hasil_pekerjaan ||
      "",

    result:
      report.result ||
      report.hasil ||
      report.hasil_pekerjaan ||
      "",
  };
};

/* =========================================================
   CREATE WORK REPORT
========================================================= */

export const createWorkReport = (payload = {}) => {
  const currentUser = getCurrentUser();

  if (!currentUser || normalizeRole(currentUser.role) !== "dinas") {
    throw new Error("Hanya Dinas yang dapat membuat laporan pekerjaan.");
  }

  const complaintId =
    payload.complaintId ||
    payload.complaint_id ||
    payload.pengaduan_id;

  if (!complaintId) {
    throw new Error("Pilih pengaduan terlebih dahulu.");
  }

  const complaints = getComplaintsStorage();

  const complaintIndex = complaints.findIndex(
    (item) => toId(item.id) === toId(complaintId)
  );

  if (complaintIndex === -1) {
    throw new Error("Pengaduan tidak ditemukan.");
  }

  const complaint = complaints[complaintIndex];

  if (
    toId(getComplaintDinasId(complaint)) !== toId(currentUser.id)
  ) {
    throw new Error("Pengaduan bukan tugas Dinas kamu.");
  }

  const result =
    payload.result ||
    payload.hasil ||
    payload.hasil_pekerjaan ||
    payload.description ||
    "";

  if (!String(result).trim()) {
    throw new Error("Hasil pengerjaan wajib diisi.");
  }

  const reports = getReportsStorage();

  const newReport = {
    id: makeId("laporan"),

    complaint_id: complaint.id,
    complaintId: complaint.id,

    complaint_title:
      complaint.title || complaint.judul || "",

    title:
      payload.title ||
      payload.judul ||
      complaint.title ||
      complaint.judul ||
      "Laporan Pekerjaan",

    description:
      payload.description ||
      payload.deskripsi ||
      result,

    deskripsi:
      payload.deskripsi ||
      payload.description ||
      result,

    result: String(result).trim(),
    hasil: String(result).trim(),
    hasil_pekerjaan: String(result).trim(),

    dinas_id: currentUser.id,
    dinasId: currentUser.id,
    created_by: currentUser.id,

    nama_dinas: currentUser.nama || currentUser.name,

    status: "Menunggu Persetujuan",
    approval_status: "Menunggu",
    status_persetujuan: "Menunggu",
    approved: false,

    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  reports.unshift(newReport);
  writeStorage(STORAGE_KEYS.WORK_REPORTS, reports);

  complaints[complaintIndex] = {
    ...complaint,
    status: "Menunggu Persetujuan",
    hasil_pengerjaan_dinas: String(result).trim(),
    updated_at: new Date().toISOString(),
  };

  writeStorage(STORAGE_KEYS.COMPLAINTS, complaints);

  return enrichWorkReport(newReport);
};

/* =========================================================
   GET WORK REPORTS
========================================================= */

export const getWorkReports = () => {
  const currentUser = getCurrentUser();

  if (!currentUser) return [];

  const role = normalizeRole(currentUser.role);
  const reports = getReportsStorage();

  if (role === "admin") {
    return reports.map(enrichWorkReport);
  }

  if (role === "dinas") {
    return reports
      .filter(
        (report) =>
          toId(
            report.dinas_id ||
            report.dinasId ||
            report.created_by
          ) === toId(currentUser.id)
      )
      .map(enrichWorkReport);
  }

  return [];
};

export const getAllWorkReports = () => {
  const currentUser = getCurrentUser();

  if (!currentUser || normalizeRole(currentUser.role) !== "admin") {
    return [];
  }

  return getReportsStorage().map(enrichWorkReport);
};

export const getPendingWorkReports = () => {
  return getAllWorkReports().filter((report) => {
    const status = String(
      report.approval_status ||
      report.status_persetujuan ||
      report.status ||
      ""
    ).toLowerCase();

    return [
      "menunggu",
      "menunggu persetujuan",
      "pending",
    ].includes(status);
  });
};

/* =========================================================
   APPROVE WORK REPORT
========================================================= */

export const approveWorkReport = (reportId) => {
  const currentUser = getCurrentUser();

  if (!currentUser || normalizeRole(currentUser.role) !== "admin") {
    throw new Error("Hanya admin yang dapat menyetujui laporan.");
  }

  const reports = getReportsStorage();

  const reportIndex = reports.findIndex(
    (item) => toId(item.id) === toId(reportId)
  );

  if (reportIndex === -1) {
    throw new Error("Laporan tidak ditemukan.");
  }

  const report = reports[reportIndex];

  const updatedReport = {
    ...report,
    status: "Disetujui",
    approval_status: "Disetujui",
    status_persetujuan: "Disetujui",
    approved: true,
    approved_by: currentUser.id,
    approved_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  reports[reportIndex] = updatedReport;
  writeStorage(STORAGE_KEYS.WORK_REPORTS, reports);

  const complaintId =
    report.complaint_id || report.complaintId;

  const complaints = getComplaintsStorage();

  const complaintIndex = complaints.findIndex(
    (item) => toId(item.id) === toId(complaintId)
  );

  if (complaintIndex !== -1) {
    complaints[complaintIndex] = {
      ...complaints[complaintIndex],
      status: "Selesai",
      hasil_pengerjaan_dinas:
        report.result ||
        report.hasil ||
        report.hasil_pekerjaan ||
        "",
      completed_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    writeStorage(STORAGE_KEYS.COMPLAINTS, complaints);
  }

  return enrichWorkReport(updatedReport);
};

/* =========================================================
   REJECT WORK REPORT
========================================================= */

export const rejectWorkReport = (reportId, reason = "") => {
  const currentUser = getCurrentUser();

  if (!currentUser || normalizeRole(currentUser.role) !== "admin") {
    throw new Error("Hanya admin yang dapat menolak laporan.");
  }

  const reports = getReportsStorage();

  const reportIndex = reports.findIndex(
    (item) => toId(item.id) === toId(reportId)
  );

  if (reportIndex === -1) {
    throw new Error("Laporan tidak ditemukan.");
  }

  const report = reports[reportIndex];

  const updatedReport = {
    ...report,
    status: "Ditolak",
    approval_status: "Ditolak",
    status_persetujuan: "Ditolak",
    approved: false,
    rejection_reason: reason,
    catatan_penolakan: reason,
    rejected_by: currentUser.id,
    rejected_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  reports[reportIndex] = updatedReport;
  writeStorage(STORAGE_KEYS.WORK_REPORTS, reports);

  const complaintId =
    report.complaint_id || report.complaintId;

  const complaints = getComplaintsStorage();

  const complaintIndex = complaints.findIndex(
    (item) => toId(item.id) === toId(complaintId)
  );

  if (complaintIndex !== -1) {
    complaints[complaintIndex] = {
      ...complaints[complaintIndex],
      status: "Diproses",
      updated_at: new Date().toISOString(),
    };

    writeStorage(STORAGE_KEYS.COMPLAINTS, complaints);
  }

  return enrichWorkReport(updatedReport);
};

/* =========================================================
   DELETE WORK REPORT
========================================================= */

export const deleteWorkReport = (reportId) => {
  const currentUser = getCurrentUser();

  if (!currentUser || normalizeRole(currentUser.role) !== "admin") {
    throw new Error("Hanya admin yang dapat menghapus laporan.");
  }

  if (!reportId) {
    throw new Error("ID laporan tidak valid.");
  }

  const reports = getReportsStorage();

  const reportIndex = reports.findIndex(
    (item) => toId(item.id) === toId(reportId)
  );

  if (reportIndex === -1) {
    throw new Error("Laporan tidak ditemukan.");
  }

  const targetReport = reports[reportIndex];
  const nextReports = reports.filter(
    (item) => toId(item.id) !== toId(reportId)
  );

  writeStorage(STORAGE_KEYS.WORK_REPORTS, nextReports);

  const complaintId =
    targetReport.complaint_id || targetReport.complaintId;

  if (complaintId) {
    const complaints = getComplaintsStorage();
    const complaintIndex = complaints.findIndex(
      (item) => toId(item.id) === toId(complaintId)
    );

    if (complaintIndex !== -1) {
      const currentStatus = String(
        complaints[complaintIndex].status || ""
      )
        .toLowerCase()
        .trim();

      if (currentStatus === "menunggu persetujuan") {
        complaints[complaintIndex] = {
          ...complaints[complaintIndex],
          status: "Diproses",
          updated_at: new Date().toISOString(),
        };

        writeStorage(STORAGE_KEYS.COMPLAINTS, complaints);
      }
    }
  }

  return true;
};

/* =========================================================
   DASHBOARD STATISTICS
========================================================= */

export const getStats = () => {
  const currentUser = getCurrentUser();

  if (!currentUser) {
    return {
      total: 0,
      totalPengaduan: 0,
      menunggu: 0,
      ditugaskan: 0,
      diproses: 0,
      selesai: 0,
      ditolak: 0,
      totalDinas: 0,
      totalMasyarakat: 0,
      totalLaporan: 0,
      laporanMenunggu: 0,
    };
  }

  const complaints = getComplaints();
  const reports = getWorkReports();

  const countStatus = (statuses) =>
    complaints.filter((item) =>
      statuses.includes(
        String(item.status || "").toLowerCase()
      )
    ).length;

  return {
    total: complaints.length,
    totalPengaduan: complaints.length,

    menunggu: countStatus(["menunggu", "baru"]),

    ditugaskan: countStatus(["ditugaskan", "assigned"]),

    diproses: countStatus([
      "diproses",
      "dalam proses",
      "menunggu persetujuan",
    ]),

    selesai: countStatus([
      "selesai",
      "completed",
      "complete",
      "approved",
      "disetujui",
    ]),

    ditolak: countStatus(["ditolak", "rejected"]),

    totalDinas: getDinasUsers().length,
    totalMasyarakat: getMasyarakatUsers().length,

    totalLaporan: reports.length,

    laporanMenunggu: reports.filter((report) =>
      ["menunggu", "menunggu persetujuan", "pending"].includes(
        String(
          report.approval_status ||
          report.status_persetujuan ||
          report.status ||
          ""
        ).toLowerCase()
      )
    ).length,
  };
};

export const getDashboardStats = () => getStats();

export const getDinasStats = () => getStats();

/* =========================================================
   RESET DEMO DATA
========================================================= */

export const resetDemoData = () => {
  Object.values(STORAGE_KEYS).forEach((key) => {
    localStorage.removeItem(key);
  });

  ensureDefaultAccounts();

  emitChange({ type: "demo-reset" });

  return true;
};

/* =========================================================
   INITIALIZATION
========================================================= */

if (typeof window !== "undefined") {
  ensureDefaultAccounts();
}

/* =========================================================
   DEFAULT EXPORT
========================================================= */

const api = {
  normalizeRole,

  ensureDefaultAccounts,
  ensureDefaultAdmin,

  getCurrentUser,
  isLoggedIn,
  loginUser,
  logoutUser,
  registerUser,

  updateUserProfile,
  getAllUsers,
  getDinasUsers,
  getMasyarakatUsers,
  createStaffUser,
  deleteUser,

  createComplaint,
  getComplaints,
  getMyComplaints,
  getAllComplaints,
  getDinasComplaints,
  getComplaintById,
  updateComplaint,
  assignComplaintToDinas,
  unassignComplaint,
  deleteComplaint,

  createWorkReport,
  getWorkReports,
  getAllWorkReports,
  getPendingWorkReports,
  approveWorkReport,
  rejectWorkReport,
  deleteWorkReport,

  getStats,
  getDashboardStats,
  getDinasStats,

  resetDemoData,
};

export default api;