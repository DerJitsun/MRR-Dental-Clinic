const currentUser = renderAppShell("dashboard");

if (currentUser) {
  const patients = getTable("clinicPatients");
  const doctors = getTable("clinicDoctors");
  const services = getTable("clinicServices");
  const appointments = getTable("clinicAppointments");
  const billing = getTable("clinicBilling");

  const pageTitle = document.getElementById("pageTitle");
  const pageSubtitle = document.getElementById("pageSubtitle");
  const headerActions = document.getElementById("headerActions");
  const kpiGrid = document.getElementById("kpiGrid");
  const insightsSection = document.getElementById("insightsSection");
  const tableHeading = document.getElementById("tableHeading");
  const tableBody = document.getElementById("appointmentTable");

  // Smooth count-up animation for KPI card numbers
  function animateNumber(elementId, targetValue, isPeso, delay) {
    const el = document.getElementById(elementId);
    if (!el) return;

    const target = Number(targetValue || 0);
    if (isPeso) {
      el.textContent = "₱0";
    } else {
      el.textContent = "0";
    }

    if (target <= 0) return;

    const totalSteps = 20;
    let step = 0;

    setTimeout(function () {
      const timer = setInterval(function () {
        step++;
        const current = Math.round((target / totalSteps) * step);
        if (isPeso) {
          el.textContent = formatPeso(current);
        } else {
          el.textContent = current;
        }

        if (step >= totalSteps) {
          if (isPeso) {
            el.textContent = formatPeso(target);
          } else {
            el.textContent = target;
          }
          clearInterval(timer);
        }
      }, 28);
    }, delay);
  }

  // Find the billing record linked to an appointment
  function findBillingForAppointment(appointmentId) {
    for (let i = 0; i < billing.length; i++) {
      if (billing[i].appointment_id === appointmentId) {
        return billing[i];
      }
    }
    return null;
  }

  // Render up to 6 most recent appointments
  function renderRecentAppointments(list, hidePatientColumn) {
    if (hidePatientColumn) {
      document.getElementById("tableHeaderRow").innerHTML =
        "<th>Doctor</th><th>Service</th><th>Date &amp; Time</th><th>Status</th><th>Payment</th>";
    }

    if (list.length === 0) {
      let colCount = 6;
      if (hidePatientColumn) {
        colCount = 5;
      }
      tableBody.innerHTML =
        '<tr><td colspan="' + colCount + '" class="empty-state">No appointments found yet.</td></tr>';
      return;
    }

    let html = "";
    let shown = 0;

    for (let i = list.length - 1; i >= 0; i--) {
      if (shown >= 6) break;
      shown++;

      const appt = list[i];
      const patient = findById(patients, "patient_id", appt.patient_id);
      const doctor = findById(doctors, "doctor_id", appt.doctor_id);
      const service = findById(services, "service_id", appt.service_id);
      const bill = findBillingForAppointment(appt.appointment_id);

      let patientName = "Unknown";
      if (patient) patientName = patient.full_name;

      let doctorName = "Unassigned";
      if (doctor) doctorName = doctor.full_name;

      let serviceName = "Service";
      if (service) serviceName = service.service_name;

      let paymentText = "Unpaid";
      if (bill) paymentText = bill.payment_status;

      const statusClass = "status-" + appt.status.toLowerCase();
      const paymentClass = "status-" + paymentText.toLowerCase();

      html += "<tr>";
      if (!hidePatientColumn) {
        html += "<td><strong>" + patientName + "</strong></td>";
      }
      html +=
        "<td>" + doctorName + "</td>" +
        "<td>" + serviceName + "</td>" +
        "<td>" + appt.appointment_date + " · " + formatTime12Hour(appt.appointment_time) + "</td>" +
        '<td><span class="status-badge ' + statusClass + '">' + appt.status + "</span></td>" +
        '<td><span class="status-badge ' + paymentClass + '">' + paymentText + "</span></td>" +
      "</tr>";
    }

    tableBody.innerHTML = html;
  }

  // ---------- USER (PATIENT PORTAL) HOME ----------
  function loadUserHome() {
    pageTitle.textContent = "Welcome back, " + getFirstName(currentUser.full_name);
    pageSubtitle.textContent = "View your appointments, billing summary, and book a dentist anytime";
    headerActions.innerHTML =
      '<a href="../Doctors/doctors.html" class="btn-primary btn-link">Find a Dentist</a>';

    const myAppointments = [];
    let upcomingCount = 0;

    for (let i = 0; i < appointments.length; i++) {
      if (appointments[i].patient_id === currentUser.patient_id) {
        myAppointments.push(appointments[i]);
        if (appointments[i].status === "Scheduled") {
          upcomingCount++;
        }
      }
    }

    let myPending = 0;
    let myPaid = 0;

    for (let i = 0; i < billing.length; i++) {
      if (billing[i].patient_id === currentUser.patient_id) {
        const paid = Number(billing[i].amount_paid || 0);
        const total = Number(billing[i].total_amount || 0);
        myPaid += paid;
        if (total - paid > 0) {
          myPending += total - paid;
        }
      }
    }

    kpiGrid.innerHTML =
      '<div class="kpi-card"><p class="kpi-label">My Appointments</p><h3 id="kpi1" class="kpi-value">0</h3><p class="kpi-note">Total dental visits recorded</p></div>' +
      '<div class="kpi-card"><p class="kpi-label">Upcoming Visits</p><h3 id="kpi2" class="kpi-value">0</h3><p class="kpi-note">Scheduled appointments</p></div>' +
      '<div class="kpi-card"><p class="kpi-label">Pending Balance</p><h3 id="kpi3" class="kpi-value">₱0</h3><p class="kpi-note">Remaining clinic balance</p></div>' +
      '<div class="kpi-card"><p class="kpi-label">Total Paid</p><h3 id="kpi4" class="kpi-value">₱0</h3><p class="kpi-note">Completed payments</p></div>';

    animateNumber("kpi1", myAppointments.length, false, 100);
    animateNumber("kpi2", upcomingCount, false, 180);
    animateNumber("kpi3", myPending, true, 260);
    animateNumber("kpi4", myPaid, true, 340);

    insightsSection.innerHTML =
      '<div class="panel portal-banner">' +
        '<div>' +
          '<h3>Need a checkup, cleaning, or braces consultation?</h3>' +
          '<p>Search all 25 dental services and book directly with our 4 specialist dentists.</p>' +
        '</div>' +
        '<a href="../Doctors/doctors.html" class="btn-primary btn-link">Search Services &amp; Book</a>' +
      '</div>';

    tableHeading.textContent = "My Recent Appointments";
    renderRecentAppointments(myAppointments, true);
  }

  // ---------- ADMIN & CASHIER HOME ----------
  function loadStaffHome() {
    if (currentUser.role === "Admin") {
      pageTitle.textContent = "Clinic Overview";
      pageSubtitle.textContent = "Full administrative overview of patients, bookings, and clinic revenue";
    } else {
      pageTitle.textContent = "Front Desk Home";
      pageSubtitle.textContent = "Front desk snapshot for patient check-ins, scheduling, and billing";
    }

    headerActions.innerHTML =
      '<a href="../Appointments/appointments.html" class="btn-primary btn-link">+ Manage Appointments</a>';

    let pendingBalanceTotal = 0;
    let unpaidCount = 0;
    let collectedRevenue = 0;

    for (let i = 0; i < billing.length; i++) {
      const total = Number(billing[i].total_amount || 0);
      const paid = Number(billing[i].amount_paid || 0);
      collectedRevenue += paid;
      if (total - paid > 0) {
        pendingBalanceTotal += total - paid;
        unpaidCount++;
      }
    }

    kpiGrid.innerHTML =
      '<div class="kpi-card"><p class="kpi-label">Total Patients</p><h3 id="kpi1" class="kpi-value">0</h3><p class="kpi-note">Registered patient profiles</p></div>' +
      '<div class="kpi-card"><p class="kpi-label">Total Appointments</p><h3 id="kpi2" class="kpi-value">0</h3><p class="kpi-note">All scheduled &amp; completed visits</p></div>' +
      '<div class="kpi-card"><p class="kpi-label">Pending Balances</p><h3 id="kpi3" class="kpi-value">₱0</h3><p class="kpi-note">' + unpaidCount + ' unpaid or partial account(s)</p></div>' +
      '<div class="kpi-card"><p class="kpi-label">Collected Revenue</p><h3 id="kpi4" class="kpi-value">₱0</h3><p class="kpi-note">Payments collected to date</p></div>';

    animateNumber("kpi1", patients.length, false, 100);
    animateNumber("kpi2", appointments.length, false, 180);
    animateNumber("kpi3", pendingBalanceTotal, true, 260);
    animateNumber("kpi4", collectedRevenue, true, 340);

    // Count Saturday peak bookings and count how many times each service was booked
    let saturdayBookings = 0;
    const serviceTotals = [];

    for (let i = 0; i < services.length; i++) {
      let count = 0;
      for (let j = 0; j < appointments.length; j++) {
        if (appointments[j].service_id === services[i].service_id) {
          count++;
        }
      }
      if (count > 0) {
        serviceTotals.push({ name: services[i].service_name, count: count });
      }
    }

    for (let i = 0; i < appointments.length; i++) {
      if (appointments[i].appointment_date) {
        const apptDate = new Date(appointments[i].appointment_date + "T00:00:00");
        if (apptDate.getDay() === 6) {
          saturdayBookings++;
        }
      }
    }

    // Sort top requested services from highest count to lowest
    serviceTotals.sort(function (a, b) {
      return b.count - a.count;
    });

    let topServicesHtml = "";
    const limit = Math.min(serviceTotals.length, 3);
    for (let i = 0; i < limit; i++) {
      let label = " booking";
      if (serviceTotals[i].count > 1) {
        label = " bookings";
      }
      topServicesHtml +=
        '<li class="top-service-item">' +
          '<span class="top-service-name">' + serviceTotals[i].name + "</span>" +
          '<span class="top-service-count">' + serviceTotals[i].count + label + "</span>" +
        "</li>";
    }

    let peakPercent = 0;
    if (appointments.length > 0) {
      peakPercent = Math.round((saturdayBookings / appointments.length) * 100);
    }

    insightsSection.innerHTML =
      '<div class="insights-grid">' +
        '<div class="panel insight-card">' +
          '<h3>Clinic Insights — Peak Booking Day</h3>' +
          '<p class="insight-subtitle">Based on clinic scheduling patterns from our case study</p>' +
          '<div class="peak-highlight">' +
            '<div>' +
              '<div class="peak-day">Saturday Peak Bookings</div>' +
              '<div class="peak-desc">' + saturdayBookings + " of " + appointments.length + " total appointments (" + peakPercent + "%) fall on Saturdays. Plan full chair and dentist availability every Saturday.</div>" +
            '</div>' +
            '<span class="peak-pill">Peak Day</span>' +
          '</div>' +
        '</div>' +
        '<div class="panel insight-card">' +
          '<h3>Top Requested Services</h3>' +
          '<p class="insight-subtitle">Most booked dental procedures in the clinic</p>' +
          '<ul class="top-services-list">' + topServicesHtml + "</ul>" +
        '</div>' +
      '</div>';

    tableHeading.textContent = "Recent Clinic Appointments";
    renderRecentAppointments(appointments, false);
  }

  // Load the matching Home screen for the logged-in role
  if (currentUser.role === "User") {
    loadUserHome();
  } else {
    loadStaffHome();
  }
}
