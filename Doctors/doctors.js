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
  const patientSelectGroup = document.getElementById("patientSelectGroup");
  const bookPatientId = document.getElementById("bookPatientId");
  const bookServiceId = document.getElementById("bookServiceId");
  const serviceFeePreview = document.getElementById("serviceFeePreview");
  const bookDate = document.getElementById("bookDate");
  const bookTime = document.getElementById("bookTime");
  const bookNotes = document.getElementById("bookNotes");

  // Admin Doctor Modal Elements
  const doctorModal = setupModal("doctorModal", "closeDoctorModal", "cancelDoctorBtn");
  const doctorForm = document.getElementById("doctorForm");
  const doctorModalTitle = document.getElementById("doctorModalTitle");
  const editDoctorId = document.getElementById("editDoctorId");
  const docFullName = document.getElementById("docFullName");
  const docSpecialty = document.getElementById("docSpecialty");
  const docSchedule = document.getElementById("docSchedule");

  // ---------- 1. Role-Specific Header Setup ----------
  if (currentUser.role === "User") {
    pageTitle.textContent = "Find a Dentist";
    pageSubtitle.textContent = "Search any dental service (e.g., braces, cleaning, root canal, wisdom tooth) to find your specialist";
  } else if (currentUser.role === "Admin") {
    pageTitle.textContent = "Dentists";
    pageSubtitle.textContent = "Manage clinic specialists and their assigned dental services";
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

  function getServicesForDoctor(doctorId, allServices) {
    const list = [];
    for (let i = 0; i < allServices.length; i++) {
      if (allServices[i].doctor_id === doctorId) {
        list.push(allServices[i]);
      }
    }
    return list;
  }

  function renderDoctors() {
    const doctors = getTable("clinicDoctors");
    const services = getTable("clinicServices");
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

      const initials = doc.initials || getInitials(doc.full_name);

      html +=
        '<article class="doctor-card">' +
          adminEditBtn +
          '<div class="doctor-avatar">' + buildDoctorAvatarSvg(initials) + "</div>" +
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

  // ---------- 3. Book Appointment Modal ----------
  function updateFeePreview() {
    const svc = findById(getTable("clinicServices"), "service_id", bookServiceId.value);
    if (svc) {
      serviceFeePreview.textContent = svc.description + " · Standard Fee: " + formatPeso(svc.standard_fee);
    } else {
      serviceFeePreview.textContent = "";
    }
  }

  function openBookingModal(doctorId) {
    const doc = findById(getTable("clinicDoctors"), "doctor_id", doctorId);
    if (!doc) return;

    const docServices = getServicesForDoctor(doc.doctor_id, getTable("clinicServices"));
    const query = doctorSearch.value.trim().toLowerCase();

    bookDoctorId.value = doc.doctor_id;
    modalDoctorAvatar.textContent = doc.initials || getInitials(doc.full_name);
    modalDoctorName.textContent = doc.full_name;
    modalDoctorSpecialty.textContent = doc.specialty;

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
    updateFeePreview();

    if (currentUser.role === "User") {
      patientSelectGroup.classList.add("hidden");
      bookPatientId.required = false;
    } else {
      patientSelectGroup.classList.remove("hidden");
      bookPatientId.required = true;
      fillSelectOptions(bookPatientId, getTable("clinicPatients"), "patient_id", "full_name");
    }

    bookDate.value = getTomorrowDate();
    bookTime.value = "09:00";
    bookNotes.value = "";
    bookModal.open();
  }

  bookServiceId.addEventListener("change", updateFeePreview);

  bookForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const appointments = getTable("clinicAppointments");
    const billing = getTable("clinicBilling");
    const selectedServiceId = Number(bookServiceId.value);
    const svc = findById(getTable("clinicServices"), "service_id", selectedServiceId);

    let selectedPatientId = Number(bookPatientId.value);
    if (currentUser.role === "User") {
      selectedPatientId = currentUser.patient_id;
    }

    let fee = 0;
    if (svc) {
      fee = svc.standard_fee;
    }

    const newAppointmentId = getNextId(appointments, "appointment_id");
    appointments.push({
      appointment_id: newAppointmentId,
      patient_id: selectedPatientId,
      doctor_id: Number(bookDoctorId.value),
      service_id: selectedServiceId,
      appointment_date: bookDate.value,
      appointment_time: bookTime.value,
      status: "Scheduled",
      notes: bookNotes.value.trim()
    });

    billing.push({
      billing_id: getNextId(billing, "billing_id"),
      appointment_id: newAppointmentId,
      patient_id: selectedPatientId,
      service_id: selectedServiceId,
      total_amount: fee,
      amount_paid: 0,
      payment_status: "Unpaid",
      payment_date: ""
    });

    saveTable("clinicAppointments", appointments);
    saveTable("clinicBilling", billing);
    bookModal.close();
    showToast("Appointment booked and added to Billing!");
  });

  // ---------- 4. Admin Add / Edit Doctor Modal ----------
  function openDoctorModal(doctorId) {
    if (doctorId) {
      const doc = findById(getTable("clinicDoctors"), "doctor_id", doctorId);
      if (!doc) return;
      doctorModalTitle.textContent = "Edit Doctor";
      editDoctorId.value = doc.doctor_id;
      docFullName.value = doc.full_name;
      docSpecialty.value = doc.specialty;
      docSchedule.value = doc.schedule || "";
    } else {
      doctorModalTitle.textContent = "Add New Doctor";
      editDoctorId.value = "";
      docFullName.value = "";
      docSpecialty.value = "";
      docSchedule.value = "Mon - Sat, 9:00 AM - 5:00 PM";
    }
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

    const doctors = getTable("clinicDoctors");
    const fullName = docFullName.value.trim();

    if (editDoctorId.value) {
      const targetId = Number(editDoctorId.value);
      for (let i = 0; i < doctors.length; i++) {
        if (doctors[i].doctor_id === targetId) {
          doctors[i].full_name = fullName;
          doctors[i].specialty = docSpecialty.value.trim();
          doctors[i].schedule = docSchedule.value.trim();
          doctors[i].initials = getInitials(fullName);
          break;
        }
      }
      showToast("Doctor details updated!");
    } else {
      doctors.push({
        doctor_id: getNextId(doctors, "doctor_id"),
        full_name: fullName,
        specialty: docSpecialty.value.trim(),
        initials: getInitials(fullName),
        schedule: docSchedule.value.trim(),
        status: "Active"
      });
      showToast("New doctor added!");
    }

    saveTable("clinicDoctors", doctors);
    doctorModal.close();
    renderDoctors();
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
