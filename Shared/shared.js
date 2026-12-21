/* ============================================================
   MRR CLINIC - Shared Database, Helpers & Role Navigation
   Relational columns aligned with Version 2 MySQL Case Study:
   user_id, doctor_id, service_id, patient_id, appointment_id,
   billing_id, holiday_id, discount_id, promo_id, insurance_id
   ============================================================ */

// Standardized payment method options used across Booking and Billing
const PAYMENT_METHODS = [
  "Cash",
  "GCash",
  "Maya",
  "Bank Transfer",
  "Credit/Debit Card",
  "HMO/Insurance"
];

const WEEK_DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday"
];

// ---------- Default Seed Data ----------

// 1. Default Demo Accounts (Admin, Cashier, User)
const DEFAULT_USERS = [
  { user_id: 1, username: "admin", password: "admin123", full_name: "Dr. Justin Vergara", role: "Admin", patient_id: null, status: "Active" },
  { user_id: 2, username: "cashier", password: "cashier123", full_name: "Clara Mendoza", role: "Cashier", patient_id: null, status: "Active" },
  { user_id: 3, username: "user", password: "user123", full_name: "Angela Reyes", role: "User", patient_id: 1, status: "Active" }
];

// 2. Four Clinic Specialists
const DEFAULT_DOCTORS = [
  { doctor_id: 1, full_name: "Dr. Justin Vergara", specialty: "General and Preventive Dentist", initials: "JV", schedule: "Mon - Sat, 9:00 AM - 4:00 PM", status: "Active", photo_data: "" },
  { doctor_id: 2, full_name: "Dr. Russell Rosal", specialty: "Prosthodontist and Cosmetic Dentist", initials: "RR", schedule: "Mon - Sat, 9:00 AM - 4:00 PM", status: "Active", photo_data: "" },
  { doctor_id: 3, full_name: "Dr. Cedric Bucad", specialty: "Orthodontist and Alignment Specialist", initials: "CB", schedule: "Mon - Sat, 9:00 AM - 4:00 PM", status: "Active", photo_data: "" },
  { doctor_id: 4, full_name: "Dr. Roy Sagucio", specialty: "Oral Surgery, Endodontics, and Gum Specialist", initials: "RS", schedule: "Mon - Sat, 9:00 AM - 4:00 PM", status: "Active", photo_data: "" }
];

// 3. All 25 Assigned Dental Services (linked via doctor_id)
const DEFAULT_SERVICES = [
  // Dr. Justin Vergara (doctor_id: 1)
  { service_id: 1, doctor_id: 1, service_name: "Dental Consultation", description: "Routine oral checkup", standard_fee: 500, photo_data: "" },
  { service_id: 2, doctor_id: 1, service_name: "Oral Prophylaxis", description: "Professional teeth cleaning", standard_fee: 1000, photo_data: "" },
  { service_id: 3, doctor_id: 1, service_name: "Dental X Rays", description: "Diagnostic tooth and jaw imaging", standard_fee: 800, photo_data: "" },
  { service_id: 4, doctor_id: 1, service_name: "Fluoride Treatment", description: "Enamel strengthening", standard_fee: 700, photo_data: "" },
  { service_id: 5, doctor_id: 1, service_name: "Dental Sealants", description: "Protective coating for molars", standard_fee: 900, photo_data: "" },
  { service_id: 6, doctor_id: 1, service_name: "Dental Fillings", description: "Cavity restoration", standard_fee: 1200, photo_data: "" },
  { service_id: 7, doctor_id: 1, service_name: "Temporary Fillings", description: "Short term tooth protection", standard_fee: 600, photo_data: "" },

  // Dr. Russell Rosal (doctor_id: 2)
  { service_id: 8, doctor_id: 2, service_name: "Dental Bonding", description: "Chipped or cracked tooth repair", standard_fee: 1800, photo_data: "" },
  { service_id: 9, doctor_id: 2, service_name: "Inlays and Onlays", description: "Custom partial tooth restorations", standard_fee: 4500, photo_data: "" },
  { service_id: 10, doctor_id: 2, service_name: "Dental Crowns", description: "Protective tooth caps", standard_fee: 7500, photo_data: "" },
  { service_id: 11, doctor_id: 2, service_name: "Dental Bridges", description: "Fixed missing tooth replacement", standard_fee: 12000, photo_data: "" },
  { service_id: 12, doctor_id: 2, service_name: "Complete Dentures", description: "Full removable false teeth", standard_fee: 15000, photo_data: "" },
  { service_id: 13, doctor_id: 2, service_name: "Partial Dentures", description: "Partial removable false teeth", standard_fee: 8500, photo_data: "" },
  { service_id: 14, doctor_id: 2, service_name: "Teeth Whitening", description: "Professional stain removal", standard_fee: 6000, photo_data: "" },
  { service_id: 15, doctor_id: 2, service_name: "Dental Veneers", description: "Cosmetic front tooth shells", standard_fee: 9500, photo_data: "" },

  // Dr. Cedric Bucad (doctor_id: 3)
  { service_id: 16, doctor_id: 3, service_name: "Orthodontic Consultation", description: "Bite and alignment assessment", standard_fee: 800, photo_data: "" },
  { service_id: 17, doctor_id: 3, service_name: "Metal Braces", description: "Traditional teeth straightening", standard_fee: 35000, photo_data: "" },
  { service_id: 18, doctor_id: 3, service_name: "Self Ligating Braces", description: "Low friction braces such as Damon", standard_fee: 55000, photo_data: "" },
  { service_id: 19, doctor_id: 3, service_name: "Clear Aligners", description: "Removable transparent trays", standard_fee: 75000, photo_data: "" },
  { service_id: 20, doctor_id: 3, service_name: "Dental Retainers", description: "Post braces alignment maintenance", standard_fee: 4500, photo_data: "" },

  // Dr. Roy Sagucio (doctor_id: 4)
  { service_id: 21, doctor_id: 4, service_name: "Root Canal Therapy", description: "Infected nerve removal", standard_fee: 6500, photo_data: "" },
  { service_id: 22, doctor_id: 4, service_name: "Dental Implants", description: "Permanent artificial tooth roots", standard_fee: 45000, photo_data: "" },
  { service_id: 23, doctor_id: 4, service_name: "Simple Extraction", description: "Standard tooth removal", standard_fee: 1200, photo_data: "" },
  { service_id: 24, doctor_id: 4, service_name: "Wisdom Tooth Removal", description: "Surgical extraction of impacted teeth", standard_fee: 8000, photo_data: "" },
  { service_id: 25, doctor_id: 4, service_name: "Gum Treatment", description: "Deep cleaning for gum disease", standard_fee: 2500, photo_data: "" }
];

