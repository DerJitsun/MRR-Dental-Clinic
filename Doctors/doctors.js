const currentUser = renderAppShell("doctors");

if (currentUser) {
  const pageTitle = document.getElementById("pageTitle");
  const pageSubtitle = document.getElementById("pageSubtitle");
  const adminControls = document.getElementById("adminControls");
  const doctorSearch = document.getElementById("doctorSearch");
  const searchSummary = document.getElementById("searchSummary");
  const doctorGrid = document.getElementById("doctorGrid");

  // Booking Modal Elements
  const bookModal = setupModal("bookModal", "closeBookModal", "cancelBookBtn");
  const bookForm = document.getElementById("bookForm");
  const bookDoctorId = document.getElementById("bookDoctorId");
  const modalDoctorAvatar = document.getElementById("modalDoctorAvatar");
  const modalDoctorName = document.getElementById("modalDoctorName");
  const modalDoctorSpecialty = document.getElementById("modalDoctorSpecialty");
  const modalClinicHours = document.getElementById("modalClinicHours");
  const patientSelectGroup = document.getElementById("patientSelectGroup");
  const bookPatientId = document.getElementById("bookPatientId");
  const bookServiceId = document.getElementById("bookServiceId");
  const serviceFeePreview = document.getElementById("serviceFeePreview");
  const bookDate = document.getElementById("bookDate");
  const bookTime = document.getElementById("bookTime");
  const bookScheduleAlert = document.getElementById("bookScheduleAlert");
  const bookPromoCode = document.getElementById("bookPromoCode");
  const applyBookPromoBtn = document.getElementById("applyBookPromoBtn");
  const clearBookPromoBtn = document.getElementById("clearBookPromoBtn");
  const bookPromoFeedback = document.getElementById("bookPromoFeedback");
  const bookPaymentMethod = document.getElementById("bookPaymentMethod");
  const bookNotes = document.getElementById("bookNotes");

  // Admin Doctor Modal Elements
  const doctorModal = setupModal("doctorModal", "closeDoctorModal", "cancelDoctorBtn");
  const doctorForm = document.getElementById("doctorForm");
  const doctorModalTitle = document.getElementById("doctorModalTitle");
  const editDoctorId = document.getElementById("editDoctorId");
  const docPhotoPreview = document.getElementById("docPhotoPreview");
  const docPhotoInput = document.getElementById("docPhotoInput");
  const removeDocPhotoBtn = document.getElementById("removeDocPhotoBtn");
  const docPhotoError = document.getElementById("docPhotoError");
  const docFullName = document.getElementById("docFullName");
  const docSpecialty = document.getElementById("docSpecialty");
  const docSchedule = document.getElementById("docSchedule");

  let appliedPromo = null;
  let currentDocPhotoData = "";

  // Populate preferred payment method dropdown once
  fillPaymentMethodOptions(bookPaymentMethod, false);

  // ---------- 1. Role-Specific Header Setup ----------
  if (currentUser.role === "User") {
    pageTitle.textContent = "Find a Dentist";
    pageSubtitle.textContent = "Search any dental service (e.g., braces, cleaning, root canal, wisdom tooth) to find your specialist";
  } else if (currentUser.role === "Admin") {
    pageTitle.textContent = "Dentists";
    pageSubtitle.textContent = "Manage clinic specialists, portrait photos, and assigned dental services";
    adminControls.innerHTML = '<button type="button" id="addDoctorBtn" class="btn-primary">+ Add Doctor</button>';
  } else {
    pageTitle.textContent = "Dentists";
    pageSubtitle.textContent = "Clinic specialist directory and assigned services";
    adminControls.innerHTML = '<span class="readonly-note">Read-Only Directory</span>';
  }

  // ---------- 2. Doctor Card Rendering & Real-Time Service Search ----------
  function buildDoctorAvatarSvg(initials) {
    return (
      '<svg viewBox="0 0 92 92" width="92" height="92" aria-hidden="true">' +
        '<circle cx="46" cy="46" r="46" fill="#eff6ff"/>' +
        '<circle cx="46" cy="34" r="14" fill="#bfdbfe"/>' +
        '<path d="M22 76c3-14 13-22 24-22s21 8 24 22" fill="#bfdbfe"/>' +
        '<text x="46" y="54" text-anchor="middle" font-size="22" font-weight="700" fill="#1e3a8a" font-family="Segoe UI, Arial, sans-serif">' +
          initials +
        "</text>" +
      "</svg>"
    );
  }

  function getDoctorAvatarHtml(doc, useSvgFallback) {
    const initials = doc.initials || getInitials(doc.full_name);
    if (doc.photo_data) {
      return '<img src="' + doc.photo_data + '" alt="' + doc.full_name + '" class="avatar-img">';
    }
    if (useSvgFallback) {
      return buildDoctorAvatarSvg(initials);
    }
    return initials;
  }

  function getServicesForDoctor(doctorId, allServices) {
    const list = [];
    for (let i = 0; i < allServices.length; i++) {
      if (Number(allServices[i].doctor_id) === Number(doctorId)) {
        list.push(allServices[i]);
      }
    }
    return list;
  }

  function renderDoctors() {
    const doctors = getTable("cpamsDoctors");
    const services = getTable("cpamsServices");
    const query = doctorSearch.value.trim().toLowerCase();

    let html = "";
    let visibleCount = 0;

    for (let i = 0; i < doctors.length; i++) {
      const doc = doctors[i];
      const docServices = getServicesForDoctor(doc.doctor_id, services);
      const matchedServices = [];

      const doctorMatches =
        doc.full_name.toLowerCase().indexOf(query) !== -1 ||
        doc.specialty.toLowerCase().indexOf(query) !== -1;

      if (query) {
        for (let j = 0; j < docServices.length; j++) {
          const svc = docServices[j];
          const text = (svc.service_name + " " + svc.description).toLowerCase();
          if (text.indexOf(query) !== -1) {
            matchedServices.push(svc);
          }
        }
      }

      if (query && !doctorMatches && matchedServices.length === 0) {
        continue;
      }

      visibleCount++;

      // Show highlighted matching services when searching, or compact tags by default
      let servicesHtml = "";
      if (query && matchedServices.length > 0) {
        for (let m = 0; m < matchedServices.length; m++) {
          const item = matchedServices[m];
          servicesHtml +=
            '<div class="matched-service-box">' +
              '<div class="matched-service-top">' +
                "<span>" + item.service_name + "</span>" +
                '<span class="matched-fee">' + formatPeso(item.standard_fee) + "</span>" +
              "</div>" +
              '<div class="matched-desc">' + item.description + "</div>" +
            "</div>";
        }
      } else {
        servicesHtml += '<div class="service-chips">';
        const previewLimit = Math.min(docServices.length, 3);
        for (let s = 0; s < previewLimit; s++) {
          servicesHtml += '<span class="service-chip">' + docServices[s].service_name + "</span>";
        }
        if (docServices.length > 3) {
          servicesHtml += '<span class="service-chip more-chip">+' + (docServices.length - 3) + " more</span>";
        }
        servicesHtml += "</div>";
      }

      let adminEditBtn = "";
      if (currentUser.role === "Admin") {
        adminEditBtn = '<button type="button" class="card-menu-btn" data-edit-doc="' + doc.doctor_id + '">Edit</button>';
      }

      html +=
        '<article class="doctor-card">' +
          adminEditBtn +
          '<div class="doctor-avatar">' + getDoctorAvatarHtml(doc, true) + "</div>" +
          '<h3 class="doctor-name">' + doc.full_name + "</h3>" +
          '<p class="doctor-specialty">' + doc.specialty + "</p>" +
          '<div class="services-preview">' + servicesHtml + "</div>" +
          '<button type="button" class="btn-primary book-btn" data-book-doc="' + doc.doctor_id + '">Book Appointment</button>' +
        "</article>";
    }

    if (query) {
      let word = "specialists";
      if (visibleCount === 1) word = "specialist";
      searchSummary.innerHTML =
        "Showing <strong>" + visibleCount + "</strong> " + word + ' matching "<strong>' + doctorSearch.value.trim() + '</strong>"';
    } else {
      searchSummary.innerHTML =
        "Showing all <strong>" + doctors.length + "</strong> specialists covering <strong>" + services.length + "</strong> dental services";
    }

    if (visibleCount === 0) {
      doctorGrid.innerHTML =
        '<div class="panel empty-state full-width-empty">No matching dental service or doctor found. Try searching "braces", "cleaning", "root canal", or "wisdom tooth".</div>';
      return;
    }

    doctorGrid.innerHTML = html;
  }

  // ---------- 3. Booking Modal Helpers (Hours, Holidays, Slots & Promos) ----------
  function showBookAlert(msg) {
    bookScheduleAlert.textContent = msg;
    bookScheduleAlert.classList.remove("hidden");
  }

  function hideBookAlert() {
    bookScheduleAlert.textContent = "";
    bookScheduleAlert.classList.add("hidden");
  }

  function getSelectedPatientId() {
    if (currentUser.role === "User") {
      return Number(currentUser.patient_id);
    }
    return Number(bookPatientId.value);
  }

  function updateFeePreview() {
    const svc = findById(getTable("cpamsServices"), "service_id", bookServiceId.value);
    if (!svc) {
      serviceFeePreview.textContent = "";
      return;
    }

    if (appliedPromo) {
      const estFinal = Math.max(svc.standard_fee - appliedPromo.discountAmount, 0);
      serviceFeePreview.textContent =
        svc.description +
        " · Fee: " + formatPeso(svc.standard_fee) +
        " · Promo -" + formatPeso(appliedPromo.discountAmount) +
        " = Est. " + formatPeso(estFinal);
    } else {
      serviceFeePreview.textContent =
        svc.description + " · Standard Fee: " + formatPeso(svc.standard_fee);
    }
  }

  function clearPromoState() {
    appliedPromo = null;
    bookPromoCode.value = "";
    bookPromoFeedback.textContent = "";
    bookPromoFeedback.className = "promo-feedback";
    clearBookPromoBtn.classList.add("hidden");
    updateFeePreview();
  }

  function applyPromoFromInput() {
    const raw = bookPromoCode.value.trim();
    if (!raw) {
      appliedPromo = null;
      bookPromoFeedback.textContent = "Enter a promo code first.";
      bookPromoFeedback.className = "promo-feedback invalid";
      clearBookPromoBtn.classList.add("hidden");
      updateFeePreview();
      return;
    }

    const svc = findById(getTable("cpamsServices"), "service_id", bookServiceId.value);
    const fee = svc ? Number(svc.standard_fee) : 0;
    const result = validatePromoCode(raw, bookServiceId.value, fee, bookDate.value || getTodayDate());

    if (result.valid) {
      appliedPromo = {
        code: result.promo.promo_code,
        discountAmount: result.discountAmount
      };
      bookPromoCode.value = result.promo.promo_code;
      bookPromoFeedback.textContent = result.message;
      bookPromoFeedback.className = "promo-feedback valid";
      clearBookPromoBtn.classList.remove("hidden");
    } else {
      appliedPromo = null;
      bookPromoFeedback.textContent = result.message;
      bookPromoFeedback.className = "promo-feedback invalid";
      clearBookPromoBtn.classList.add("hidden");
    }

    updateFeePreview();
  }

  // Generate dynamic time slots and disable any already-booked slots
  function refreshBookingSlots(preferredTime) {
    const selectedDate = bookDate.value;
    const doctorId = Number(bookDoctorId.value);
    const patientId = getSelectedPatientId();
    const avail = checkClinicDateAvailability(selectedDate);

    if (!avail.available) {
      showBookAlert(avail.reason);
      bookTime.innerHTML = '<option value="">Clinic Closed</option>';
      bookTime.disabled = true;
      return;
    }

    const slots = generateClinicTimeSlots();
    if (slots.length === 0) {
      showBookAlert("No clinic time slots are configured. Please ask Admin to check Settings.");
      bookTime.innerHTML = '<option value="">No Slots Available</option>';
      bookTime.disabled = true;
      return;
    }

    bookTime.disabled = false;
    let html = "";
    let firstOpenSlot = "";
    let chosenSlotIsOpen = false;
    let openCount = 0;

    for (let i = 0; i < slots.length; i++) {
      const slot = slots[i];
      const check = findAppointmentConflict(selectedDate, slot, doctorId, patientId, null);

      if (check.conflict) {
        html +=
          '<option value="' + slot + '" disabled>' +
            formatTime12Hour(slot) + " (Booked)" +
          "</option>";
      } else {
        openCount++;
        if (!firstOpenSlot) firstOpenSlot = slot;
        if (preferredTime && normalizeTime24(preferredTime) === slot) {
          chosenSlotIsOpen = true;
        }
        html += '<option value="' + slot + '">' + formatTime12Hour(slot) + "</option>";
      }
    }

    bookTime.innerHTML = html;

    if (openCount === 0) {
      showBookAlert("All time slots on " + selectedDate + " are already booked. Please pick another date.");
      bookTime.disabled = true;
      return;
    }

    hideBookAlert();
    if (chosenSlotIsOpen) {
      bookTime.value = normalizeTime24(preferredTime);
    } else {
      bookTime.value = firstOpenSlot;
    }
  }

  function openBookingModal(doctorId) {
    const doc = findById(getTable("cpamsDoctors"), "doctor_id", doctorId);
    if (!doc) return;

    const docServices = getServicesForDoctor(doc.doctor_id, getTable("cpamsServices"));
    const query = doctorSearch.value.trim().toLowerCase();

    bookDoctorId.value = doc.doctor_id;
    modalDoctorAvatar.innerHTML = getDoctorAvatarHtml(doc, false);
    modalDoctorName.textContent = doc.full_name;
    modalDoctorSpecialty.textContent = doc.specialty;
    modalClinicHours.innerHTML = "<strong>Clinic Hours:</strong> " + formatClinicHoursText();

    // Limit service dropdown strictly to this doctor's assigned services
    let optionsHtml = "";
    let selectedServiceId = "";
    if (docServices.length > 0) {
      selectedServiceId = docServices[0].service_id;
    }

    for (let i = 0; i < docServices.length; i++) {
      const svc = docServices[i];
      const text = (svc.service_name + " " + svc.description).toLowerCase();
      if (query && text.indexOf(query) !== -1) {
        selectedServiceId = svc.service_id;
      }
      optionsHtml +=
        '<option value="' + svc.service_id + '">' +
          svc.service_name + " (" + formatPeso(svc.standard_fee) + ")" +
        "</option>";
    }

    bookServiceId.innerHTML = optionsHtml;
    bookServiceId.value = selectedServiceId;

    if (currentUser.role === "User") {
      patientSelectGroup.classList.add("hidden");
      bookPatientId.required = false;
    } else {
      patientSelectGroup.classList.remove("hidden");
      bookPatientId.required = true;
      fillSelectOptions(bookPatientId, getTable("cpamsPatients"), "patient_id", "full_name");
    }

    clearPromoState();
    bookPaymentMethod.value = "Cash";
    bookDate.value = getNextOpenClinicDate();
    bookNotes.value = "";
    refreshBookingSlots("09:00");
    updateFeePreview();
    bookModal.open();
  }

  bookServiceId.addEventListener("change", function () {
    if (bookPromoCode.value.trim()) {
      applyPromoFromInput();
    } else {
      updateFeePreview();
    }
  });

  bookDate.addEventListener("change", function () {
    refreshBookingSlots(bookTime.value);
    if (bookPromoCode.value.trim()) {
      applyPromoFromInput();
    }
  });

  bookPatientId.addEventListener("change", function () {
    refreshBookingSlots(bookTime.value);
  });

  applyBookPromoBtn.addEventListener("click", applyPromoFromInput);
  clearBookPromoBtn.addEventListener("click", clearPromoState);

  bookForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const selectedDoctorId = Number(bookDoctorId.value);
    const selectedPatientId = getSelectedPatientId();
    const selectedServiceId = Number(bookServiceId.value);
    const selectedDate = bookDate.value;
    const selectedTime = normalizeTime24(bookTime.value);

    // 1. Validate closed day / holiday
    const avail = checkClinicDateAvailability(selectedDate);
    if (!avail.available) {
      showBookAlert(avail.reason);
      return;
    }

    if (!selectedTime || bookTime.disabled) {
      showBookAlert("Please choose an available time slot.");
      return;
    }

    // 2. Re-check double booking right before saving
    const conflict = findAppointmentConflict(selectedDate, selectedTime, selectedDoctorId, selectedPatientId, null);
    if (conflict.conflict) {
      refreshBookingSlots(null);
      showBookAlert(conflict.reason);
      return;
    }

    const svc = findById(getTable("cpamsServices"), "service_id", selectedServiceId);
    const fee = svc ? Number(svc.standard_fee || 0) : 0;

    // 3. Validate promo code if user typed one
    let finalPromoCode = "";
    let finalPromoDiscount = 0;
    if (bookPromoCode.value.trim()) {
      const promoCheck = validatePromoCode(bookPromoCode.value.trim(), selectedServiceId, fee, selectedDate);
      if (!promoCheck.valid) {
        bookPromoFeedback.textContent = promoCheck.message;
        bookPromoFeedback.className = "promo-feedback invalid";
        showBookAlert("Please fix or clear the invalid promo code before confirming.");
        return;
      }
      finalPromoCode = promoCheck.promo.promo_code;
      finalPromoDiscount = promoCheck.discountAmount;
    }

    // 4. Save Appointment and carry promo + preferred payment method straight into Billing
    const appointments = getTable("cpamsAppointments");
    const billing = getTable("cpamsBilling");
    const patient = findById(getTable("cpamsPatients"), "patient_id", selectedPatientId);
    const prefMethod = bookPaymentMethod.value || "Cash";
    const breakdown = calculateBillingBreakdown(fee, 0, finalPromoDiscount, 0, 0);

    const newAppointmentId = getNextId(appointments, "appointment_id");
    appointments.push({
      appointment_id: newAppointmentId,
      patient_id: selectedPatientId,
      doctor_id: selectedDoctorId,
      service_id: selectedServiceId,
      appointment_date: selectedDate,
      appointment_time: selectedTime,
      status: "Scheduled",
      notes: bookNotes.value.trim(),
      promo_code: finalPromoCode,
      promo_discount: finalPromoDiscount,
      preferred_payment_method: prefMethod
    });

    billing.push({
      billing_id: getNextId(billing, "billing_id"),
      appointment_id: newAppointmentId,
      patient_id: selectedPatientId,
      service_id: selectedServiceId,
      base_amount: breakdown.base_amount,
      discount_id: 1,
      discount_name: "None",
      discount_id_number: "",
      discount_amount: 0,
      promo_code: finalPromoCode,
      promo_discount: finalPromoDiscount,
      insurance_id: patient && patient.insurance_id ? Number(patient.insurance_id) : 1,
      policy_no: patient && patient.policy_no ? patient.policy_no : "",
      insurance_coverage: 0,
      final_amount: breakdown.final_amount,
      total_amount: breakdown.final_amount,
      amount_paid: 0,
      balance: breakdown.balance,
      payment_method: prefMethod,
      payment_reference: "",
      payment_status: breakdown.payment_status,
      payment_date: ""
    });

    if (!saveTable("cpamsAppointments", appointments)) {
      return;
    }
    if (!saveTable("cpamsBilling", billing)) {
      appointments.pop();
      saveTable("cpamsAppointments", appointments);
      return;
    }

    bookModal.close();
    showToast("Appointment booked and added to Billing!");
  });

  // ---------- 4. Admin Add / Edit Doctor Modal (with Photo Upload) ----------
  function renderDocPhotoPreview() {
    if (currentDocPhotoData) {
      docPhotoPreview.innerHTML = '<img src="' + currentDocPhotoData + '" alt="Doctor preview" class="avatar-img">';
    } else {
      docPhotoPreview.textContent = getInitials(docFullName.value.trim() || "DR");
    }
  }

  docFullName.addEventListener("input", function () {
    if (!currentDocPhotoData) {
      renderDocPhotoPreview();
    }
  });

  docPhotoInput.addEventListener("change", function () {
    docPhotoError.classList.add("hidden");
    const file = docPhotoInput.files[0];
    if (!file) return;

    readImageFileAsDataUrl(
      file,
      function (dataUrl) {
        currentDocPhotoData = dataUrl;
        renderDocPhotoPreview();
      },
      function (errorMsg) {
        docPhotoError.textContent = errorMsg;
        docPhotoError.classList.remove("hidden");
        docPhotoInput.value = "";
      }
    );
  });

  removeDocPhotoBtn.addEventListener("click", function () {
    currentDocPhotoData = "";
    docPhotoInput.value = "";
    docPhotoError.classList.add("hidden");
    renderDocPhotoPreview();
  });

  function openDoctorModal(doctorId) {
    docPhotoInput.value = "";
    docPhotoError.classList.add("hidden");

    if (doctorId) {
      const doc = findById(getTable("cpamsDoctors"), "doctor_id", doctorId);
      if (!doc) return;
      doctorModalTitle.textContent = "Edit Doctor";
      editDoctorId.value = doc.doctor_id;
      docFullName.value = doc.full_name;
      docSpecialty.value = doc.specialty;
      docSchedule.value = doc.schedule || "";
      currentDocPhotoData = doc.photo_data || "";
    } else {
      doctorModalTitle.textContent = "Add New Doctor";
      editDoctorId.value = "";
      docFullName.value = "";
      docSpecialty.value = "";
      docSchedule.value = "Mon - Sat, 9:00 AM - 4:00 PM";
      currentDocPhotoData = "";
    }

    renderDocPhotoPreview();
    doctorModal.open();
  }

  const addDoctorBtn = document.getElementById("addDoctorBtn");
  if (addDoctorBtn) {
    addDoctorBtn.addEventListener("click", function () {
      openDoctorModal(null);
    });
  }

  doctorForm.addEventListener("submit", function (event) {
    event.preventDefault();
    if (currentUser.role !== "Admin") return;

    const doctors = getTable("cpamsDoctors");
    const fullName = docFullName.value.trim();

    if (editDoctorId.value) {
      const targetId = Number(editDoctorId.value);
      for (let i = 0; i < doctors.length; i++) {
        if (Number(doctors[i].doctor_id) === targetId) {
          doctors[i].full_name = fullName;
          doctors[i].specialty = docSpecialty.value.trim();
          doctors[i].schedule = docSchedule.value.trim();
          doctors[i].initials = getInitials(fullName);
          doctors[i].photo_data = currentDocPhotoData;
          break;
        }
      }
    } else {
      doctors.push({
        doctor_id: getNextId(doctors, "doctor_id"),
        full_name: fullName,
        specialty: docSpecialty.value.trim(),
        initials: getInitials(fullName),
        schedule: docSchedule.value.trim(),
        status: "Active",
        photo_data: currentDocPhotoData
      });
    }

    if (!saveTable("cpamsDoctors", doctors)) {
      return;
    }

    doctorModal.close();
    renderDoctors();
    if (editDoctorId.value) {
      showToast("Doctor details updated!");
    } else {
      showToast("New doctor added!");
    }
  });

  // ---------- 5. Page Event Listeners ----------
  doctorGrid.addEventListener("click", function (event) {
    const bookBtn = event.target.closest("[data-book-doc]");
    if (bookBtn) {
      openBookingModal(Number(bookBtn.getAttribute("data-book-doc")));
      return;
    }

    const editBtn = event.target.closest("[data-edit-doc]");
    if (editBtn && currentUser.role === "Admin") {
      openDoctorModal(Number(editBtn.getAttribute("data-edit-doc")));
    }
  });

  doctorSearch.addEventListener("input", renderDoctors);
  renderDoctors();
}
