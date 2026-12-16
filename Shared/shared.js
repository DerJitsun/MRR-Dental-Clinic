/* ============================================================
   MRR CLINIC - Shared Database, Helpers & Role Navigation
   Relational columns aligned with Version 2 MySQL Case Study:
   user_id, doctor_id, service_id, patient_id, appointment_id, billing_id
   ============================================================ */

const CLINIC_DB_VERSION = "v1-lab-relational-1";

// 1. Default Demo Accounts (Admin, Cashier, User)
const DEFAULT_USERS = [
  { user_id: 1, username: "admin", password: "admin123", full_name: "Dr. Justin Vergara", role: "Admin", patient_id: null, status: "Active" },
  { user_id: 2, username: "cashier", password: "cashier123", full_name: "Clara Mendoza", role: "Cashier", patient_id: null, status: "Active" },
  { user_id: 3, username: "user", password: "user123", full_name: "Maria Santos", role: "User", patient_id: 1, status: "Active" }
];

// 2. Four Clinic Specialists
const DEFAULT_DOCTORS = [
  { doctor_id: 1, full_name: "Dr. Justin Vergara", specialty: "General and Preventive Dentist", initials: "JV", schedule: "Mon - Sat, 9:00 AM - 5:00 PM", status: "Active" },
  { doctor_id: 2, full_name: "Dr. Russell Rosal", specialty: "Prosthodontist and Cosmetic Dentist", initials: "RR", schedule: "Tue - Sat, 10:00 AM - 6:00 PM", status: "Active" },
  { doctor_id: 3, full_name: "Dr. Cedric Bucad", specialty: "Orthodontist and Alignment Specialist", initials: "CB", schedule: "Mon, Wed, Fri, Sat, 9:00 AM - 5:00 PM", status: "Active" },
  { doctor_id: 4, full_name: "Dr. Roy Sagucio", specialty: "Oral Surgery, Endodontics, and Gum Specialist", initials: "RS", schedule: "Tue, Thu, Sat, 9:00 AM - 5:00 PM", status: "Active" }
];

// 3. All 25 Assigned Dental Services (linked via doctor_id)
const DEFAULT_SERVICES = [
  // Dr. Justin Vergara (doctor_id: 1)
  { service_id: 1, doctor_id: 1, service_name: "Dental Consultation", description: "Routine oral checkup", standard_fee: 500 },
  { service_id: 2, doctor_id: 1, service_name: "Oral Prophylaxis", description: "Professional teeth cleaning", standard_fee: 1000 },
  { service_id: 3, doctor_id: 1, service_name: "Dental X Rays", description: "Diagnostic tooth and jaw imaging", standard_fee: 800 },
  { service_id: 4, doctor_id: 1, service_name: "Fluoride Treatment", description: "Enamel strengthening", standard_fee: 700 },
  { service_id: 5, doctor_id: 1, service_name: "Dental Sealants", description: "Protective coating for molars", standard_fee: 900 },
  { service_id: 6, doctor_id: 1, service_name: "Dental Fillings", description: "Cavity restoration", standard_fee: 1200 },
  { service_id: 7, doctor_id: 1, service_name: "Temporary Fillings", description: "Short term tooth protection", standard_fee: 600 },

  // Dr. Russell Rosal (doctor_id: 2)
  { service_id: 8, doctor_id: 2, service_name: "Dental Bonding", description: "Chipped or cracked tooth repair", standard_fee: 1800 },
  { service_id: 9, doctor_id: 2, service_name: "Inlays and Onlays", description: "Custom partial tooth restorations", standard_fee: 4500 },
  { service_id: 10, doctor_id: 2, service_name: "Dental Crowns", description: "Protective tooth caps", standard_fee: 7500 },
  { service_id: 11, doctor_id: 2, service_name: "Dental Bridges", description: "Fixed missing tooth replacement", standard_fee: 12000 },
  { service_id: 12, doctor_id: 2, service_name: "Complete Dentures", description: "Full removable false teeth", standard_fee: 15000 },
  { service_id: 13, doctor_id: 2, service_name: "Partial Dentures", description: "Partial removable false teeth", standard_fee: 8500 },
  { service_id: 14, doctor_id: 2, service_name: "Teeth Whitening", description: "Professional stain removal", standard_fee: 6000 },
  { service_id: 15, doctor_id: 2, service_name: "Dental Veneers", description: "Cosmetic front tooth shells", standard_fee: 9500 },

  // Dr. Cedric Bucad (doctor_id: 3)
  { service_id: 16, doctor_id: 3, service_name: "Orthodontic Consultation", description: "Bite and alignment assessment", standard_fee: 800 },
  { service_id: 17, doctor_id: 3, service_name: "Metal Braces", description: "Traditional teeth straightening", standard_fee: 35000 },
  { service_id: 18, doctor_id: 3, service_name: "Self Ligating Braces", description: "Low friction braces such as Damon", standard_fee: 55000 },
  { service_id: 19, doctor_id: 3, service_name: "Clear Aligners", description: "Removable transparent trays", standard_fee: 75000 },
  { service_id: 20, doctor_id: 3, service_name: "Dental Retainers", description: "Post braces alignment maintenance", standard_fee: 4500 },

  // Dr. Roy Sagucio (doctor_id: 4)
  { service_id: 21, doctor_id: 4, service_name: "Root Canal Therapy", description: "Infected nerve removal", standard_fee: 6500 },
  { service_id: 22, doctor_id: 4, service_name: "Dental Implants", description: "Permanent artificial tooth roots", standard_fee: 45000 },
  { service_id: 23, doctor_id: 4, service_name: "Simple Extraction", description: "Standard tooth removal", standard_fee: 1200 },
  { service_id: 24, doctor_id: 4, service_name: "Wisdom Tooth Removal", description: "Surgical extraction of impacted teeth", standard_fee: 8000 },
  { service_id: 25, doctor_id: 4, service_name: "Gum Treatment", description: "Deep cleaning for gum disease", standard_fee: 2500 }
];