// 4. Sample Patients
const DEFAULT_PATIENTS = [
  { patient_id: 1, full_name: "Angela Reyes", age: 24, email: "angela.reyes@samplemail.ph", phone: "0917-410-2201", birth_date: "2002-05-14", address: "San Fernando, Pampanga", notes: "Routine 6-month prophylaxis and checkup", photo_data: "", insurance_id: 2, policy_no: "MXC-2026-4101" },
  { patient_id: 2, full_name: "Miguel Navarro", age: 31, email: "miguel.navarro@samplemail.ph", phone: "0918-410-2202", birth_date: "1995-08-22", address: "Cebu City, Cebu", notes: "Orthodontic metal braces patient", photo_data: "", insurance_id: 1, policy_no: "" },
  { patient_id: 3, full_name: "Bea Dizon", age: 19, email: "bea.dizon@samplemail.ph", phone: "0919-410-2203", birth_date: "2007-03-09", address: "Tarlac City, Tarlac", notes: "College student; mild sensitivity on upper premolar", photo_data: "", insurance_id: 4, policy_no: "INT-2026-8830" },
  { patient_id: 4, full_name: "Kevin Bautista", age: 64, email: "kevin.bautista@samplemail.ph", phone: "0920-410-2204", birth_date: "1962-10-18", address: "Iloilo City, Iloilo", notes: "Senior citizen; partial denture fitting", photo_data: "", insurance_id: 3, policy_no: "MDC-2026-6404" },
  { patient_id: 5, full_name: "Tricia Pascual", age: 27, email: "tricia.pascual@samplemail.ph", phone: "0921-410-2205", birth_date: "1999-07-03", address: "Davao City, Davao del Sur", notes: "Scheduled for lower molar root canal therapy", photo_data: "", insurance_id: 5, policy_no: "PHC-2026-5505" },
  { patient_id: 6, full_name: "Lorenzo Aquino", age: 35, email: "lorenzo.aquino@samplemail.ph", phone: "0922-410-2206", birth_date: "1991-11-27", address: "Baguio City, Benguet", notes: "First cosmetic teeth whitening visit", photo_data: "", insurance_id: 1, policy_no: "" }
];

// 5. Sample Appointments
const DEFAULT_APPOINTMENTS = [
  { appointment_id: 1, patient_id: 1, doctor_id: 1, service_id: 2, appointment_date: "2026-12-05", appointment_time: "09:00", status: "Completed", notes: "Saturday routine oral prophylaxis", promo_code: "CLEAN200", promo_discount: 200, preferred_payment_method: "GCash" },
  { appointment_id: 2, patient_id: 2, doctor_id: 3, service_id: 17, appointment_date: "2026-12-12", appointment_time: "10:00", status: "Completed", notes: "Initial metal braces installation", promo_code: "", promo_discount: 0, preferred_payment_method: "Bank Transfer" },
  { appointment_id: 3, patient_id: 3, doctor_id: 1, service_id: 6, appointment_date: "2026-12-15", appointment_time: "14:00", status: "Completed", notes: "Composite tooth filling with student discount", promo_code: "", promo_discount: 0, preferred_payment_method: "Maya" },
  { appointment_id: 4, patient_id: 4, doctor_id: 2, service_id: 13, appointment_date: "2026-12-19", appointment_time: "11:00", status: "Completed", notes: "Partial dentures fitting and delivery", promo_code: "", promo_discount: 0, preferred_payment_method: "Credit/Debit Card" },
  { appointment_id: 5, patient_id: 5, doctor_id: 4, service_id: 21, appointment_date: "2026-12-22", appointment_time: "13:00", status: "Scheduled", notes: "Lower molar root canal session with HMO LOA", promo_code: "", promo_discount: 0, preferred_payment_method: "HMO/Insurance" },
  { appointment_id: 6, patient_id: 1, doctor_id: 1, service_id: 1, appointment_date: "2026-12-26", appointment_time: "10:00", status: "Scheduled", notes: "Post-cleaning follow-up oral checkup", promo_code: "WELCOME10", promo_discount: 50, preferred_payment_method: "Cash" },
  { appointment_id: 7, patient_id: 6, doctor_id: 2, service_id: 14, appointment_date: "2026-12-28", appointment_time: "15:00", status: "Scheduled", notes: "Cosmetic chairside whitening session", promo_code: "SMILE5", promo_discount: 300, preferred_payment_method: "Credit/Debit Card" },
  { appointment_id: 8, patient_id: 3, doctor_id: 3, service_id: 16, appointment_date: "2027-01-02", appointment_time: "09:00", status: "Scheduled", notes: "New year bite and alignment evaluation", promo_code: "", promo_discount: 0, preferred_payment_method: "Cash" }
];

