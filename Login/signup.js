const signupFormView = document.getElementById("signupFormView");
const signupMaintenanceView = document.getElementById("signupMaintenanceView");
const signupMaintMessage = document.getElementById("signupMaintMessage");
const signupMaintUntil = document.getElementById("signupMaintUntil");
const signupForm = document.getElementById("signupForm");
const signupMessage = document.getElementById("signupMessage");

function showSignupMaintenanceScreen() {
  const settings = getSettings();
  signupFormView.classList.add("hidden");
  signupMaintenanceView.classList.remove("hidden");
  signupMaintMessage.textContent = settings.maintenance_message || "New patient registration is temporarily unavailable during maintenance.";

  if (settings.maintenance_until) {
    signupMaintUntil.textContent = "Estimated Return: " + settings.maintenance_until;
    signupMaintUntil.classList.remove("hidden");
  } else {
    signupMaintUntil.classList.add("hidden");
  }
}

function showSignupMessage(text, cssClass) {
  signupMessage.className = "";
  void signupMessage.offsetWidth;
  signupMessage.textContent = text;
  signupMessage.className = cssClass;
}

// Block Sign Up immediately when Maintenance Mode is active
if (getSettings().maintenance_mode) {
  showSignupMaintenanceScreen();
}

signupForm.addEventListener("submit", function (event) {
  event.preventDefault();

  // Re-check Maintenance Mode right before creating the account
  if (getSettings().maintenance_mode) {
    showSignupMaintenanceScreen();
    return;
  }

  const fullName = document.getElementById("regFullName").value.trim();
  const ageVal = Number(document.getElementById("regAge").value);
  const email = document.getElementById("regEmail").value.trim();
  const phone = document.getElementById("regPhone").value.trim();
  const address = document.getElementById("regAddress").value.trim();
  const username = document.getElementById("regUsername").value.trim().toLowerCase();
  const password = document.getElementById("regPassword").value;
  const confirmPassword = document.getElementById("regConfirmPassword").value;

  // 1. Require all fields
  if (!fullName || !email || !phone || !address || !username || !password || !confirmPassword) {
    showSignupMessage("Please fill in all required fields.", "message-error");
    return;
  }

  if (isNaN(ageVal) || ageVal < 1 || ageVal > 120) {
    showSignupMessage("Please enter a valid age between 1 and 120.", "message-error");
    return;
  }

  if (username.indexOf(" ") !== -1) {
    showSignupMessage("Username must not contain spaces.", "message-error");
    return;
  }

  if (password.length < 4) {
    showSignupMessage("Password must be at least 4 characters long.", "message-error");
    return;
  }

  // 2. Check password match
  if (password !== confirmPassword) {
    showSignupMessage("Passwords do not match. Please try again.", "message-error");
    return;
  }

  const users = getTable("cpamsUsers");
  const patients = getTable("cpamsPatients");

  // 3. Reject duplicate usernames
  for (let i = 0; i < users.length; i++) {
    if (String(users[i].username || "").toLowerCase() === username) {
      showSignupMessage("That username is already taken. Please choose another.", "message-error");
      return;
    }
  }

  // 4. Reject duplicate emails
  const lowerEmail = email.toLowerCase();
  for (let i = 0; i < patients.length; i++) {
    if (String(patients[i].email || "").toLowerCase() === lowerEmail) {
      showSignupMessage("An account with this email address already exists.", "message-error");
      return;
    }
  }

  // 5. Create BOTH patient profile (cpamsPatients) and linked User account (cpamsUsers)
  const newPatientId = getNextId(patients, "patient_id");
  const newUserId = getNextId(users, "user_id");

  patients.push({
    patient_id: newPatientId,
    full_name: fullName,
    age: ageVal,
    email: email,
    phone: phone,
    birth_date: "",
    address: address,
    notes: "",
    photo_data: "",
    insurance_id: 1,
    policy_no: ""
  });

  users.push({
    user_id: newUserId,
    username: username,
    password: password,
    full_name: fullName,
    role: "User",
    patient_id: newPatientId,
    status: "Active"
  });

  if (!saveTable("cpamsPatients", patients)) {
    return;
  }
  if (!saveTable("cpamsUsers", users)) {
    // Roll back patient profile if user save failed
    patients.pop();
    saveTable("cpamsPatients", patients);
    return;
  }

  showSignupMessage("Account created! Redirecting to Sign In...", "message-success");
  setTimeout(function () {
    window.location.href = "Login.html";
  }, 900);
});