// 4. Sample Patients, Appointments, and Billing Records
const DEFAULT_PATIENTS = [
  { patient_id: 1, full_name: "Maria Santos", email: "maria.santos@email.com", phone: "0917-555-0101", birth_date: "1998-04-12", address: "Quezon City, Metro Manila", notes: "No known drug allergies" },
  { patient_id: 2, full_name: "Juan Dela Cruz", email: "juan.delacruz@email.com", phone: "0918-555-0102", birth_date: "1992-09-23", address: "Pasig City, Metro Manila", notes: "Sensitive lower molars" },
  { patient_id: 3, full_name: "Angela Reyes", email: "angela.reyes@email.com", phone: "0919-555-0103", birth_date: "2001-01-17", address: "Makati City, Metro Manila", notes: "Ongoing braces consultation" },
  { patient_id: 4, full_name: "Paolo Villanueva", email: "paolo.v@email.com", phone: "0920-555-0104", birth_date: "1989-11-05", address: "Taguig City, Metro Manila", notes: "Prefers Saturday mornings" },
  { patient_id: 5, full_name: "Camille Bautista", email: "camille.b@email.com", phone: "0921-555-0105", birth_date: "1996-07-30", address: "Mandaluyong City, Metro Manila", notes: "Regular 6-month cleaning" }
];

const DEFAULT_APPOINTMENTS = [
  { appointment_id: 1, patient_id: 1, doctor_id: 1, service_id: 2, appointment_date: "2026-12-12", appointment_time: "09:00", status: "Completed", notes: "Saturday routine cleaning" },
  { appointment_id: 2, patient_id: 2, doctor_id: 4, service_id: 23, appointment_date: "2026-12-12", appointment_time: "10:30", status: "Completed", notes: "Saturday extraction follow-up" },
  { appointment_id: 3, patient_id: 3, doctor_id: 3, service_id: 17, appointment_date: "2026-12-12", appointment_time: "13:00", status: "Scheduled", notes: "Saturday braces installation" },
  { appointment_id: 4, patient_id: 4, doctor_id: 1, service_id: 2, appointment_date: "2026-12-19", appointment_time: "09:30", status: "Scheduled", notes: "Saturday peak morning slot" },
  { appointment_id: 5, patient_id: 5, doctor_id: 2, service_id: 14, appointment_date: "2026-12-19", appointment_time: "11:00", status: "Scheduled", notes: "Saturday whitening session" },
  { appointment_id: 6, patient_id: 1, doctor_id: 1, service_id: 1, appointment_date: "2026-12-20", appointment_time: "14:00", status: "Scheduled", notes: "Follow-up dental checkup" },
  { appointment_id: 7, patient_id: 2, doctor_id: 1, service_id: 6, appointment_date: "2026-12-16", appointment_time: "15:00", status: "Completed", notes: "Upper molar filling" }
];