// 6. Sample Billing Records (with full calculation breakdown columns)
const DEFAULT_BILLING = [
  { billing_id: 1, appointment_id: 1, patient_id: 1, service_id: 2, base_amount: 1000, discount_id: 1, discount_name: "None", discount_id_number: "", discount_amount: 0, promo_code: "CLEAN200", promo_discount: 200, insurance_id: 2, policy_no: "MXC-2026-4101", insurance_coverage: 300, final_amount: 500, total_amount: 500, amount_paid: 500, balance: 0, payment_method: "GCash", payment_reference: "GC-2026-8801", payment_status: "Paid", payment_date: "2026-12-05" },
  { billing_id: 2, appointment_id: 2, patient_id: 2, service_id: 17, base_amount: 35000, discount_id: 1, discount_name: "None", discount_id_number: "", discount_amount: 0, promo_code: "", promo_discount: 0, insurance_id: 1, policy_no: "", insurance_coverage: 0, final_amount: 35000, total_amount: 35000, amount_paid: 15000, balance: 20000, payment_method: "Bank Transfer", payment_reference: "BPI-2026-3419", payment_status: "Partial", payment_date: "2026-12-12" },
  { billing_id: 3, appointment_id: 3, patient_id: 3, service_id: 6, base_amount: 1200, discount_id: 4, discount_name: "Student", discount_id_number: "TSU-2024-0193", discount_amount: 120, promo_code: "", promo_discount: 0, insurance_id: 4, policy_no: "INT-2026-8830", insurance_coverage: 0, final_amount: 1080, total_amount: 1080, amount_paid: 1080, balance: 0, payment_method: "Maya", payment_reference: "MY-2026-5512", payment_status: "Paid", payment_date: "2026-12-15" },
  { billing_id: 4, appointment_id: 4, patient_id: 4, service_id: 13, base_amount: 8500, discount_id: 2, discount_name: "Senior Citizen", discount_id_number: "OSCA-ILO-6404", discount_amount: 1700, promo_code: "", promo_discount: 0, insurance_id: 3, policy_no: "MDC-2026-6404", insurance_coverage: 1500, final_amount: 5300, total_amount: 5300, amount_paid: 5300, balance: 0, payment_method: "Credit/Debit Card", payment_reference: "VISA-482109", payment_status: "Paid", payment_date: "2026-12-19" },
  { billing_id: 5, appointment_id: 5, patient_id: 5, service_id: 21, base_amount: 6500, discount_id: 1, discount_name: "None", discount_id_number: "", discount_amount: 0, promo_code: "", promo_discount: 0, insurance_id: 5, policy_no: "PHC-2026-5505", insurance_coverage: 2000, final_amount: 4500, total_amount: 4500, amount_paid: 1500, balance: 3000, payment_method: "HMO/Insurance", payment_reference: "LOA-PHC-9021", payment_status: "Partial", payment_date: "2026-12-21" },
  { billing_id: 6, appointment_id: 6, patient_id: 1, service_id: 1, base_amount: 500, discount_id: 1, discount_name: "None", discount_id_number: "", discount_amount: 0, promo_code: "WELCOME10", promo_discount: 50, insurance_id: 2, policy_no: "MXC-2026-4101", insurance_coverage: 0, final_amount: 450, total_amount: 450, amount_paid: 0, balance: 450, payment_method: "Cash", payment_reference: "", payment_status: "Unpaid", payment_date: "" },
  { billing_id: 7, appointment_id: 7, patient_id: 6, service_id: 14, base_amount: 6000, discount_id: 1, discount_name: "None", discount_id_number: "", discount_amount: 0, promo_code: "SMILE5", promo_discount: 300, insurance_id: 1, policy_no: "", insurance_coverage: 0, final_amount: 5700, total_amount: 5700, amount_paid: 0, balance: 5700, payment_method: "Credit/Debit Card", payment_reference: "", payment_status: "Unpaid", payment_date: "" },
  { billing_id: 8, appointment_id: 8, patient_id: 3, service_id: 16, base_amount: 800, discount_id: 1, discount_name: "None", discount_id_number: "", discount_amount: 0, promo_code: "", promo_discount: 0, insurance_id: 4, policy_no: "INT-2026-8830", insurance_coverage: 0, final_amount: 800, total_amount: 800, amount_paid: 0, balance: 800, payment_method: "Cash", payment_reference: "", payment_status: "Unpaid", payment_date: "" }
];

// 7. Clinic Operating Hours, Conflict Rule & Maintenance Settings
const DEFAULT_SETTINGS = {
  open_days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  open_time: "09:00",
  close_time: "16:00",
  lunch_start: "12:00",
  lunch_end: "13:00",
  slot_minutes: 60,
  conflict_mode: "per_doctor",
  maintenance_mode: false,
  maintenance_block_cashier: false,
  maintenance_message: "MRR Clinic is currently undergoing scheduled system maintenance. Please check back shortly.",
  maintenance_until: ""
};

// 8. Official Upcoming 2026 and 2027 Philippine Holidays
const DEFAULT_HOLIDAYS = [
  { holiday_id: 1, holiday_name: "Christmas Eve", holiday_date: "2026-12-24", holiday_type: "Special Non-Working Day" },
  { holiday_id: 2, holiday_name: "Christmas Day", holiday_date: "2026-12-25", holiday_type: "Regular Holiday" },
  { holiday_id: 3, holiday_name: "Rizal Day", holiday_date: "2026-12-30", holiday_type: "Regular Holiday" },
  { holiday_id: 4, holiday_name: "Last Day of the Year", holiday_date: "2026-12-31", holiday_type: "Special Non-Working Day" },
  { holiday_id: 5, holiday_name: "New Year's Day", holiday_date: "2027-01-01", holiday_type: "Regular Holiday" },
  { holiday_id: 6, holiday_name: "Chinese New Year", holiday_date: "2027-02-06", holiday_type: "Special Non-Working Day" },
  { holiday_id: 7, holiday_name: "Maundy Thursday", holiday_date: "2027-03-25", holiday_type: "Regular Holiday" },
  { holiday_id: 8, holiday_name: "Good Friday", holiday_date: "2027-03-26", holiday_type: "Regular Holiday" },
  { holiday_id: 9, holiday_name: "Black Saturday", holiday_date: "2027-03-27", holiday_type: "Special Non-Working Day" },
  { holiday_id: 10, holiday_name: "Araw ng Kagitingan", holiday_date: "2027-04-09", holiday_type: "Regular Holiday" },
  { holiday_id: 11, holiday_name: "Labor Day", holiday_date: "2027-05-01", holiday_type: "Regular Holiday" },
  { holiday_id: 12, holiday_name: "Independence Day", holiday_date: "2027-06-12", holiday_type: "Regular Holiday" },
  { holiday_id: 13, holiday_name: "Ninoy Aquino Day", holiday_date: "2027-08-21", holiday_type: "Special Non-Working Day" },
  { holiday_id: 14, holiday_name: "National Heroes Day", holiday_date: "2027-08-30", holiday_type: "Regular Holiday" },
  { holiday_id: 15, holiday_name: "All Saints' Day", holiday_date: "2027-11-01", holiday_type: "Special Non-Working Day" },
  { holiday_id: 16, holiday_name: "All Souls' Day", holiday_date: "2027-11-02", holiday_type: "Special Non-Working Day" },
  { holiday_id: 17, holiday_name: "Bonifacio Day", holiday_date: "2027-11-30", holiday_type: "Regular Holiday" },
  { holiday_id: 18, holiday_name: "Feast of the Immaculate Conception of Mary", holiday_date: "2027-12-08", holiday_type: "Special Non-Working Day" },
  { holiday_id: 19, holiday_name: "Christmas Eve", holiday_date: "2027-12-24", holiday_type: "Special Non-Working Day" },
  { holiday_id: 20, holiday_name: "Christmas Day", holiday_date: "2027-12-25", holiday_type: "Regular Holiday" },
  { holiday_id: 21, holiday_name: "Rizal Day", holiday_date: "2027-12-30", holiday_type: "Regular Holiday" },
  { holiday_id: 22, holiday_name: "Last Day of the Year", holiday_date: "2027-12-31", holiday_type: "Special Non-Working Day" }
];

// 9. Default Discounts
const DEFAULT_DISCOUNTS = [
  { discount_id: 1, discount_name: "None", discount_percent: 0, requires_id: false, is_active: true },
  { discount_id: 2, discount_name: "Senior Citizen", discount_percent: 20, requires_id: true, is_active: true },
  { discount_id: 3, discount_name: "PWD", discount_percent: 20, requires_id: true, is_active: true },
  { discount_id: 4, discount_name: "Student", discount_percent: 10, requires_id: true, is_active: true },
  { discount_id: 5, discount_name: "Returning Patient", discount_percent: 5, requires_id: false, is_active: true }
];

