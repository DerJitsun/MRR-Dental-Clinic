const loginForm = document.getElementById("loginForm");
const messageBox = document.getElementById("message");
const loginClinicHours = document.getElementById("loginClinicHours");
const loginMaintenanceNotice = document.getElementById("loginMaintenanceNotice");

// Show Clinic Operating Hours on the Sign In page
if (loginClinicHours) {
  loginClinicHours.innerHTML =
    "<strong>Clinic Operating Hours</strong><br>" + formatClinicHoursText();
}

// Show an amber note if Maintenance Mode is ON (Admin login stays open)
const clinicSettings = getSettings();
if (clinicSettings.maintenance_mode && loginMaintenanceNotice) {
  loginMaintenanceNotice.classList.remove("hidden");
  loginMaintenanceNotice.innerHTML =
    "<strong>Maintenance Mode is Active.</strong> Patient Sign Up and Portal access are temporarily paused. Admin sign-in remains open.";
}

// Show welcome or error message and replay its CSS animation
function showLoginMessage(text, cssClass) {
  messageBox.className = "";
  void messageBox.offsetWidth;
  messageBox.textContent = text;
  messageBox.className = cssClass;
}

// Check username and password against cpamsUsers in localStorage
loginForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const username = document.getElementById("username").value.trim().toLowerCase();
  const password = document.getElementById("password").value.trim();
  const users = getTable("cpamsUsers");

  let matchedUser = null;

  for (let i = 0; i < users.length; i++) {
    const user = users[i];
    if (
      user.username.toLowerCase() === username &&
      user.password === password &&
      user.status !== "Inactive"
    ) {
      matchedUser = user;
      break;
    }
  }

  if (matchedUser) {
    localStorage.setItem("cpamsCurrentUser", JSON.stringify(matchedUser));
    localStorage.removeItem("currentUser");
    showLoginMessage("Welcome, " + matchedUser.full_name + "! Redirecting...", "message-welcome");

    setTimeout(function () {
      window.location.href = "../Dashboard/dashboard.html";
    }, 550);
  } else {
    showLoginMessage("Wrong username or password (or inactive account).", "message-error");
  }
});
