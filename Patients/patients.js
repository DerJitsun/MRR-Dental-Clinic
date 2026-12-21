const currentUser = renderAppShell("patients");

if (currentUser) {
  const isUser = currentUser.role === "User";
  const isAdmin = currentUser.role === "Admin";

  const pageTitle = document.getElementById("pageTitle");
  const pageSubtitle = document.getElementById("pageSubtitle");
  const headerControls = document.getElementById("headerControls");
  const directoryPanel = document.getElementById("directoryPanel");
  const profilePanel = document.getElementById("profilePanel");

  // Populate Insurance/HMO dropdown (keeps current provider selectable if deactivated later)
  function populateInsuranceDropdown(selectEl, selectedId) {
    const providers = getTable("cpamsInsurance");
    let html = "";
    for (let i = 0; i < providers.length; i++) {
      const p = providers[i];
      if (!p.is_active && Number(p.insurance_id) !== Number(selectedId)) {
        continue;
      }
      let extra = "";
      if (!p.is_active) extra = " (Inactive)";
      html +=
        '<option value="' + p.insurance_id + '">' +
          p.provider_name + extra +
        "</option>";
    }
    selectEl.innerHTML = html;
    if (selectedId) {
      selectEl.value = selectedId;
    }
  }

  function renderCircleAvatar(container, name, photoData) {
    if (photoData) {
      container.innerHTML = '<img src="' + photoData + '" alt="' + (name || "Patient") + '" class="avatar-img">';
    } else {
      container.textContent = getInitials(name || "PT");
    }
  }

  // ---------- 1. USER VIEW: MY PROFILE ----------
  function loadMyProfile() {
    pageTitle.textContent = "My Profile";
    pageSubtitle.textContent = "Keep your contact details, profile photo, and HMO information up to date";
    headerControls.classList.add("hidden");
    directoryPanel.classList.add("hidden");
    profilePanel.classList.remove("hidden");

    const profileAvatar = document.getElementById("profileAvatar");
    const profPhotoInput = document.getElementById("profPhotoInput");
    const removeProfPhotoBtn = document.getElementById("removeProfPhotoBtn");
    const profPhotoError = document.getElementById("profPhotoError");

    const myRecord = findById(getTable("cpamsPatients"), "patient_id", currentUser.patient_id);
    let myPhotoData = myRecord && myRecord.photo_data ? myRecord.photo_data : "";

    if (myRecord) {
      renderCircleAvatar(profileAvatar, myRecord.full_name, myPhotoData);
      document.getElementById("profileHeading").textContent = myRecord.full_name;
      document.getElementById("profilePatientId").textContent = myRecord.patient_id;
      document.getElementById("profName").value = myRecord.full_name || "";
      document.getElementById("profAge").value = myRecord.age || "";
      document.getElementById("profPhone").value = myRecord.phone || "";
      document.getElementById("profEmail").value = myRecord.email || "";
      document.getElementById("profBirth").value = myRecord.birth_date || "";
      document.getElementById("profAddress").value = myRecord.address || "";
      populateInsuranceDropdown(document.getElementById("profInsuranceId"), myRecord.insurance_id || 1);
      document.getElementById("profPolicyNo").value = myRecord.policy_no || "";
      document.getElementById("profNotes").value = myRecord.notes || "";
    }

    profPhotoInput.addEventListener("change", function () {
      profPhotoError.classList.add("hidden");
      const file = profPhotoInput.files[0];
      if (!file) return;

      readImageFileAsDataUrl(
        file,
        function (dataUrl) {
          myPhotoData = dataUrl;
          renderCircleAvatar(profileAvatar, document.getElementById("profName").value, myPhotoData);
        },
        function (errorMsg) {
          profPhotoError.textContent = errorMsg;
          profPhotoError.classList.remove("hidden");
          profPhotoInput.value = "";
        }
      );
    });

    removeProfPhotoBtn.addEventListener("click", function () {
      myPhotoData = "";
      profPhotoInput.value = "";
      profPhotoError.classList.add("hidden");
      renderCircleAvatar(profileAvatar, document.getElementById("profName").value, "");
    });

    document.getElementById("profileForm").addEventListener("submit", function (event) {
      event.preventDefault();

      const updatedName = document.getElementById("profName").value.trim();
      const ageRaw = document.getElementById("profAge").value.trim();
      const patients = getTable("cpamsPatients");

      for (let i = 0; i < patients.length; i++) {
        if (Number(patients[i].patient_id) === Number(currentUser.patient_id)) {
          patients[i].full_name = updatedName;
          patients[i].age = ageRaw ? Number(ageRaw) : null;
          patients[i].phone = document.getElementById("profPhone").value.trim();
          patients[i].email = document.getElementById("profEmail").value.trim();
          patients[i].birth_date = document.getElementById("profBirth").value;
          patients[i].address = document.getElementById("profAddress").value.trim();
          patients[i].insurance_id = Number(document.getElementById("profInsuranceId").value || 1);
          patients[i].policy_no = document.getElementById("profPolicyNo").value.trim();
          patients[i].notes = document.getElementById("profNotes").value.trim();
          patients[i].photo_data = myPhotoData;
          break;
        }
      }

      if (!saveTable("cpamsPatients", patients)) {
        return;
      }

      // Keep login account display name in sync
      const users = getTable("cpamsUsers");
      for (let i = 0; i < users.length; i++) {
        if (Number(users[i].user_id) === Number(currentUser.user_id)) {
          users[i].full_name = updatedName;
          break;
        }
      }
      saveTable("cpamsUsers", users);

      currentUser.full_name = updatedName;
      localStorage.setItem("cpamsCurrentUser", JSON.stringify(currentUser));

      renderCircleAvatar(profileAvatar, updatedName, myPhotoData);
      refreshTopbarAvatar(currentUser);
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

    const patPhotoGroup = document.getElementById("patPhotoGroup");
    const patPhotoPreview = document.getElementById("patPhotoPreview");
    const patPhotoInput = document.getElementById("patPhotoInput");
    const removePatPhotoBtn = document.getElementById("removePatPhotoBtn");
    const patPhotoError = document.getElementById("patPhotoError");

    const patName = document.getElementById("patName");
    const patAge = document.getElementById("patAge");
    const patPhone = document.getElementById("patPhone");
    const patBirth = document.getElementById("patBirth");
    const patEmail = document.getElementById("patEmail");
    const patAddress = document.getElementById("patAddress");
    const patInsuranceId = document.getElementById("patInsuranceId");
    const patPolicyNo = document.getElementById("patPolicyNo");
    const patNotes = document.getElementById("patNotes");

    let modalPhotoData = "";

    // Only Admin can upload or remove patient photos inside Patients/
    if (isAdmin) {
      patPhotoGroup.classList.remove("hidden");

      patPhotoInput.addEventListener("change", function () {
        patPhotoError.classList.add("hidden");
        const file = patPhotoInput.files[0];
        if (!file) return;

        readImageFileAsDataUrl(
          file,
          function (dataUrl) {
            modalPhotoData = dataUrl;
            renderCircleAvatar(patPhotoPreview, patName.value, modalPhotoData);
          },
          function (errorMsg) {
            patPhotoError.textContent = errorMsg;
            patPhotoError.classList.remove("hidden");
            patPhotoInput.value = "";
          }
        );
      });

      removePatPhotoBtn.addEventListener("click", function () {
        modalPhotoData = "";
        patPhotoInput.value = "";
        patPhotoError.classList.add("hidden");
        renderCircleAvatar(patPhotoPreview, patName.value, "");
      });

      patName.addEventListener("input", function () {
        if (!modalPhotoData) {
          renderCircleAvatar(patPhotoPreview, patName.value, "");
        }
      });
    }

    function renderPatients() {
      const patients = getTable("cpamsPatients");
      const providers = getTable("cpamsInsurance");
      const query = patientSearch.value.trim().toLowerCase();
      let html = "";
      let visibleCount = 0;

      for (let i = 0; i < patients.length; i++) {
        const p = patients[i];
        const provider = findById(providers, "insurance_id", p.insurance_id || 1);
        const providerName = provider ? provider.provider_name : "None / Self Pay";

        const searchText = (
          p.full_name + " " + p.phone + " " + p.email + " " + p.address + " " + providerName
        ).toLowerCase();
        if (query && searchText.indexOf(query) === -1) continue;

        visibleCount++;

        let noteHtml = "";
        if (p.notes) {
          noteHtml = '<span class="sub-note">' + p.notes + "</span>";
        }

        let avatarHtml = '<div class="table-avatar">' + getInitials(p.full_name) + "</div>";
        if (p.photo_data) {
          avatarHtml = '<div class="table-avatar"><img src="' + p.photo_data + '" alt="" class="avatar-img"></div>';
        }

        let ageBirthText = "—";
        if (p.age && p.birth_date) {
          ageBirthText = p.age + " yrs<span class=\"sub-note\">" + p.birth_date + "</span>";
        } else if (p.age) {
          ageBirthText = p.age + " yrs";
        } else if (p.birth_date) {
          ageBirthText = p.birth_date;
        }

        let hmoHtml = providerName;
        if (p.policy_no) {
          hmoHtml += '<span class="sub-note">Policy: ' + p.policy_no + "</span>";
        }

        let deleteBtn = "";
        if (isAdmin) {
          deleteBtn = '<button type="button" class="btn-sm btn-danger" data-delete-pat="' + p.patient_id + '">Delete</button>';
        }

        html +=
          "<tr>" +
            "<td>#" + p.patient_id + "</td>" +
            '<td><div class="table-patient-cell">' + avatarHtml + "<div><strong>" + p.full_name + "</strong>" + noteHtml + "</div></div></td>" +
            "<td>" + (p.phone || "—") + "</td>" +
            "<td>" + (p.email || "—") + "</td>" +
            "<td>" + ageBirthText + "</td>" +
            "<td>" + hmoHtml + "</td>" +
            "<td>" + (p.address || "—") + "</td>" +
            '<td class="actions-cell">' +
              '<button type="button" class="btn-sm" data-edit-pat="' + p.patient_id + '">Edit</button>' +
              deleteBtn +
            "</td>" +
          "</tr>";
      }

      if (visibleCount === 0) {
        patientTableBody.innerHTML =
          '<tr><td colspan="8" class="empty-state">No matching patients found.</td></tr>';
        return;
      }

      patientTableBody.innerHTML = html;
    }

    function openPatientModal(patientId) {
      patPhotoInput.value = "";
      patPhotoError.classList.add("hidden");

      if (patientId) {
        const p = findById(getTable("cpamsPatients"), "patient_id", patientId);
        if (!p) return;
        patientModalTitle.textContent = "Edit Patient #" + p.patient_id;
        editPatientId.value = p.patient_id;
        patName.value = p.full_name || "";
        patAge.value = p.age || "";
        patPhone.value = p.phone || "";
        patBirth.value = p.birth_date || "";
        patEmail.value = p.email || "";
        patAddress.value = p.address || "";
        populateInsuranceDropdown(patInsuranceId, p.insurance_id || 1);
        patPolicyNo.value = p.policy_no || "";
        patNotes.value = p.notes || "";
        modalPhotoData = p.photo_data || "";
      } else {
        patientModalTitle.textContent = "Register New Patient";
        editPatientId.value = "";
        patName.value = "";
        patAge.value = "";
        patPhone.value = "";
        patBirth.value = "";
        patEmail.value = "";
        patAddress.value = "";
        populateInsuranceDropdown(patInsuranceId, 1);
        patPolicyNo.value = "";
        patNotes.value = "";
        modalPhotoData = "";
      }

      if (isAdmin) {
        renderCircleAvatar(patPhotoPreview, patName.value, modalPhotoData);
      }
      patientModal.open();
    }

    document.getElementById("addPatientBtn").addEventListener("click", function () {
      openPatientModal(null);
    });

    patientForm.addEventListener("submit", function (event) {
      event.preventDefault();
      const patients = getTable("cpamsPatients");
      const ageRaw = patAge.value.trim();

      if (editPatientId.value) {
        const targetId = Number(editPatientId.value);
        for (let i = 0; i < patients.length; i++) {
          if (Number(patients[i].patient_id) === targetId) {
            patients[i].full_name = patName.value.trim();
            patients[i].age = ageRaw ? Number(ageRaw) : null;
            patients[i].phone = patPhone.value.trim();
            patients[i].birth_date = patBirth.value;
            patients[i].email = patEmail.value.trim();
            patients[i].address = patAddress.value.trim();
            patients[i].insurance_id = Number(patInsuranceId.value || 1);
            patients[i].policy_no = patPolicyNo.value.trim();
            patients[i].notes = patNotes.value.trim();
            if (isAdmin) {
              patients[i].photo_data = modalPhotoData;
            }
            break;
          }
        }
      } else {
        patients.push({
          patient_id: getNextId(patients, "patient_id"),
          full_name: patName.value.trim(),
          age: ageRaw ? Number(ageRaw) : null,
          phone: patPhone.value.trim(),
          birth_date: patBirth.value,
          email: patEmail.value.trim(),
          address: patAddress.value.trim(),
          insurance_id: Number(patInsuranceId.value || 1),
          policy_no: patPolicyNo.value.trim(),
          notes: patNotes.value.trim(),
          photo_data: isAdmin ? modalPhotoData : ""
        });
      }

      if (!saveTable("cpamsPatients", patients)) {
        return;
      }

      patientModal.close();
      renderPatients();
      if (editPatientId.value) {
        showToast("Patient record updated!");
      } else {
        showToast("New patient registered!");
      }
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

        deleteById("cpamsPatients", "patient_id", patId);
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