// 10. Sample Active Promo Codes (2026 - 2027)
const DEFAULT_PROMOS = [
  { promo_id: 1, promo_code: "WELCOME10", title: "10% Off Dental Consultation", description: "Get 10% off your Dental Consultation visit.", discount_type: "Percent", discount_value: 10, applicable_service_id: 1, start_date: "2026-01-01", end_date: "2027-12-31", is_active: true },
  { promo_id: 2, promo_code: "CLEAN200", title: "PHP 200 Off Oral Prophylaxis", description: "Save PHP 200 on professional teeth cleaning.", discount_type: "Fixed", discount_value: 200, applicable_service_id: 2, start_date: "2026-01-01", end_date: "2027-12-31", is_active: true },
  { promo_id: 3, promo_code: "SMILE5", title: "5% Off Any Dental Service", description: "Enjoy 5% off on any service at MRR Clinic.", discount_type: "Percent", discount_value: 5, applicable_service_id: null, start_date: "2026-01-01", end_date: "2027-12-31", is_active: true }
];

// 11. Demo Insurance / HMO Partners
const DEFAULT_INSURANCE = [
  { insurance_id: 1, provider_name: "None / Self Pay", coverage_note: "Direct patient payment (No HMO)", is_active: true },
  { insurance_id: 2, provider_name: "Maxicare (Demo)", coverage_note: "Demo record — preventive & consultation coverage", is_active: true },
  { insurance_id: 3, provider_name: "MediCard (Demo)", coverage_note: "Demo record — subject to LOA verification", is_active: true },
  { insurance_id: 4, provider_name: "Intellicare (Demo)", coverage_note: "Demo record — accredited dental benefit", is_active: true },
  { insurance_id: 5, provider_name: "PhilCare (Demo)", coverage_note: "Demo record — basic cleaning & checkup rider", is_active: true }
];

// List of all cpams table keys (used by Backup/Export/Import/Reset)
const CPAMS_TABLE_KEYS = [
  "cpamsUsers",
  "cpamsDoctors",
  "cpamsServices",
  "cpamsPatients",
  "cpamsAppointments",
  "cpamsBilling",
  "cpamsHolidays",
  "cpamsDiscounts",
  "cpamsPromos",
  "cpamsInsurance"
];

// ---------- localStorage Table Helpers (Quota-Safe) ----------
function getTable(key) {
  const saved = localStorage.getItem(key);
  if (!saved) {
    return [];
  }
  try {
    const parsed = JSON.parse(saved);
    if (Array.isArray(parsed)) {
      return parsed;
    }
    return [];
  } catch (err) {
    return [];
  }
}

function saveTable(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch (err) {
    showToast("Storage limit reached! Please use a smaller photo (~200 KB) or remove unused images.");
    return false;
  }
}

function getSettings() {
  const saved = localStorage.getItem("cpamsSettings");
  let parsed = {};
  if (saved) {
    try {
      parsed = JSON.parse(saved) || {};
    } catch (err) {
      parsed = {};
    }
  }

  // Merge with defaults so missing keys never break pages
  const result = {};
  const keys = Object.keys(DEFAULT_SETTINGS);
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    if (parsed[k] !== undefined) {
      result[k] = parsed[k];
    } else if (Array.isArray(DEFAULT_SETTINGS[k])) {
      result[k] = DEFAULT_SETTINGS[k].slice();
    } else {
      result[k] = DEFAULT_SETTINGS[k];
    }
  }

  if (!Array.isArray(result.open_days) || result.open_days.length === 0) {
    result.open_days = DEFAULT_SETTINGS.open_days.slice();
  }
  result.slot_minutes = Number(result.slot_minutes) === 30 ? 30 : 60;
  return result;
}

function saveSettings(settingsObj) {
  try {
    localStorage.setItem("cpamsSettings", JSON.stringify(settingsObj));
    return true;
  } catch (err) {
    showToast("Unable to save settings: browser storage is full.");
    return false;
  }
}

function getNextId(items, idField) {
  let highest = 0;
  for (let i = 0; i < items.length; i++) {
    if (Number(items[i][idField]) > highest) {
      highest = Number(items[i][idField]);
    }
  }
  return highest + 1;
}

function findById(items, idField, idValue) {
  const targetId = Number(idValue);
  for (let i = 0; i < items.length; i++) {
    if (Number(items[i][idField]) === targetId) {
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
    if (Number(items[i][idField]) !== targetId) {
      updatedList.push(items[i]);
    }
  }

  return saveTable(tableKey, updatedList);
}

// ---------- Date & Time Helpers (Local Timezone Safe) ----------
function padTwoDigits(num) {
  if (num < 10) {
    return "0" + num;
  }
  return String(num);
}

function formatLocalDate(dateObj) {
  return (
    dateObj.getFullYear() +
    "-" +
    padTwoDigits(dateObj.getMonth() + 1) +
    "-" +
    padTwoDigits(dateObj.getDate())
  );
}

function getTodayDate() {
  return formatLocalDate(new Date());
}

function getTomorrowDate() {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return formatLocalDate(date);
}

// Parse YYYY-MM-DD using local year/month/day (avoids UTC Sunday shift)
function parseLocalDate(dateStr) {
  if (!dateStr || typeof dateStr !== "string") {
    return null;
  }
  const parts = dateStr.split("-");
  if (parts.length !== 3) {
    return null;
  }
  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10);
  const day = parseInt(parts[2], 10);
  if (isNaN(year) || isNaN(month) || isNaN(day)) {
    return null;
  }
  return new Date(year, month - 1, day);
}

function getDayNameFromDate(dateStr) {
  const localDate = parseLocalDate(dateStr);
  if (!localDate) {
    return "";
  }
  return WEEK_DAYS[localDate.getDay()];
}

// Normalize "9:00 AM", "9:00", "1:30 PM", "13:30" into "HH:MM"
function normalizeTime24(timeValue) {
  if (!timeValue) {
    return "";
  }
  const clean = String(timeValue).trim().toUpperCase();
  const match12 = clean.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/);
  if (match12) {
    let hours = parseInt(match12[1], 10);
    const minutes = match12[2];
    const period = match12[3];
    if (period === "PM" && hours !== 12) {
      hours += 12;
    } else if (period === "AM" && hours === 12) {
      hours = 0;
    }
    return padTwoDigits(hours) + ":" + minutes;
  }

  const match24 = clean.match(/^(\d{1,2}):(\d{2})/);
  if (match24) {
    const hours = parseInt(match24[1], 10);
    const minutes = match24[2];
    if (hours >= 0 && hours <= 23) {
      return padTwoDigits(hours) + ":" + minutes;
    }
  }

  return clean;
}

