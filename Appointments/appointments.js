const currentUser = renderAppShell("appointments");

if (currentUser) {
  const isUser = currentUser.role === "User";
  const isAdmin = currentUser.role === "Admin";

  const pageTitle = document.getElementById("pageTitle");
  const pageSubtitle = document.getElementById("pageSubtitle");
  const roleActionSlot = document.getElementById("roleActionSlot");
  const apptSearch = document.getElementById("apptSearch");
  const statusFilter = document.getElementById("statusFilter");
  const apptTableHead = document.getElementById("apptTableHead");
  const apptTableBody = document.getElementById("apptTableBody");

  const apptModal = setupModal("apptModal", "closeApptModal", "cancelApptBtn");
  const apptModalTitle = document.getElementById("apptModalTitle");
  const apptForm = document.getElementById("apptForm");
  const editApptId = document.getElementById("editApptId");
  const apptPatientId = document.getElementById("apptPatientId");
  const apptDoctorId = document.getElementById("apptDoctorId");
  const apptServiceId = document.getElementById("apptServiceId");
  const apptDate = document.getElementById("apptDate");
  const apptTime = document.getElementById("apptTime");
  const apptStatus = document.getElementById("apptStatus");
  const apptNotes = document.getElementById("apptNotes");

  // ---------- 1. Role-Specific Header Setup ----------
  if (isUser) {
    pageTitle.textContent = "My Appointments";
    pageSubtitle.textContent = "Track your upcoming and past dental appointments";
    apptSearch.placeholder = "Search doctor or dental service...";
    roleActionSlot.innerHTML =
      '<a href="../Doctors/doctors.html" class="btn-primary btn-link">+ Book Appointment</a>';
    apptTableHead.innerHTML =
      "<th>ID</th><th>Doctor</th><th>Service</th><th>Fee</th><th>Date &amp; Time</th><th>Status</th><th>Actions</th>";
  } else {
    pageTitle.textContent = "Appointments";
    if (isAdmin) {
      pageSubtitle.textContent = "Full scheduling and management of clinic appointments";
    } else {
      pageSubtitle.textContent = "Schedule patient appointments and update visit statuses";
    }
    roleActionSlot.innerHTML =
      '<button type="button" id="newApptBtn" class="btn-primary">+ New Appointment</button>';
  }

  // ---------- 2. Helper Functions for Dropdowns ----------
  function fillServicesForDoctor(doctorId, selectedServiceId) {
    const services = getTable("clinicServices");
    let optionsHtml = "";

    for (let i = 0; i < services.length; i++) {
      if (services[i].doctor_id === Number(doctorId)) {
        optionsHtml +=
          '<option value="' + services[i].service_id + '">' +
            services[i].service_name + " (" + formatPeso(services[i].standard_fee) + ")" +
          "</option>";
      }
    }

    apptServiceId.innerHTML = optionsHtml;
    if (selectedServiceId) {
      apptServiceId.value = selectedServiceId;
    }
  }

  function buildStatusSelect(appt) {
    const statuses = ["Scheduled", "Completed", "Cancelled"];
    let html = '<select class="inline-status" data-status-appt="' + appt.appointment_id + '">';

    for (let i = 0; i < statuses.length; i++) {
      let selected = "";
      if (appt.status === statuses[i]) {
        selected = " selected";
      }
      html += '<option value="' + statuses[i] + '"' + selected + ">" + statuses[i] + "</option>";
    }

    html += "</select>";
    return html;
  }

  // ---------- 3. Render Appointments Table ----------
  function renderAppointments() {
    const appointments = getTable("clinicAppointments");
    const patients = getTable("clinicPatients");
    const doctors = getTable("clinicDoctors");
    const services = getTable("clinicServices");

    const query = apptSearch.value.trim().toLowerCase();
    const filterStatus = statusFilter.value;

    let html = "";
    let visibleCount = 0;

    for (let i = appointments.length - 1; i >= 0; i--) {
      const appt = appointments[i];

      if (isUser && appt.patient_id !== currentUser.patient_id) {
        continue;
      }
      if (filterStatus !== "All" && appt.status !== filterStatus) {
        continue;
      }

      const patient = findById(patients, "patient_id", appt.patient_id);
      const doctor = findById(doctors, "doctor_id", appt.doctor_id);
      const service = findById(services, "service_id", appt.service_id);

      let patientName = "Unknown";
      if (patient) patientName = patient.full_name;

      let doctorName = "Unassigned";
      if (doctor) doctorName = doctor.full_name;

      let serviceName = "Service";
      let serviceFee = 0;
      if (service) {
        serviceName = service.service_name;
        serviceFee = service.standard_fee;
      }

      const searchText = (patientName + " " + doctorName + " " + serviceName + " " + appt.appointment_date).toLowerCase();
      if (query && searchText.indexOf(query) === -1) {
        continue;
      }

      visibleCount++;
      const statusClass = "status-" + appt.status.toLowerCase();

      let noteHtml = "";
      if (appt.notes) {
        noteHtml = '<span class="sub-note">' + appt.notes + "</span>";
      }

      if (isUser) {
        let cancelHtml = '<span class="muted-text">—</span>';
        if (appt.status === "Scheduled") {
          cancelHtml = '<button type="button" class="btn-sm btn-danger" data-user-cancel="' + appt.appointment_id + '">Cancel</button>';
        }

        html +=
          "<tr>" +
            "<td>#" + appt.appointment_id + "</td>" +
            "<td><strong>" + doctorName + "</strong></td>" +
            "<td>" + serviceName + noteHtml + "</td>" +
            "<td>" + formatPeso(serviceFee) + "</td>" +
            "<td>" + appt.appointment_date + " · " + formatTime12Hour(appt.appointment_time) + "</td>" +
            '<td><span class="status-badge ' + statusClass + '">' + appt.status + "</span></td>" +
            "<td>" + cancelHtml + "</td>" +
          "</tr>";
      } else {
        let deleteBtn = "";
        if (isAdmin) {
          deleteBtn = '<button type="button" class="btn-sm btn-danger" data-delete-appt="' + appt.appointment_id + '">Delete</button>';
        }

        html +=
          "<tr>" +
            "<td>#" + appt.appointment_id + "</td>" +
            "<td><strong>" + patientName + "</strong></td>" +
            "<td>" + doctorName + "</td>" +
            "<td>" + serviceName + noteHtml + "</td>" +
            "<td>" + appt.appointment_date + " · " + formatTime12Hour(appt.appointment_time) + "</td>" +
            "<td>" + buildStatusSelect(appt) + "</td>" +
            '<td class="actions-cell">' +
              '<button type="button" class="btn-sm" data-edit-appt="' + appt.appointment_id + '">Edit</button>' +
              deleteBtn +
            "</td>" +
          "</tr>";
      }
    }

    if (visibleCount === 0) {
      apptTableBody.innerHTML =
        '<tr><td colspan="7" class="empty-state">No appointments match your current filter.</td></tr>';
      return;
    }

    apptTableBody.innerHTML = html;
  }

  // ---------- 4. Add & Edit Appointment Modal ----------
  function openApptModal(appointmentId) {
    const patients = getTable("clinicPatients");
    const doctors = getTable("clinicDoctors");
    const appointments = getTable("clinicAppointments");

    fillSelectOptions(apptPatientId, patients, "patient_id", "full_name");
    fillSelectOptions(apptDoctorId, doctors, "doctor_id", "full_name");

    if (appointmentId) {
      const appt = findById(appointments, "appointment_id", appointmentId);
      if (!appt) return;
      apptModalTitle.textContent = "Edit Appointment #" + appt.appointment_id;
      editApptId.value = appt.appointment_id;
      apptPatientId.value = appt.patient_id;
      apptDoctorId.value = appt.doctor_id;
      fillServicesForDoctor(appt.doctor_id, appt.service_id);
      apptDate.value = appt.appointment_date;
      apptTime.value = appt.appointment_time;
      apptStatus.value = appt.status;
      apptNotes.value = appt.notes || "";
    } else {
      apptModalTitle.textContent = "Schedule New Appointment";
      editApptId.value = "";
      if (doctors.length > 0) {
        apptDoctorId.value = doctors[0].doctor_id;
        fillServicesForDoctor(doctors[0].doctor_id, null);
      }
      apptDate.value = getTomorrowDate();
      apptTime.value = "09:00";
      apptStatus.value = "Scheduled";
      apptNotes.value = "";
    }

    apptModal.open();
  }

  const newApptBtn = document.getElementById("newApptBtn");
  if (newApptBtn) {
    newApptBtn.addEventListener("click", function () {
      openApptModal(null);
    });
  }

  apptDoctorId.addEventListener("change", function () {
    fillServicesForDoctor(apptDoctorId.value, null);
  });

  apptForm.addEventListener("submit", function (event) {
    event.preventDefault();
    if (isUser) return;

    const appointments = getTable("clinicAppointments");
    const billing = getTable("clinicBilling");
    const selectedServiceId = Number(apptServiceId.value);
    const selectedPatientId = Number(apptPatientId.value);
    const svc = findById(getTable("clinicServices"), "service_id", selectedServiceId);

    let serviceFee = 0;
    if (svc) {
      serviceFee = svc.standard_fee;
    }

    if (editApptId.value) {
      const targetId = Number(editApptId.value);
      for (let i = 0; i < appointments.length; i++) {
        if (appointments[i].appointment_id === targetId) {
          appointments[i].patient_id = selectedPatientId;
          appointments[i].doctor_id = Number(apptDoctorId.value);
          appointments[i].service_id = selectedServiceId;
          appointments[i].appointment_date = apptDate.value;
          appointments[i].appointment_time = apptTime.value;
          appointments[i].status = apptStatus.value;
          appointments[i].notes = apptNotes.value.trim();
          break;
        }
      }

      // Sync linked billing record if still unpaid
      for (let i = 0; i < billing.length; i++) {
        if (billing[i].appointment_id === targetId) {
          billing[i].patient_id = selectedPatientId;
          billing[i].service_id = selectedServiceId;
          if (billing[i].payment_status === "Unpaid") {
            billing[i].total_amount = serviceFee;
          }
          break;
        }
      }

      showToast("Appointment updated!");
    } else {
      const newApptId = getNextId(appointments, "appointment_id");
      appointments.push({
        appointment_id: newApptId,
        patient_id: selectedPatientId,
        doctor_id: Number(apptDoctorId.value),
        service_id: selectedServiceId,
        appointment_date: apptDate.value,
        appointment_time: apptTime.value,
        status: apptStatus.value,
        notes: apptNotes.value.trim()
      });

      billing.push({
        billing_id: getNextId(billing, "billing_id"),
        appointment_id: newApptId,
        patient_id: selectedPatientId,
        service_id: selectedServiceId,
        total_amount: serviceFee,
        amount_paid: 0,
        payment_status: "Unpaid",
        payment_date: ""
      });

      showToast("Appointment scheduled and billing created!");
    }

    saveTable("clinicAppointments", appointments);
    saveTable("clinicBilling", billing);
    apptModal.close();
    renderAppointments();
  });

  // ---------- 5. Table Status & Action Listeners ----------
  apptTableBody.addEventListener("change", function (event) {
    const statusSelect = event.target.closest("[data-status-appt]");
    if (!statusSelect || isUser) return;

    const apptId = Number(statusSelect.getAttribute("data-status-appt"));
    const appointments = getTable("clinicAppointments");
    for (let i = 0; i < appointments.length; i++) {
      if (appointments[i].appointment_id === apptId) {
        appointments[i].status = statusSelect.value;
        break;
      }
    }

    saveTable("clinicAppointments", appointments);
    showToast("Appointment #" + apptId + " marked as " + statusSelect.value + ".");
  });

  apptTableBody.addEventListener("click", function (event) {
    const editBtn = event.target.closest("[data-edit-appt]");
    if (editBtn && !isUser) {
      openApptModal(Number(editBtn.getAttribute("data-edit-appt")));
      return;
    }

    const deleteBtn = event.target.closest("[data-delete-appt]");
    if (deleteBtn && isAdmin) {
      const apptId = Number(deleteBtn.getAttribute("data-delete-appt"));
      if (!confirm("Delete appointment #" + apptId + " and its linked billing record?")) return;

      deleteById("clinicAppointments", "appointment_id", apptId);
      deleteById("clinicBilling", "appointment_id", apptId);
      renderAppointments();
      showToast("Appointment deleted.");
      return;
    }

    const cancelBtn = event.target.closest("[data-user-cancel]");
    if (cancelBtn && isUser) {
      const apptId = Number(cancelBtn.getAttribute("data-user-cancel"));
      const appointments = getTable("clinicAppointments");
      for (let i = 0; i < appointments.length; i++) {
        if (
          appointments[i].appointment_id === apptId &&
          appointments[i].patient_id === currentUser.patient_id
        ) {
          appointments[i].status = "Cancelled";
          break;
        }
      }
      saveTable("clinicAppointments", appointments);
      renderAppointments();
      showToast("Your appointment has been cancelled.");
    }
  });

  apptSearch.addEventListener("input", renderAppointments);
  statusFilter.addEventListener("change", renderAppointments);
  renderAppointments();
}