const DEFAULT_BILLING = [
  { billing_id: 1, appointment_id: 1, patient_id: 1, service_id: 2, total_amount: 1000, amount_paid: 1000, payment_status: "Paid", payment_date: "2026-12-12" },
  { billing_id: 2, appointment_id: 2, patient_id: 2, service_id: 23, total_amount: 1200, amount_paid: 600, payment_status: "Partial", payment_date: "2026-12-12" },
  { billing_id: 3, appointment_id: 3, patient_id: 3, service_id: 17, total_amount: 35000, amount_paid: 10000, payment_status: "Partial", payment_date: "2026-12-12" },
  { billing_id: 4, appointment_id: 4, patient_id: 4, service_id: 2, total_amount: 1000, amount_paid: 0, payment_status: "Unpaid", payment_date: "" },
  { billing_id: 5, appointment_id: 5, patient_id: 5, service_id: 14, total_amount: 6000, amount_paid: 0, payment_status: "Unpaid", payment_date: "" },
  { billing_id: 6, appointment_id: 6, patient_id: 1, service_id: 1, total_amount: 500, amount_paid: 0, payment_status: "Unpaid", payment_date: "" },
  { billing_id: 7, appointment_id: 7, patient_id: 2, service_id: 6, total_amount: 1200, amount_paid: 1200, payment_status: "Paid", payment_date: "2026-12-16" }
];

// Save default tables to localStorage on first run
function initClinicData() {
  if (localStorage.getItem("clinicDbVersion") !== CLINIC_DB_VERSION) {
    localStorage.setItem("clinicUsers", JSON.stringify(DEFAULT_USERS));
    localStorage.setItem("clinicDoctors", JSON.stringify(DEFAULT_DOCTORS));
    localStorage.setItem("clinicServices", JSON.stringify(DEFAULT_SERVICES));
    localStorage.setItem("clinicPatients", JSON.stringify(DEFAULT_PATIENTS));
    localStorage.setItem("clinicAppointments", JSON.stringify(DEFAULT_APPOINTMENTS));
    localStorage.setItem("clinicBilling", JSON.stringify(DEFAULT_BILLING));
    localStorage.removeItem("currentUser");
    localStorage.setItem("clinicDbVersion", CLINIC_DB_VERSION);
  }
}

initClinicData();

// ---------- localStorage Table Helpers ----------
function getTable(key) {
  const saved = localStorage.getItem(key);
  if (!saved) {
    return [];
  }
  return JSON.parse(saved);
}