function timeToMinutes(time24) {
  const norm = normalizeTime24(time24);
  if (!norm || norm.indexOf(":") === -1) {
    return -1;
  }
  const parts = norm.split(":");
  const h = parseInt(parts[0], 10);
  const m = parseInt(parts[1], 10);
  if (isNaN(h) || isNaN(m)) {
    return -1;
  }
  return h * 60 + m;
}

function minutesToTime24(totalMinutes) {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return padTwoDigits(h) + ":" + padTwoDigits(m);
}

function formatTime12Hour(timeVal) {
  const norm = normalizeTime24(timeVal);
  if (!norm || norm.indexOf(":") === -1) {
    return timeVal || "";
  }

  const parts = norm.split(":");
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

function formatPeso(amount) {
  const value = Number(amount || 0);
  return "₱" + value.toLocaleString("en-PH", {
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2
  });
}

// ---------- One-Time Migration & Safe Backfill ----------
function backfillCoreData() {
  // Backfill Doctors photo_data
  const doctors = getTable("cpamsDoctors");
  let doctorsChanged = false;
  for (let i = 0; i < doctors.length; i++) {
    if (doctors[i].photo_data === undefined) {
      doctors[i].photo_data = "";
      doctorsChanged = true;
    }
  }
  if (doctorsChanged) {
    saveTable("cpamsDoctors", doctors);
  }

  // Backfill Services photo_data
  const services = getTable("cpamsServices");
  let servicesChanged = false;
  for (let i = 0; i < services.length; i++) {
    if (services[i].photo_data === undefined) {
      services[i].photo_data = "";
      servicesChanged = true;
    }
  }
  if (servicesChanged) {
    saveTable("cpamsServices", services);
  }

  // Backfill Patients age, photo_data, insurance_id, policy_no
  const patients = getTable("cpamsPatients");
  let patientsChanged = false;
  for (let i = 0; i < patients.length; i++) {
    if (patients[i].age === undefined) {
      patients[i].age = null;
      patientsChanged = true;
    }
    if (patients[i].photo_data === undefined) {
      patients[i].photo_data = "";
      patientsChanged = true;
    }
    if (patients[i].insurance_id === undefined || patients[i].insurance_id === null) {
      patients[i].insurance_id = 1;
      patientsChanged = true;
    }
    if (patients[i].policy_no === undefined) {
      patients[i].policy_no = "";
      patientsChanged = true;
    }
  }
  if (patientsChanged) {
    saveTable("cpamsPatients", patients);
  }

  // Backfill Appointments normalized time, promo fields & preferred payment method
  const appointments = getTable("cpamsAppointments");
  let apptsChanged = false;
  for (let i = 0; i < appointments.length; i++) {
    const normalized = normalizeTime24(appointments[i].appointment_time);
    if (normalized !== appointments[i].appointment_time) {
      appointments[i].appointment_time = normalized;
      apptsChanged = true;
    }
    if (appointments[i].promo_code === undefined) {
      appointments[i].promo_code = "";
      apptsChanged = true;
    }
    if (appointments[i].promo_discount === undefined) {
      appointments[i].promo_discount = 0;
      apptsChanged = true;
    }
    if (appointments[i].preferred_payment_method === undefined) {
      appointments[i].preferred_payment_method = "Cash";
      apptsChanged = true;
    }
  }
  if (apptsChanged) {
    saveTable("cpamsAppointments", appointments);
  }

  // Backfill Billing breakdown fields safely
  const billing = getTable("cpamsBilling");
  let billingChanged = false;
  for (let i = 0; i < billing.length; i++) {
    const b = billing[i];
    let changed = false;

    if (b.base_amount === undefined) {
      b.base_amount = Number(b.total_amount || 0);
      changed = true;
    }
    if (b.discount_id === undefined) {
      b.discount_id = 1;
      changed = true;
    }
    if (b.discount_name === undefined) {
      b.discount_name = "None";
      changed = true;
    }
    if (b.discount_id_number === undefined) {
      b.discount_id_number = "";
      changed = true;
    }
    if (b.discount_amount === undefined) {
      b.discount_amount = 0;
      changed = true;
    }
    if (b.promo_code === undefined) {
      b.promo_code = "";
      changed = true;
    }
    if (b.promo_discount === undefined) {
      b.promo_discount = 0;
      changed = true;
    }
    if (b.insurance_id === undefined || b.insurance_id === null) {
      b.insurance_id = 1;
      changed = true;
    }
    if (b.policy_no === undefined) {
      b.policy_no = "";
      changed = true;
    }
    if (b.insurance_coverage === undefined) {
      b.insurance_coverage = 0;
      changed = true;
    }
    if (b.payment_method === undefined || !b.payment_method) {
      b.payment_method = "Cash";
      changed = true;
    }
    if (b.payment_reference === undefined) {
      b.payment_reference = "";
      changed = true;
    }

    const expectedFinal = Math.max(
      Math.round(
        (Number(b.base_amount || 0) -
          Number(b.discount_amount || 0) -
          Number(b.promo_discount || 0) -
          Number(b.insurance_coverage || 0)) * 100
      ) / 100,
      0
    );
    const expectedPaid = Math.max(Number(b.amount_paid || 0), 0);
    const expectedBalance = Math.max(Math.round((expectedFinal - expectedPaid) * 100) / 100, 0);

    if (b.final_amount === undefined) {
      b.final_amount = expectedFinal;
      changed = true;
    }
    if (b.total_amount === undefined) {
      b.total_amount = b.final_amount;
      changed = true;
    }
    if (b.balance === undefined) {
      b.balance = expectedBalance;
      changed = true;
    }

    if (changed) {
      billingChanged = true;
    }
  }
  if (billingChanged) {
    saveTable("cpamsBilling", billing);
  }
}

function initClinicData() {
  // 1. One-time clean migration from legacy clinic* keys into cpams*
  const coreMigrations = [
    { newKey: "cpamsUsers", oldKey: "clinicUsers", defaults: DEFAULT_USERS },
    { newKey: "cpamsDoctors", oldKey: "clinicDoctors", defaults: DEFAULT_DOCTORS },
    { newKey: "cpamsServices", oldKey: "clinicServices", defaults: DEFAULT_SERVICES },
    { newKey: "cpamsPatients", oldKey: "clinicPatients", defaults: DEFAULT_PATIENTS },
    { newKey: "cpamsAppointments", oldKey: "clinicAppointments", defaults: DEFAULT_APPOINTMENTS },
    { newKey: "cpamsBilling", oldKey: "clinicBilling", defaults: DEFAULT_BILLING }
  ];

  for (let i = 0; i < coreMigrations.length; i++) {
    const entry = coreMigrations[i];
    if (localStorage.getItem(entry.newKey) === null) {
      const legacyRaw = localStorage.getItem(entry.oldKey);
      if (legacyRaw !== null) {
        try {
          const parsedLegacy = JSON.parse(legacyRaw);
          if (Array.isArray(parsedLegacy)) {
            saveTable(entry.newKey, parsedLegacy);
          } else {
            saveTable(entry.newKey, entry.defaults);
          }
        } catch (err) {
          saveTable(entry.newKey, entry.defaults);
        }
        localStorage.removeItem(entry.oldKey);
      } else {
        saveTable(entry.newKey, entry.defaults);
      }
    } else if (localStorage.getItem(entry.oldKey) !== null) {
      // Remove stale legacy key so it can never re-migrate
      localStorage.removeItem(entry.oldKey);
    }
  }

  // Migrate session key once: currentUser -> cpamsCurrentUser
  if (localStorage.getItem("cpamsCurrentUser") === null && localStorage.getItem("currentUser") !== null) {
    localStorage.setItem("cpamsCurrentUser", localStorage.getItem("currentUser"));
  }
  localStorage.removeItem("currentUser");
  localStorage.removeItem("clinicDbVersion");

  // 2. Seed new v1-upgrade tables and settings if absent
  if (localStorage.getItem("cpamsSettings") === null) {
    saveSettings(DEFAULT_SETTINGS);
  }
  if (localStorage.getItem("cpamsHolidays") === null) {
    saveTable("cpamsHolidays", DEFAULT_HOLIDAYS);
  }
  if (localStorage.getItem("cpamsDiscounts") === null) {
    saveTable("cpamsDiscounts", DEFAULT_DISCOUNTS);
  }
  if (localStorage.getItem("cpamsPromos") === null) {
    saveTable("cpamsPromos", DEFAULT_PROMOS);
  }
  if (localStorage.getItem("cpamsInsurance") === null) {
    saveTable("cpamsInsurance", DEFAULT_INSURANCE);
  }

  // 3. Backfill new columns cleanly without wiping existing records
  backfillCoreData();
}

function resetClinicDemoData() {
  // Clear all cpams* keys
  for (let i = 0; i < CPAMS_TABLE_KEYS.length; i++) {
    localStorage.removeItem(CPAMS_TABLE_KEYS[i]);
  }
  localStorage.removeItem("cpamsSettings");
  localStorage.removeItem("cpamsCurrentUser");

  // Clear all legacy clinic* keys so old data never re-migrates
  localStorage.removeItem("clinicUsers");
  localStorage.removeItem("clinicDoctors");
  localStorage.removeItem("clinicServices");
  localStorage.removeItem("clinicPatients");
  localStorage.removeItem("clinicAppointments");
  localStorage.removeItem("clinicBilling");
  localStorage.removeItem("clinicDbVersion");
  localStorage.removeItem("currentUser");

  initClinicData();
}

initClinicData();

// ---------- Clinic Operating Hours, Holidays & Conflict Helpers ----------
function formatClinicHoursText() {
  const settings = getSettings();
  const shortDays = [];
  for (let i = 0; i < settings.open_days.length; i++) {
    shortDays.push(settings.open_days[i].substring(0, 3));
  }

  let dayText = shortDays.join(", ");
  if (
    settings.open_days.length === 6 &&
    settings.open_days.indexOf("Sunday") === -1
  ) {
    dayText = "Mon - Sat";
  } else if (
    settings.open_days.length === 5 &&
    settings.open_days.indexOf("Saturday") === -1 &&
    settings.open_days.indexOf("Sunday") === -1
  ) {
    dayText = "Mon - Fri";
  } else if (settings.open_days.length === 7) {
    dayText = "Daily (Mon - Sun)";
  }

  let hoursText =
    dayText +
    " · " +
    formatTime12Hour(settings.open_time) +
    " - " +
    formatTime12Hour(settings.close_time);

  if (settings.lunch_start && settings.lunch_end) {
    hoursText +=
      " (Lunch Break: " +
      formatTime12Hour(settings.lunch_start) +
      " - " +
      formatTime12Hour(settings.lunch_end) +
      ")";
  }

  return hoursText;
}

function generateClinicTimeSlots() {
  const settings = getSettings();
  const openMins = timeToMinutes(settings.open_time);
  const closeMins = timeToMinutes(settings.close_time);
  const step = Number(settings.slot_minutes) === 30 ? 30 : 60;
  const lunchStartMins = timeToMinutes(settings.lunch_start);
  const lunchEndMins = timeToMinutes(settings.lunch_end);
  const hasLunch = lunchStartMins !== -1 && lunchEndMins !== -1 && lunchEndMins > lunchStartMins;

  const slots = [];
  if (openMins === -1 || closeMins === -1 || closeMins <= openMins) {
    return slots;
  }

  for (let t = openMins; t + step <= closeMins; t += step) {
    // Skip any slot overlapping the clinic lunch break
    if (hasLunch && t < lunchEndMins && t + step > lunchStartMins) {
      continue;
    }
    slots.push(minutesToTime24(t));
  }

  return slots;
}

function findHolidayByDate(dateStr) {
  if (!dateStr) {
    return null;
  }
  const holidays = getTable("cpamsHolidays");
  for (let i = 0; i < holidays.length; i++) {
    if (holidays[i].holiday_date === dateStr) {
      return holidays[i];
    }
  }
  return null;
}

function checkClinicDateAvailability(dateStr) {
  if (!dateStr) {
    return { available: false, isHoliday: false, isClosedDay: false, reason: "Please choose a valid appointment date." };
  }

  // 1. Check holiday closures first
  const holiday = findHolidayByDate(dateStr);
  if (holiday) {
    return {
      available: false,
      isHoliday: true,
      isClosedDay: false,
      holiday: holiday,
      reason: "Clinic Closed on " + dateStr + ": " + holiday.holiday_name + " (" + holiday.holiday_type + ")."
    };
  }

  // 2. Check weekly operating days using local date parsing
  const dayName = getDayNameFromDate(dateStr);
  const settings = getSettings();
  if (settings.open_days.indexOf(dayName) === -1) {
    return {
      available: false,
      isHoliday: false,
      isClosedDay: true,
      dayName: dayName,
      reason: "Clinic is closed on " + dayName + "s. Open days: " + settings.open_days.join(", ") + "."
    };
  }

  return { available: true, isHoliday: false, isClosedDay: false, dayName: dayName, reason: "" };
}

function getNextOpenClinicDate() {
  const date = new Date();
  for (let i = 1; i <= 30; i++) {
    date.setDate(date.getDate() + 1);
    const candidate = formatLocalDate(date);
    if (checkClinicDateAvailability(candidate).available) {
      return candidate;
    }
  }
  return getTomorrowDate();
}

// Double-booking checker used by Booking modal and Appointments form
function findAppointmentConflict(dateStr, timeStr, doctorId, patientId, excludeAppointmentId) {
  const targetSlot = normalizeTime24(timeStr);
  if (!dateStr || !targetSlot) {
    return { conflict: false, reason: "" };
  }

  const appointments = getTable("cpamsAppointments");
  const settings = getSettings();
  const excludeId = excludeAppointmentId ? Number(excludeAppointmentId) : null;
  const docId = doctorId ? Number(doctorId) : null;
  const patId = patientId ? Number(patientId) : null;

  for (let i = 0; i < appointments.length; i++) {
    const appt = appointments[i];

    // Ignore the appointment currently being edited
    if (excludeId !== null && Number(appt.appointment_id) === excludeId) {
      continue;
    }
    // Cancelled and Archived slots are free again
    if (appt.status === "Cancelled" || appt.status === "Archived") {
      continue;
    }
    if (appt.appointment_date !== dateStr) {
      continue;
    }
    if (normalizeTime24(appt.appointment_time) !== targetSlot) {
      continue;
    }

    // Rule 1: Always prevent the same patient from double-booking two doctors at the same time
    if (patId !== null && Number(appt.patient_id) === patId) {
      return {
        conflict: true,
        type: "patient",
        reason: "This patient already has an active appointment at " + formatTime12Hour(targetSlot) + " on " + dateStr + "."
      };
    }

    // Rule 2: Clinic-wide mode blocks ANY second appointment in the same slot
    if (settings.conflict_mode === "clinic_wide") {
      return {
        conflict: true,
        type: "clinic_wide",
        reason: formatTime12Hour(targetSlot) + " on " + dateStr + " is already taken (clinic-wide single booking rule)."
      };
    }

    // Rule 3: Per-doctor mode blocks two patients booking the same doctor at the same time
    if (docId !== null && Number(appt.doctor_id) === docId) {
      return {
        conflict: true,
        type: "doctor",
        reason: "This dentist already has an appointment at " + formatTime12Hour(targetSlot) + " on " + dateStr + "."
      };
    }
  }

  return { conflict: false, reason: "" };
}

// ---------- Promo Validation & Billing Breakdown Helpers ----------
function validatePromoCode(rawCode, serviceId, baseAmount, checkDateStr) {
  const cleanCode = String(rawCode || "").trim().toUpperCase();
  if (!cleanCode) {
    return { valid: false, message: "Please enter a promo code first.", promo: null, discountAmount: 0 };
  }

  const promos = getTable("cpamsPromos");
  let matchedPromo = null;
  for (let i = 0; i < promos.length; i++) {
    if (String(promos[i].promo_code || "").trim().toUpperCase() === cleanCode) {
      matchedPromo = promos[i];
      break;
    }
  }

  if (!matchedPromo) {
    return { valid: false, message: 'Promo code "' + cleanCode + '" was not found.', promo: null, discountAmount: 0 };
  }
  if (!matchedPromo.is_active) {
    return { valid: false, message: 'Promo code "' + cleanCode + '" is currently inactive.', promo: null, discountAmount: 0 };
  }

  const dateToCheck = checkDateStr || getTodayDate();
  if (matchedPromo.start_date && dateToCheck < matchedPromo.start_date) {
    return { valid: false, message: "This promo starts on " + matchedPromo.start_date + ".", promo: null, discountAmount: 0 };
  }
  if (matchedPromo.end_date && dateToCheck > matchedPromo.end_date) {
    return { valid: false, message: "This promo expired on " + matchedPromo.end_date + ".", promo: null, discountAmount: 0 };
  }

  if (
    matchedPromo.applicable_service_id !== null &&
    matchedPromo.applicable_service_id !== "" &&
    Number(matchedPromo.applicable_service_id) !== Number(serviceId)
  ) {
    const svc = findById(getTable("cpamsServices"), "service_id", matchedPromo.applicable_service_id);
    const svcName = svc ? svc.service_name : "another service";
    return {
      valid: false,
      message: 'Promo "' + cleanCode + '" applies only to ' + svcName + ".",
      promo: null,
      discountAmount: 0
    };
  }

  const base = Math.max(Number(baseAmount || 0), 0);
  let discountAmount = 0;
  if (matchedPromo.discount_type === "Percent") {
    discountAmount = Math.round(base * (Number(matchedPromo.discount_value || 0) / 100) * 100) / 100;
  } else {
    discountAmount = Math.round(Number(matchedPromo.discount_value || 0) * 100) / 100;
  }

  return {
    valid: true,
    message: matchedPromo.promo_code + " applied (" + matchedPromo.title + " · -" + formatPeso(discountAmount) + ")",
    promo: matchedPromo,
    discountAmount: discountAmount
  };
}

// Compute full billing math from base_amount (prevents double-applying discounts)
function calculateBillingBreakdown(baseAmount, discountPercent, promoDiscount, insuranceCoverage, amountPaid) {
  const base = Math.max(Number(baseAmount || 0), 0);
  const discPct = Math.max(Number(discountPercent || 0), 0);
  const discountAmount = Math.round(base * (discPct / 100) * 100) / 100;
  const promoAmount = Math.max(Math.round(Number(promoDiscount || 0) * 100) / 100, 0);
  const insuranceAmount = Math.max(Math.round(Number(insuranceCoverage || 0) * 100) / 100, 0);

  const finalAmount = Math.max(
    Math.round((base - discountAmount - promoAmount - insuranceAmount) * 100) / 100,
    0
  );

  const paidAmount = Math.max(Math.round(Number(amountPaid || 0) * 100) / 100, 0);
  const balance = Math.max(Math.round((finalAmount - paidAmount) * 100) / 100, 0);

  let paymentStatus = "Unpaid";
  if (balance === 0) {
    paymentStatus = "Paid";
  } else if (paidAmount > 0 && balance > 0) {
    paymentStatus = "Partial";
  }

  return {
    base_amount: base,
    discount_amount: discountAmount,
    promo_discount: promoAmount,
    insurance_coverage: insuranceAmount,
    final_amount: finalAmount,
    amount_paid: paidAmount,
    balance: balance,
    payment_status: paymentStatus
  };
}

function getActivePromosForDate(dateStr) {
  const checkDate = dateStr || getTodayDate();
  const promos = getTable("cpamsPromos");
  const active = [];
  for (let i = 0; i < promos.length; i++) {
    const p = promos[i];
    if (!p.is_active) {
      continue;
    }
    if (p.start_date && checkDate < p.start_date) {
      continue;
    }
    if (p.end_date && checkDate > p.end_date) {
      continue;
    }
    active.push(p);
  }
  return active;
}

// ---------- Image Upload & Clipboard Helpers ----------
function readImageFileAsDataUrl(file, onSuccess, onError) {
  if (!file) {
    return;
  }
  if (!file.type || file.type.indexOf("image/") !== 0) {
    if (onError) onError("Please select a valid image file (JPG, PNG, or WebP).");
    return;
  }

  const maxBytes = 500 * 1024;
  if (file.size > maxBytes) {
    const sizeKb = Math.round(file.size / 1024);
    if (onError) {
      onError("Image is too large (" + sizeKb + " KB). Max size is 500 KB (recommended ~200 KB).");
    }
    return;
  }

  const reader = new FileReader();
  reader.onload = function (event) {
    if (onSuccess) onSuccess(event.target.result);
  };
  reader.onerror = function () {
    if (onError) onError("Could not read the selected image file.");
  };
  reader.readAsDataURL(file);
}

function copyTextToClipboard(text) {
  function finish() {
    showToast('Copied promo code "' + text + '"!');
  }

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(finish).catch(function () {
      fallbackCopyText(text);
      finish();
    });
  } else {
    fallbackCopyText(text);
    finish();
  }
}

