// Admin-only guard: Cashier and User are automatically redirected to ../Dashboard/dashboard.html
const currentUser = renderAppShell("users", ["Admin"]);

if (currentUser) {
  const userSearch = document.getElementById("userSearch");
  const userTableBody = document.getElementById("userTableBody");
  const userModal = setupModal("userModal", "closeUserModal", "cancelUserBtn");
  const userModalTitle = document.getElementById("userModalTitle");
  const userForm = document.getElementById("userForm");

  const editUserId = document.getElementById("editUserId");
  const usrFullName = document.getElementById("usrFullName");
  const usrUsername = document.getElementById("usrUsername");
  const usrPassword = document.getElementById("usrPassword");
  const usrRole = document.getElementById("usrRole");
  const usrStatus = document.getElementById("usrStatus");
  const linkedPatientGroup = document.getElementById("linkedPatientGroup");
  const usrPatientId = document.getElementById("usrPatientId");

  // ---------- 1. Modal Helper Functions ----------
  function togglePatientDropdown() {
    if (usrRole.value === "User") {
      linkedPatientGroup.classList.remove("hidden");
    } else {
      linkedPatientGroup.classList.add("hidden");
    }
  }

  function populatePatientOptions() {
    const patients = getTable("cpamsPatients");
    let optionsHtml = "";
    for (let i = 0; i < patients.length; i++) {
      optionsHtml +=
        '<option value="' + patients[i].patient_id + '">' +
          "#" + patients[i].patient_id + " — " + patients[i].full_name +
        "</option>";
    }
    usrPatientId.innerHTML = optionsHtml;
  }

  // ---------- 2. Render User Accounts Table ----------
  function renderUsers() {
    const users = getTable("cpamsUsers");
    const patients = getTable("cpamsPatients");
    const query = userSearch.value.trim().toLowerCase();

    let html = "";
    let visibleCount = 0;

    for (let i = 0; i < users.length; i++) {
      const u = users[i];
      const searchText = (u.full_name + " " + u.username + " " + u.role).toLowerCase();
      if (query && searchText.indexOf(query) === -1) continue;

      visibleCount++;

      let linkedPatientText = "—";
      if (u.patient_id) {
        const pat = findById(patients, "patient_id", u.patient_id);
        if (pat) {
          linkedPatientText = pat.full_name + " (#" + pat.patient_id + ")";
        }
      }

      const statusText = u.status || "Active";
      const statusClass = "status-" + statusText.toLowerCase();
      const roleClass = u.role.toLowerCase();

      let deleteBtn = '<button type="button" class="btn-sm btn-danger" data-delete-user="' + u.user_id + '">Delete</button>';
      if (Number(u.user_id) === Number(currentUser.user_id)) {
        deleteBtn = '<span class="muted-text">Current</span>';
      }

      html +=
        "<tr>" +
          "<td>#" + u.user_id + "</td>" +
          "<td><strong>" + u.full_name + "</strong></td>" +
          '<td><code class="username-code">' + u.username + "</code></td>" +
          '<td><span class="role-tag ' + roleClass + '">' + u.role + "</span></td>" +
          "<td>" + linkedPatientText + "</td>" +
          '<td><span class="status-badge ' + statusClass + '">' + statusText + "</span></td>" +
          '<td class="actions-cell">' +
            '<button type="button" class="btn-sm" data-edit-user="' + u.user_id + '">Edit</button>' +
            deleteBtn +
          "</td>" +
        "</tr>";
    }

    if (visibleCount === 0) {
      userTableBody.innerHTML =
        '<tr><td colspan="7" class="empty-state">No matching user accounts found.</td></tr>';
      return;
    }

    userTableBody.innerHTML = html;
  }

  // ---------- 3. Add, Edit & Delete Accounts ----------
  function openUserModal(userId) {
    populatePatientOptions();

    if (userId) {
      const u = findById(getTable("cpamsUsers"), "user_id", userId);
      if (!u) return;
      userModalTitle.textContent = "Edit User #" + u.user_id;
      editUserId.value = u.user_id;
      usrFullName.value = u.full_name;
      usrUsername.value = u.username;
      usrPassword.value = u.password;
      usrRole.value = u.role;
      usrStatus.value = u.status || "Active";
      if (u.patient_id) usrPatientId.value = u.patient_id;
    } else {
      userModalTitle.textContent = "Add User Account";
      editUserId.value = "";
      usrFullName.value = "";
      usrUsername.value = "";
      usrPassword.value = "";
      usrRole.value = "Cashier";
      usrStatus.value = "Active";
    }

    togglePatientDropdown();
    userModal.open();
  }

  document.getElementById("addUserBtn").addEventListener("click", function () {
    openUserModal(null);
  });

  usrRole.addEventListener("change", togglePatientDropdown);

  userForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const users = getTable("cpamsUsers");
    const cleanUsername = usrUsername.value.trim().toLowerCase();

    let linkedPatientId = null;
    if (usrRole.value === "User") {
      linkedPatientId = Number(usrPatientId.value);
    }

    // Prevent duplicate usernames
    for (let i = 0; i < users.length; i++) {
      if (
        String(users[i].username || "").toLowerCase() === cleanUsername &&
        Number(users[i].user_id) !== Number(editUserId.value)
      ) {
        showToast("That username is already taken.");
        return;
      }
    }

    let updatedRecord = null;
    if (editUserId.value) {
      const targetId = Number(editUserId.value);
      for (let i = 0; i < users.length; i++) {
        if (Number(users[i].user_id) === targetId) {
          users[i].full_name = usrFullName.value.trim();
          users[i].username = cleanUsername;
          users[i].password = usrPassword.value.trim();
          users[i].role = usrRole.value;
          users[i].status = usrStatus.value;
          users[i].patient_id = linkedPatientId;
          updatedRecord = users[i];
          break;
        }
      }
    } else {
      users.push({
        user_id: getNextId(users, "user_id"),
        username: cleanUsername,
        password: usrPassword.value.trim(),
        full_name: usrFullName.value.trim(),
        role: usrRole.value,
        patient_id: linkedPatientId,
        status: usrStatus.value
      });
    }

    if (!saveTable("cpamsUsers", users)) {
      return;
    }

    // Keep current Admin session name in sync if they edited their own account
    if (updatedRecord && Number(updatedRecord.user_id) === Number(currentUser.user_id)) {
      localStorage.setItem("cpamsCurrentUser", JSON.stringify(updatedRecord));
    }

    userModal.close();
    renderUsers();
    if (editUserId.value) {
      showToast("User account updated!");
    } else {
      showToast("New user account created!");
    }
  });

  userTableBody.addEventListener("click", function (event) {
    const editBtn = event.target.closest("[data-edit-user]");
    if (editBtn) {
      openUserModal(Number(editBtn.getAttribute("data-edit-user")));
      return;
    }

    const deleteBtn = event.target.closest("[data-delete-user]");
    if (deleteBtn) {
      const uid = Number(deleteBtn.getAttribute("data-delete-user"));
      if (uid === Number(currentUser.user_id)) return;
      if (!confirm("Delete user account #" + uid + "?")) return;

      deleteById("cpamsUsers", "user_id", uid);
      renderUsers();
      showToast("User account removed.");
    }
  });

  userSearch.addEventListener("input", renderUsers);
  renderUsers();
}
