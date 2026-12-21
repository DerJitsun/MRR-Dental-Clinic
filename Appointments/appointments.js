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
  const apptClinicHours = document.getElementById("apptClinicHours");
  const apptScheduleAlert = document.getElementById("apptScheduleAlert");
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

  // ---------- 2. Helper Functions for Dropdowns & Conflict Checks ----------
  function showApptAlert(msg) {
    apptScheduleAlert.textContent = msg;
    apptScheduleAlert.classList.remove("hidden");
  }

  function hideApptAlert() {
    apptScheduleAlert.textContent = "";
    apptScheduleAlert.classList.add("hidden");
  }

  function fillServicesForDoctor(doctorId, selectedServiceId) {
    const services = getTable("cpamsServices");
    let optionsHtml = "";

    for (let i = 0; i < services.length; i++) {
      if (Number(services[i].doctor_id) === Number(doctorId)) {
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

  // Populate dynamic time slots and mark booked slots (excluding current edit ID)
  function refreshApptSlots(preferredTime) {
    const editId = editApptId.value ? Number(editApptId.value) : null;
    const selectedDate = apptDate.value;
    const doctorId = Number(apptDoctorId.value);
    const patientId = Number(apptPatientId.value);
    const isCancelled = apptStatus.value === "Cancelled";
    const normPreferred = normalizeTime24(preferredTime);

    const slots = generateClinicTimeSlots();

    // Always let staff preserve or select an existing slot when marking Cancelled
    if (isCancelled) {
      hideApptAlert();
      apptTime.disabled = false;
      const list = slots.slice();
      if (normPreferred && list.indexOf(normPreferred) === -1) {
        list.unshift(normPreferred);
      }
      let cancelHtml = "";
      for (let i = 0; i < list.length; i++) {
        cancelHtml += '<option value="' + list[i] + '">' + formatTime12Hour(list[i]) + "</option>";
      }
      apptTime.innerHTML = cancelHtml || '<option value="09:00">9:00 AM</option>';
      if (normPreferred) {
        apptTime.value = normPreferred;
      }
      return;
    }

    const avail = checkClinicDateAvailability(selectedDate);
    if (!avail.available) {
      showApptAlert(avail.reason);
      apptTime.innerHTML = '<option value="">Clinic Closed</option>';
      apptTime.disabled = true;
      return;
    }

    if (slots.length === 0) {
      showApptAlert("No clinic time slots configured. Check Settings.");
      apptTime.innerHTML = '<option value="">No Slots Available</option>';
      apptTime.disabled = true;
      return;
    }

    // Preserve legacy off-interval time when editing an older appointment
    const renderSlots = slots.slice();
    if (editId !== null && normPreferred && renderSlots.indexOf(normPreferred) === -1) {
      renderSlots.push(normPreferred);
      renderSlots.sort();
    }

    apptTime.disabled = false;
    let html = "";
    let firstOpen = "";
    let preferredOpen = false;
    let openCount = 0;

    for (let i = 0; i < renderSlots.length; i++) {
      const slot = renderSlots[i];
      const conflict = findAppointmentConflict(selectedDate, slot, doctorId, patientId, editId);
      if (conflict.conflict) {
        html +=
          '<option value="' + slot + '" disabled>' +
            formatTime12Hour(slot) + " (Booked)" +
          "</option>";
      } else {
        openCount++;
        if (!firstOpen) firstOpen = slot;
        if (normPreferred && normPreferred === slot) {
          preferredOpen = true;
        }
        html += '<option value="' + slot + '">' + formatTime12Hour(slot) + "</option>";
      }
    }

    apptTime.innerHTML = html;

    if (openCount === 0) {
      showApptAlert("All time slots on " + selectedDate + " are already booked.");
      apptTime.disabled = true;
      return;
    }

    hideApptAlert();
    if (preferredOpen) {
      apptTime.value = normPreferred;
    } else {
      apptTime.value = firstOpen;
    }
  }

  function buildStatusSelect(appt) {
    const statuses = ["Scheduled", "Completed", "Cancelled"];
    let html =
      '<select id="statusSelect_' + appt.appointment_id +
      '" name="appointment_status_' + appt.appointment_id +
      '" aria-label="Status for appointment #' + appt.appointment_id +
      '" class="inline-status" data-status-appt="' + appt.appointment_id + '">';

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
    const appointments = getTable("cpamsAppointments");
    const patients = getTable("cpamsPatients");
    const doctors = getTable("cpamsDoctors");
    const services = getTable("cpamsServices");

    const query = apptSearch.value.trim().toLowerCase();
    const filterStatus = statusFilter.value;

    let html = "";
    let visibleCount = 0;

    for (let i = appointments.length - 1; i >= 0; i--) {
      const appt = appointments[i];

      if (isUser && Number(appt.patient_id) !== Number(currentUser.patient_id)) {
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
      if (appt.promo_code) {
        noteHtml += '<span class="sub-note">Promo: ' + appt.promo_code + " (-" + formatPeso(appt.promo_discount || 0) + ")</span>";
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
    const patients = getTable("cpamsPatients");
    const doctors = getTable("cpamsDoctors");
    const appointments = getTable("cpamsAppointments");

    fillSelectOptions(apptPatientId, patients, "patient_id", "full_name");
    fillSelectOptions(apptDoctorId, doctors, "doctor_id", "full_name");
    apptClinicHours.innerHTML = "<strong>Clinic Hours:</strong> " + formatClinicHoursText();

    let desiredTime = "09:00";

    if (appointmentId) {
      const appt = findById(appointments, "appointment_id", appointmentId);
      if (!appt) return;
      apptModalTitle.textContent = "Edit Appointment #" + appt.appointment_id;
      editApptId.value = appt.appointment_id;
      apptPatientId.value = appt.patient_id;
      apptDoctorId.value = appt.doctor_id;
      fillServicesForDoctor(appt.doctor_id, appt.service_id);
      apptDate.value = appt.appointment_date;
      apptStatus.value = appt.status;
      apptNotes.value = appt.notes || "";
      desiredTime = normalizeTime24(appt.appointment_time);
    } else {
      apptModalTitle.textContent = "Schedule New Appointment";
      editApptId.value = "";
      if (doctors.length > 0) {
        apptDoctorId.value = doctors[0].doctor_id;
        fillServicesForDoctor(doctors[0].doctor_id, null);
      }
      apptDate.value = getNextOpenClinicDate();
      apptStatus.value = "Scheduled";
      apptNotes.value = "";
    }

    refreshApptSlots(desiredTime);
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
    refreshApptSlots(apptTime.value);
  });

  apptDate.addEventListener("change", function () {
    refreshApptSlots(apptTime.value);
  });

  apptPatientId.addEventListener("change", function () {
    refreshApptSlots(apptTime.value);
  });

  apptStatus.addEventListener("change", function () {
    refreshApptSlots(apptTime.value);
  });

  apptForm.addEventListener("submit", function (event) {
    event.preventDefault();
    if (isUser) return;

    const editId = editApptId.value ? Number(editApptId.value) : null;
    const selectedServiceId = Number(apptServiceId.value);
    const selectedPatientId = Number(apptPatientId.value);
    const selectedDoctorId = Number(apptDoctorId.value);
    const selectedDate = apptDate.value;
    const selectedTime = normalizeTime24(apptTime.value);
    const selectedStatus = apptStatus.value;

    // Validate open day, holiday & double-booking unless marking Cancelled
    if (selectedStatus !== "Cancelled") {
      const avail = checkClinicDateAvailability(selectedDate);
      if (!avail.available) {
        showApptAlert(avail.reason);
        return;
      }

      if (!selectedTime || apptTime.disabled) {
        showApptAlert("Please select an available time slot.");
        return;
      }

      const conflict = findAppointmentConflict(selectedDate, selectedTime, selectedDoctorId, selectedPatientId, editId);
      if (conflict.conflict) {
        refreshApptSlots(null);
        showApptAlert(conflict.reason);
        return;
      }
    }

    const appointments = getTable("cpamsAppointments");
    const billing = getTable("cpamsBilling");
    const svc = findById(getTable("cpamsServices"), "service_id", selectedServiceId);
    const serviceFee = svc ? Number(svc.standard_fee || 0) : 0;

    if (editId !== null) {
      for (let i = 0; i < appointments.length; i++) {
        if (Number(appointments[i].appointment_id) === editId) {
          appointments[i].patient_id = selectedPatientId;
          appointments[i].doctor_id = selectedDoctorId;
          appointments[i].service_id = selectedServiceId;
          appointments[i].appointment_date = selectedDate;
          appointments[i].appointment_time = selectedTime || appointments[i].appointment_time;
          appointments[i].status = selectedStatus;
          appointments[i].notes = apptNotes.value.trim();
          break;
        }
      }

      // Sync linked billing record if still unpaid
      for (let i = 0; i < billing.length; i++) {
        if (Number(billing[i].appointment_id) === editId) {
          billing[i].patient_id = selectedPatientId;
          billing[i].service_id = selectedServiceId;
          if (billing[i].payment_status === "Unpaid" && Number(billing[i].amount_paid || 0) === 0) {
            const disc = findById(getTable("cpamsDiscounts"), "discount_id", billing[i].discount_id || 1);
            const discPct = disc ? Number(disc.discount_percent || 0) : 0;
            let promoAmt = Number(billing[i].promo_discount || 0);
            if (billing[i].promo_code) {
              const pCheck = validatePromoCode(billing[i].promo_code, selectedServiceId, serviceFee, selectedDate);
              promoAmt = pCheck.valid ? pCheck.discountAmount : 0;
              if (!pCheck.valid) {
                billing[i].promo_code = "";
              }
            }
            const calc = calculateBillingBreakdown(
              serviceFee,
              discPct,
              promoAmt,
              billing[i].insurance_coverage || 0,
              billing[i].amount_paid || 0
            );
            billing[i].base_amount = calc.base_amount;
            billing[i].discount_amount = calc.discount_amount;
            billing[i].promo_discount = calc.promo_discount;
            billing[i].final_amount = calc.final_amount;
            billing[i].total_amount = calc.final_amount;
            billing[i].balance = calc.balance;
            billing[i].payment_status = calc.payment_status;
          }
          break;
        }
      }
    } else {
      const newApptId = getNextId(appointments, "appointment_id");
      const patient = findById(getTable("cpamsPatients"), "patient_id", selectedPatientId);
      const calc = calculateBillingBreakdown(serviceFee, 0, 0, 0, 0);

      appointments.push({
        appointment_id: newApptId,
        patient_id: selectedPatientId,
        doctor_id: selectedDoctorId,
        service_id: selectedServiceId,
        appointment_date: selectedDate,
        appointment_time: selectedTime,
        status: selectedStatus,
        notes: apptNotes.value.trim(),
        promo_code: "",
        promo_discount: 0,
        preferred_payment_method: "Cash"
      });

      billing.push({
        billing_id: getNextId(billing, "billing_id"),
        appointment_id: newApptId,
        patient_id: selectedPatientId,
        service_id: selectedServiceId,
        base_amount: calc.base_amount,
        discount_id: 1,
        discount_name: "None",
        discount_id_number: "",
        discount_amount: 0,
        promo_code: "",
        promo_discount: 0,
        insurance_id: patient && patient.insurance_id ? Number(patient.insurance_id) : 1,
        policy_no: patient && patient.policy_no ? patient.policy_no : "",
        insurance_coverage: 0,
        final_amount: calc.final_amount,
        total_amount: calc.final_amount,
        amount_paid: 0,
        balance: calc.balance,
        payment_method: "Cash",
        payment_reference: "",
        payment_status: calc.payment_status,
        payment_date: ""
      });
    }

    if (!saveTable("cpamsAppointments", appointments)) {
      return;
    }
    if (!saveTable("cpamsBilling", billing)) {
      return;
    }

    apptModal.close();
    renderAppointments();
    if (editId !== null) {
      showToast("Appointment updated!");
    } else {
      showToast("Appointment scheduled and billing created!");
    }
  });

  // ---------- 5. Table Status & Action Listeners ----------
  apptTableBody.addEventListener("change", function (event) {
    const statusSelect = event.target.closest("[data-status-appt]");
    if (!statusSelect || isUser) return;

    const apptId = Number(statusSelect.getAttribute("data-status-appt"));
    const newStatus = statusSelect.value;
    const appointments = getTable("cpamsAppointments");
    let target = null;

    for (let i = 0; i < appointments.length; i++) {
      if (Number(appointments[i].appointment_id) === apptId) {
        target = appointments[i];
        break;
      }
    }
    if (!target) return;

    // Prevent re-activating a cancelled appointment if its slot is now taken
    if (target.status === "Cancelled" && newStatus !== "Cancelled") {
      const conflict = findAppointmentConflict(
        target.appointment_date,
        target.appointment_time,
        target.doctor_id,
        target.patient_id,
        apptId
      );
      if (conflict.conflict) {
        statusSelect.value = target.status;
        showToast("Cannot reactivate: " + conflict.reason);
        return;
      }
    }

    target.status = newStatus;
    if (!saveTable("cpamsAppointments", appointments)) {
      return;
    }
    showToast("Appointment #" + apptId + " marked as " + newStatus + ".");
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

      deleteById("cpamsAppointments", "appointment_id", apptId);
      deleteById("cpamsBilling", "appointment_id", apptId);
      renderAppointments();
      showToast("Appointment deleted.");
      return;
    }

    const cancelBtn = event.target.closest("[data-user-cancel]");
    if (cancelBtn && isUser) {
      const apptId = Number(cancelBtn.getAttribute("data-user-cancel"));
      const appointments = getTable("cpamsAppointments");
      for (let i = 0; i < appointments.length; i++) {
        if (
          Number(appointments[i].appointment_id) === apptId &&
          Number(appointments[i].patient_id) === Number(currentUser.patient_id)
        ) {
          appointments[i].status = "Cancelled";
          break;
        }
      }
      if (!saveTable("cpamsAppointments", appointments)) {
        return;
      }
      renderAppointments();
      showToast("Your appointment has been cancelled.");
    }
  });

  apptSearch.addEventListener("input", renderAppointments);
  statusFilter.addEventListener("change", renderAppointments);
  renderAppointments();
}