function fallbackCopyText(text) {
  const temp = document.createElement("textarea");
  temp.value = text;
  temp.style.position = "fixed";
  temp.style.opacity = "0";
  document.body.appendChild(temp);
  temp.select();
  try {
    document.execCommand("copy");
  } catch (err) {
    // Ignore copy error silently
  }
  document.body.removeChild(temp);
}

// ---------- Common UI & Formatting Helpers ----------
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

function fillPaymentMethodOptions(selectElement, includeAll) {
  let html = "";
  if (includeAll) {
    html += '<option value="All">All Methods</option>';
  }
  for (let i = 0; i < PAYMENT_METHODS.length; i++) {
    html += '<option value="' + PAYMENT_METHODS[i] + '">' + PAYMENT_METHODS[i] + "</option>";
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
  }, 2800);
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
  settings: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
  profile: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-3.5 3.6-6 8-6s8 2.5 8 6"/></svg>'
};

// ---------- Session Check, Maintenance Guard & Role-Based Shell ----------
function getCurrentUser() {
  const raw = localStorage.getItem("cpamsCurrentUser");
  if (!raw) {
    return null;
  }
  try {
    return JSON.parse(raw);
  } catch (err) {
    return null;
  }
}

function clearSessionAndGoLogin() {
  localStorage.removeItem("cpamsCurrentUser");
  localStorage.removeItem("currentUser");
  window.location.href = "../Login/Login.html";
}