function saveTable(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function getNextId(items, idField) {
  let highest = 0;
  for (let i = 0; i < items.length; i++) {
    if (items[i][idField] > highest) {
      highest = items[i][idField];
    }
  }
  return highest + 1;
}

function findById(items, idField, idValue) {
  const targetId = Number(idValue);
  for (let i = 0; i < items.length; i++) {
    if (items[i][idField] === targetId) {
      return items[i];
    }
  }
  return null;
}

function deleteById(tableKey, idField, idValue) {
  const items = getTable(tableKey);
  const targetId = Number(idValue);
  const updatedList = [];

  for (let i = 0; i < items.length; i++) {
    if (items[i][idField] !== targetId) {
      updatedList.push(items[i]);
    }
  }

  saveTable(tableKey, updatedList);
}

// ---------- Common UI & Formatting Helpers ----------
function formatPeso(amount) {
  const value = Number(amount || 0);
  return "₱" + value.toLocaleString("en-PH");
}

function formatTime12Hour(time24) {
  if (!time24 || time24.indexOf(":") === -1) {
    return time24 || "";
  }

  const parts = time24.split(":");
  let hours = parseInt(parts[0], 10);
  const minutes = parts[1];
  let period = "AM";

  if (hours >= 12) {
    period = "PM";
  }
  hours = hours % 12;
  if (hours === 0) {
    hours = 12;
  }

  return hours + ":" + minutes + " " + period;
}

function getTomorrowDate() {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return date.toISOString().split("T")[0];
}

function getInitials(fullName) {
  if (!fullName) {
    return "U";
  }

  const parts = fullName.trim().split(" ");
  if (parts[0] === "Dr." && parts.length > 1) {
    parts.shift();
  }

  if (parts.length === 1) {
    return parts[0].substring(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getFirstName(fullName) {
  if (!fullName) {
    return "User";
  }

  const parts = fullName.trim().split(" ");
  if (parts[0] === "Dr." && parts.length > 1) {
    return "Dr. " + parts[1];
  }
  return parts[0];
}

function fillSelectOptions(selectElement, items, valueField, labelField) {
  let html = "";
  for (let i = 0; i < items.length; i++) {
    html += '<option value="' + items[i][valueField] + '">' + items[i][labelField] + "</option>";
  }
  selectElement.innerHTML = html;
}

function setupModal(modalId, closeBtnId, cancelBtnId) {
  const modal = document.getElementById(modalId);
  const closeBtn = document.getElementById(closeBtnId);
  const cancelBtn = document.getElementById(cancelBtnId);

  function closeModal() {
    modal.classList.remove("open");
  }

  if (closeBtn) {
    closeBtn.addEventListener("click", closeModal);
  }
  if (cancelBtn) {
    cancelBtn.addEventListener("click", closeModal);
  }
  if (modal) {
    modal.addEventListener("click", function (event) {
      if (event.target === modal) {
        closeModal();
      }
    });
  }

  return {
    open: function () {
      modal.classList.add("open");
    },
    close: closeModal
  };
}

function showToast(message) {
  let toast = document.getElementById("clinicToast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "clinicToast";
    toast.className = "toast";
    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(function () {
    toast.classList.remove("show");
  }, 2600);
}

// ---------- Minimal SVG Icons ----------
const TOOTH_LOGO_SVG =
  '<svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true">' +
    '<defs>' +
      '<linearGradient id="toothGrad" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0%" stop-color="#3b9be8"/>' +
        '<stop offset="100%" stop-color="#2563eb"/>' +
      '</linearGradient>' +
    '</defs>' +
    '<path d="M16 7c-5.5 0-9.5 4.3-9.5 10.2 0 5.4 2.4 9.5 3.6 15.8.9 4.7 2.5 8 5.2 8 2.4 0 3.3-3.4 4.5-7.4.6-2 1.9-3.1 4.2-3.1s3.6 1.1 4.2 3.1c1.2 4 2.1 7.4 4.5 7.4 2.7 0 4.3-3.3 5.2-8 1.2-6.3 3.6-10.4 3.6-15.8C41.5 11.3 37.5 7 32 7c-3.4 0-5.7 1.6-8 1.6S19.4 7 16 7z" fill="url(#toothGrad)"/>' +
  '</svg>';

const NAV_ICONS = {
  home: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
  appointments: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>',
  patients: '<svg viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  doctors: '<svg viewBox="0 0 24 24"><path d="M12 3c-3 0-5.5 2-5.5 5.5 0 3 1.5 5.5 2 9 .4 2.2 1.3 3.5 2.5 3.5 1.1 0 1.4-2 2-3.5.3-.7.7-1 1-1s.7.3 1 1c.6 1.5.9 3.5 2 3.5 1.2 0 2.1-1.3 2.5-3.5.5-3.5 2-6 2-9C21.5 5 19 3 16 3c-1.8 0-3 .8-4 .8S13.8 3 12 3z"/></svg>',
  services: '<svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="9" y1="13" x2="15" y2="13"/><line x1="9" y1="17" x2="13" y2="17"/></svg>',
  billing: '<svg viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>',
  users: '<svg viewBox="0 0 24 24"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"/><path d="M4 20c0-3.3 3.6-6 8-6s8 2.7 8 6"/><circle cx="19" cy="8" r="2.5"/></svg>',
  profile: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-3.5 3.6-6 8-6s8 2.5 8 6"/></svg>'
};

// ---------- Session Check & Role-Based Shell ----------
function requireAuth(allowedRoles) {
  const user = JSON.parse(localStorage.getItem("currentUser"));
  if (!user) {
    window.location.href = "../Login/Login.html";
    return null;
  }

  if (allowedRoles && allowedRoles.indexOf(user.role) === -1) {
    window.location.href = "../Dashboard/dashboard.html";
    return null;
  }

  return user;
}

function getNavItemsForRole(role) {
  if (role === "Admin") {
    return [
      { key: "dashboard", label: "Home", href: "../Dashboard/dashboard.html", icon: NAV_ICONS.home },
      { key: "appointments", label: "Appointments", href: "../Appointments/appointments.html", icon: NAV_ICONS.appointments },
      { key: "patients", label: "Patients", href: "../Patients/patients.html", icon: NAV_ICONS.patients },
      { key: "doctors", label: "Doctors", href: "../Doctors/doctors.html", icon: NAV_ICONS.doctors },
      { key: "services", label: "Services", href: "../Services/services.html", icon: NAV_ICONS.services },
      { key: "billing", label: "Billing", href: "../Billing/billing.html", icon: NAV_ICONS.billing },
      { key: "users", label: "User Accounts", href: "../Users/users.html", icon: NAV_ICONS.users }
    ];
  }

  if (role === "Cashier") {
    return [
      { key: "dashboard", label: "Home", href: "../Dashboard/dashboard.html", icon: NAV_ICONS.home },
      { key: "appointments", label: "Appointments", href: "../Appointments/appointments.html", icon: NAV_ICONS.appointments },
      { key: "patients", label: "Patients", href: "../Patients/patients.html", icon: NAV_ICONS.patients },
      { key: "doctors", label: "Doctors", href: "../Doctors/doctors.html", icon: NAV_ICONS.doctors },
      { key: "services", label: "Services", href: "../Services/services.html", icon: NAV_ICONS.services },
      { key: "billing", label: "Billing", href: "../Billing/billing.html", icon: NAV_ICONS.billing }
    ];
  }

  return [
    { key: "dashboard", label: "Home", href: "../Dashboard/dashboard.html", icon: NAV_ICONS.home },
    { key: "doctors", label: "Find a Dentist", href: "../Doctors/doctors.html", icon: NAV_ICONS.doctors },
    { key: "appointments", label: "My Appointments", href: "../Appointments/appointments.html", icon: NAV_ICONS.appointments },
    { key: "billing", label: "My Billing", href: "../Billing/billing.html", icon: NAV_ICONS.billing },
    { key: "patients", label: "My Profile", href: "../Patients/patients.html", icon: NAV_ICONS.profile }
  ];
}

function renderAppShell(activeKey, allowedRoles) {
  const user = requireAuth(allowedRoles);
  if (!user) {
    return null;
  }

  // Render left sidebar links for the user's role
  const sidebar = document.getElementById("sidebar");
  if (sidebar) {
    const navItems = getNavItemsForRole(user.role);
    let navHtml =
      '<a href="../Dashboard/dashboard.html" class="sidebar-brand">' +
        '<div class="brand-logo">' + TOOTH_LOGO_SVG + '</div>' +
        '<span class="brand-name">MRR Clinic</span>' +
      '</a>' +
      '<nav class="sidebar-nav">';

    for (let i = 0; i < navItems.length; i++) {
      const item = navItems[i];
      let linkClass = "nav-link";
      if (item.key === activeKey) {
        linkClass = "nav-link active";
      }

      navHtml +=
        '<a href="' + item.href + '" class="' + linkClass + '">' +
          item.icon +
          '<span>' + item.label + '</span>' +
        '</a>';
    }

    navHtml += '</nav>';
    sidebar.innerHTML = navHtml;
  }

  // Render top-right user greeting and Logout button
  const topbar = document.getElementById("topbar");
  if (topbar) {
    let roleLabel = user.role;
    if (user.role === "User") {
      roleLabel = "Patient Portal";
    }

    topbar.innerHTML =
      '<div class="user-chip">' +
        '<div class="user-avatar" aria-hidden="true">' + getInitials(user.full_name) + '</div>' +
        '<div class="user-greeting">' +
          '<span class="greeting-name">Hi ' + getFirstName(user.full_name) + '!</span>' +
          '<span class="role-badge">' + roleLabel + '</span>' +
        '</div>' +
      '</div>' +
      '<button type="button" id="logoutBtn" class="btn-logout">Logout</button>';

    document.getElementById("logoutBtn").addEventListener("click", function () {
      localStorage.removeItem("currentUser");
      document.body.classList.add("fade-out");
      setTimeout(function () {
        window.location.href = "../Login/Login.html";
      }, 350);
    });
  }

  return user;
}
