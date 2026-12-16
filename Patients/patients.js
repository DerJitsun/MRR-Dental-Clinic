const currentUser = renderAppShell("patients");

if (currentUser) {
  const isUser = currentUser.role === "User";
  const isAdmin = currentUser.role === "Admin";

  const pageTitle = document.getElementById("pageTitle");
  const pageSubtitle = document.getElementById("pageSubtitle");
  const headerControls = document.getElementById("headerControls");
  const directoryPanel = document.getElementById("directoryPanel");
  const profilePanel = document.getElementById("profilePanel");

  // ---------- 1. USER VIEW: MY PROFILE ----------
  function loadMyProfile() {
    pageTitle.textContent = "My Profile";
    pageSubtitle.textContent = "Keep your contact details and dental notes up to date";
    headerControls.classList.add("hidden");
    directoryPanel.classList.add("hidden");
    profilePanel.classList.remove("hidden");

    const myRecord = findById(getTable("clinicPatients"), "patient_id", currentUser.patient_id);

    if (myRecord) {
      document.getElementById("profileAvatar").textContent = getInitials(myRecord.full_name);
      document.getElementById("profileHeading").textContent = myRecord.full_name;
      document.getElementById("profilePatientId").textContent = myRecord.patient_id;
      document.getElementById("profName").value = myRecord.full_name || "";
      document.getElementById("profPhone").value = myRecord.phone || "";
      document.getElementById("profEmail").value = myRecord.email || "";
      document.getElementById("profBirth").value = myRecord.birth_date || "";
      document.getElementById("profAddress").value = myRecord.address || "";
      document.getElementById("profNotes").value = myRecord.notes || "";
    }

    document.getElementById("profileForm").addEventListener("submit", function (event) {
      event.preventDefault();

      const updatedName = document.getElementById("profName").value.trim();
      const patients = getTable("clinicPatients");

      for (let i = 0; i < patients.length; i++) {
        if (patients[i].patient_id === currentUser.patient_id) {
          patients[i].full_name = updatedName;
          patients[i].phone = document.getElementById("profPhone").value.trim();
          patients[i].email = document.getElementById("profEmail").value.trim();
          patients[i].birth_date = document.getElementById("profBirth").value;
          patients[i].address = document.getElementById("profAddress").value.trim();
          patients[i].notes = document.getElementById("profNotes").value.trim();
          break;
        }
      }
      saveTable("clinicPatients", patients);

      // Keep login account display name in sync
      const users = getTable("clinicUsers");
      for (let i = 0; i < users.length; i++) {
        if (users[i].user_id === currentUser.user_id) {
          users[i].full_name = updatedName;
          break;
        }
      }
      saveTable("clinicUsers", users);

      currentUser.full_name = updatedName;
      localStorage.setItem("currentUser", JSON.stringify(currentUser));

      document.getElementById("profileAvatar").textContent = getInitials(updatedName);
      document.getElementById("profileHeading").textContent = updatedName;
      showToast("Profile updated successfully!");
    });
  }

  // ---------- 2. ADMIN & CASHIER VIEW: PATIENTS DIRECTORY ----------
  function loadPatientsDirectory() {
    const patientSearch = document.getElementById("patientSearch");
    const patientTableBody = document.getElementById("patientTableBody");
    const patientModal = setupModal("patientModal", "closePatientModal", "cancelPatientBtn");
    const patientModalTitle = document.getElementById("patientModalTitle");
    const patientForm = document.getElementById("patientForm");
    const editPatientId = document.getElementById("editPatientId");
    const patName = document.getElementById("patName");
    const patPhone = document.getElementById("patPhone");
    const patBirth = document.getElementById("patBirth");
    const patEmail = document.getElementById("patEmail");
    const patAddress = document.getElementById("patAddress");
    const patNotes = document.getElementById("patNotes");

    function renderPatients() {
      const patients = getTable("clinicPatients");
      const query = patientSearch.value.trim().toLowerCase();
      let html = "";
      let visibleCount = 0;

      for (let i = 0; i < patients.length; i++) {
        const p = patients[i];
        const searchText = (p.full_name + " " + p.phone + " " + p.email + " " + p.address).toLowerCase();
        if (query && searchText.indexOf(query) === -1) continue;

        visibleCount++;

        let noteHtml = "";
        if (p.notes) {
          noteHtml = '<span class="sub-note">' + p.notes + "</span>";
        }

        let deleteBtn = "";
        if (isAdmin) {
          deleteBtn = '<button type="button" class="btn-sm btn-danger" data-delete-pat="' + p.patient_id + '">Delete</button>';
        }

        html +=
          "<tr>" +
            "<td>#" + p.patient_id + "</td>" +
            "<td><strong>" + p.full_name + "</strong>" + noteHtml + "</td>" +
            "<td>" + (p.phone || "—") + "</td>" +
            "<td>" + (p.email || "—") + "</td>" +
            "<td>" + (p.birth_date || "—") + "</td>" +
            "<td>" + (p.address || "—") + "</td>" +
            '<td class="actions-cell">' +
              '<button type="button" class="btn-sm" data-edit-pat="' + p.patient_id + '">Edit</button>' +
              deleteBtn +
            "</td>" +
          "</tr>";
      }

      if (visibleCount === 0) {
        patientTableBody.innerHTML =
          '<tr><td colspan="7" class="empty-state">No matching patients found.</td></tr>';
        return;
      }

      patientTableBody.innerHTML = html;
    }

    function openPatientModal(patientId) {
      if (patientId) {
        const p = findById(getTable("clinicPatients"), "patient_id", patientId);
        if (!p) return;
        patientModalTitle.textContent = "Edit Patient #" + p.patient_id;
        editPatientId.value = p.patient_id;
        patName.value = p.full_name || "";
        patPhone.value = p.phone || "";
        patBirth.value = p.birth_date || "";
        patEmail.value = p.email || "";
        patAddress.value = p.address || "";
        patNotes.value = p.notes || "";
      } else {
        patientModalTitle.textContent = "Register New Patient";
        editPatientId.value = "";
        patName.value = "";
        patPhone.value = "";
        patBirth.value = "";
        patEmail.value = "";
        patAddress.value = "";
        patNotes.value = "";
      }
      patientModal.open();
    }

    document.getElementById("addPatientBtn").addEventListener("click", function () {
      openPatientModal(null);
    });

    patientForm.addEventListener("submit", function (event) {
      event.preventDefault();
      const patients = getTable("clinicPatients");

      if (editPatientId.value) {
        const targetId = Number(editPatientId.value);
        for (let i = 0; i < patients.length; i++) {
          if (patients[i].patient_id === targetId) {
            patients[i].full_name = patName.value.trim();
            patients[i].phone = patPhone.value.trim();
            patients[i].birth_date = patBirth.value;
            patients[i].email = patEmail.value.trim();
            patients[i].address = patAddress.value.trim();
            patients[i].notes = patNotes.value.trim();
            break;
          }
        }
        showToast("Patient record updated!");
      } else {
        patients.push({
          patient_id: getNextId(patients, "patient_id"),
          full_name: patName.value.trim(),
          phone: patPhone.value.trim(),
          birth_date: patBirth.value,
          email: patEmail.value.trim(),
          address: patAddress.value.trim(),
          notes: patNotes.value.trim()
        });
        showToast("New patient registered!");
      }

      saveTable("clinicPatients", patients);
      patientModal.close();
      renderPatients();
    });

    patientTableBody.addEventListener("click", function (event) {
      const editBtn = event.target.closest("[data-edit-pat]");
      if (editBtn) {
        openPatientModal(Number(editBtn.getAttribute("data-edit-pat")));
        return;
      }

      const deleteBtn = event.target.closest("[data-delete-pat]");
      if (deleteBtn && isAdmin) {
        const patId = Number(deleteBtn.getAttribute("data-delete-pat"));
        if (!confirm("Delete patient #" + patId + "?")) return;

        deleteById("clinicPatients", "patient_id", patId);
        renderPatients();
        showToast("Patient removed.");
      }
    });

    patientSearch.addEventListener("input", renderPatients);
    renderPatients();
  }

  // Load the correct view based on role
  if (isUser) {
    loadMyProfile();
  } else {
    loadPatientsDirectory();
  }
}