function requireAuth(allowedRoles) {
  const user = getCurrentUser();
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
      { key: "users", label: "User Accounts", href: "../Users/users.html", icon: NAV_ICONS.users },
      { key: "settings", label: "Settings", href: "../Settings/settings.html", icon: NAV_ICONS.settings }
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

function renderUnderMaintenanceScreen(settings) {
  let untilHtml = "";
  if (settings.maintenance_until) {
    untilHtml =
      '<div class="maintenance-until-pill">Estimated Return: ' + settings.maintenance_until + "</div>";
  }

  document.body.innerHTML =
    '<div class="maintenance-screen-wrap">' +
      '<div class="maintenance-card">' +
        '<div class="maintenance-logo">' + TOOTH_LOGO_SVG + '</div>' +
        '<h1>Under Maintenance</h1>' +
        '<p class="maintenance-msg">' + (settings.maintenance_message || DEFAULT_SETTINGS.maintenance_message) + '</p>' +
        untilHtml +
        '<button type="button" id="maintBackLoginBtn" class="btn-primary">Back to Login</button>' +
      '</div>' +
    '</div>';

  document.getElementById("maintBackLoginBtn").addEventListener("click", clearSessionAndGoLogin);
}

// Create or update Admin's top amber notice bar
function syncMaintenanceAmberBar(user) {
  const settings = getSettings();
  const existingBar = document.getElementById("maintenanceAmberBar");
  const mainArea = document.querySelector(".main-area");

  if (settings.maintenance_mode && user.role === "Admin" && mainArea) {
    let cashierNote = "Patient portal and Sign Up are paused.";
    if (settings.maintenance_block_cashier) {
      cashierNote = "Patient portal, Sign Up, and Cashier access are paused.";
    }

    const barHtml =
      '<span><strong>Maintenance Mode is Active</strong> — ' + cashierNote + '</span>' +
      '<a href="../Settings/settings.html" class="amber-bar-link">Open Settings</a>';

    if (existingBar) {
      existingBar.innerHTML = barHtml;
    } else {
      const bar = document.createElement("div");
      bar.id = "maintenanceAmberBar";
      bar.className = "maintenance-amber-bar";
      bar.innerHTML = barHtml;
      mainArea.insertBefore(bar, mainArea.firstChild);
    }
  } else if (existingBar) {
    existingBar.remove();
  }
}

function getTopbarAvatarHtml(user) {
  if (user.patient_id) {
    const patient = findById(getTable("cpamsPatients"), "patient_id", user.patient_id);
    if (patient && patient.photo_data) {
      return '<img src="' + patient.photo_data + '" alt="" class="avatar-img">';
    }
  }
  return getInitials(user.full_name);
}

function refreshTopbarAvatar(user) {
  const avatarEl = document.getElementById("topbarUserAvatar");
  if (avatarEl && user) {
    avatarEl.innerHTML = getTopbarAvatarHtml(user);
  }
}

function renderAppShell(activeKey, allowedRoles) {
  const user = requireAuth(allowedRoles);
  if (!user) {
    return null;
  }

  // Enforce Maintenance Mode for User (and Cashier if enabled)
  const settings = getSettings();
  const isBlocked =
    settings.maintenance_mode &&
    (user.role === "User" || (user.role === "Cashier" && settings.maintenance_block_cashier));

  if (isBlocked) {
    renderUnderMaintenanceScreen(settings);
    return null;
  }

  // Show top amber bar for Admin while Maintenance Mode is active
  syncMaintenanceAmberBar(user);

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
        '<div id="topbarUserAvatar" class="user-avatar" aria-hidden="true">' + getTopbarAvatarHtml(user) + '</div>' +
        '<div class="user-greeting">' +
          '<span class="greeting-name">Hi ' + getFirstName(user.full_name) + '!</span>' +
          '<span class="role-badge">' + roleLabel + '</span>' +
        '</div>' +
      '</div>' +
      '<button type="button" id="logoutBtn" class="btn-logout">Logout</button>';

    document.getElementById("logoutBtn").addEventListener("click", function () {
      localStorage.removeItem("cpamsCurrentUser");
      localStorage.removeItem("currentUser");
      document.body.classList.add("fade-out");
      setTimeout(function () {
        window.location.href = "../Login/Login.html";
      }, 350);
    });
  }

  return user;
}
