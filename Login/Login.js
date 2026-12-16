const loginForm = document.getElementById("loginForm");
const messageBox = document.getElementById("message");

// Show welcome or error message and replay its CSS animation
function showLoginMessage(text, cssClass) {
  messageBox.className = "";
  void messageBox.offsetWidth;
  messageBox.textContent = text;
  messageBox.className = cssClass;
}

// Check username and password against clinicUsers in localStorage
loginForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const username = document.getElementById("username").value.trim().toLowerCase();
  const password = document.getElementById("password").value.trim();
  const users = getTable("clinicUsers");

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
    localStorage.setItem("currentUser", JSON.stringify(matchedUser));
    showLoginMessage("Welcome, " + matchedUser.full_name + "! Redirecting...", "message-welcome");

    setTimeout(function () {
      window.location.href = "../Dashboard/dashboard.html";
    }, 600);
  } else {
    showLoginMessage("Wrong username or password (or inactive account).", "message-error");
  }
});
