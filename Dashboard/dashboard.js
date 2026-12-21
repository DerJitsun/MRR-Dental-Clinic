const currentUser = renderAppShell("dashboard");

if (currentUser) {
  const patients = getTable("cpamsPatients");
  const doctors = getTable("cpamsDoctors");
  const services = getTable("cpamsServices");
  const appointments = getTable("cpamsAppointments");
  const billing = getTable("cpamsBilling");
  const holidays = getTable("cpamsHolidays");

  const pageTitle = document.getElementById("pageTitle");
  const pageSubtitle = document.getElementById("pageSubtitle");
  const headerActions = document.getElementById("headerActions");
  const clinicHoursStrip = document.getElementById("clinicHoursStrip");
  const kpiGrid = document.getElementById("kpiGrid");
  const insightsSection = document.getElementById("insightsSection");
  const clinicUpdatesSection = document.getElementById("clinicUpdatesSection");
  const tableHeading = document.getElementById("tableHeading");
  const tableBody = document.getElementById("appointmentTable");

  // Show Clinic Operating Hours on Home page for all roles
  const settings = getSettings();
  clinicHoursStrip.innerHTML =
    "Clinic Hours: " +
    formatClinicHoursText() +
    " &nbsp;|&nbsp; Slot Interval: " +
    settings.slot_minutes +
    " mins";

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

  // Get safe final payable amount from a billing row
  function getBillFinalAmount(bill) {
    if (bill.final_amount !== undefined) {
      return Number(bill.final_amount || 0);
    }
    return Number(bill.total_amount || 0);
  }

  function getBillBalance(bill) {
    if (bill.balance !== undefined) {
      return Math.max(Number(bill.balance || 0), 0);
    }
    return Math.max(getBillFinalAmount(bill) - Number(bill.amount_paid || 0), 0);
  }

  // Find the billing record linked to an appointment
  function findBillingForAppointment(appointmentId) {
    for (let i = 0; i < billing.length; i++) {
      if (Number(billing[i].appointment_id) === Number(appointmentId)) {
        return billing[i];
      }
    }
    return null;
  }

  // Render Active Promos banner + Upcoming Holidays panel
  function renderClinicUpdates() {
    const today = getTodayDate();
    const activePromos = getActivePromosForDate(today);

    let promosHtml = "";
    if (activePromos.length === 0) {
      promosHtml = '<p class="muted-text">No active promo codes right now.</p>';
    } else {
      promosHtml += '<ul class="promo-list">';
      for (let i = 0; i < activePromos.length; i++) {
        const p = activePromos[i];
        let scopeText = "All services";
        if (p.applicable_service_id !== null && p.applicable_service_id !== "") {
          const svc = findById(services, "service_id", p.applicable_service_id);
          if (svc) scopeText = svc.service_name;
        }
        let valueLabel = p.discount_value + "% off";
        if (p.discount_type === "Fixed") {
          valueLabel = formatPeso(p.discount_value) + " off";
        }

        promosHtml +=
          '<li class="promo-item">' +
            '<div>' +
              '<div class="promo-item-title">' + p.title + '</div>' +
              '<div class="promo-item-desc">' + valueLabel + " · " + scopeText + " · Valid until " + p.end_date + "</div>" +
            '</div>' +
            '<div class="promo-item-actions">' +
              '<span class="promo-chip">' + p.promo_code + '</span>' +
              '<button type="button" class="btn-copy-code" data-copy-promo="' + p.promo_code + '">Copy Code</button>' +
            '</div>' +
          '</li>';
      }
      promosHtml += '</ul>';
    }

    // Collect and sort upcoming holidays from today onward
    const upcomingHolidays = [];
    for (let i = 0; i < holidays.length; i++) {
      if (holidays[i].holiday_date >= today) {
        upcomingHolidays.push(holidays[i]);
      }
    }
    upcomingHolidays.sort(function (a, b) {
      if (a.holiday_date < b.holiday_date) return -1;
      if (a.holiday_date > b.holiday_date) return 1;
      return 0;
    });

    let holidaysHtml = "";
    const showLimit = Math.min(upcomingHolidays.length, 5);
    if (showLimit === 0) {
      holidaysHtml = '<p class="muted-text">No upcoming holidays scheduled.</p>';
    } else {
      holidaysHtml += '<ul class="holiday-list">';
      for (let i = 0; i < showLimit; i++) {
        const h = upcomingHolidays[i];
        let pillClass = "holiday-type-pill";
        if (h.holiday_type === "Regular Holiday") {
          pillClass += " regular";
        } else if (h.holiday_type === "Clinic Closed") {
          pillClass += " closed";
        }
        holidaysHtml +=
          '<li class="holiday-item">' +
            '<div>' +
              '<div class="holiday-item-name">' + h.holiday_name + '</div>' +
              '<div class="holiday-item-date">' + h.holiday_date + " (" + getDayNameFromDate(h.holiday_date) + ')</div>' +
            '</div>' +
            '<span class="' + pillClass + '">' + h.holiday_type + '</span>' +
          '</li>';
      }
      holidaysHtml += '</ul>';
    }

    clinicUpdatesSection.innerHTML =
      '<div class="insights-grid">' +
        '<div class="panel insight-card">' +
          '<div class="panel-header" style="margin-bottom: 10px;">' +
            '<div>' +
              '<h3>Active Promos &amp; Vouchers</h3>' +
              '<p class="insight-subtitle" style="margin-bottom: 0;">Copy a promo code to apply during booking or billing</p>' +
            '</div>' +
            '<a href="../Services/services.html" class="btn-sm btn-link">View Services</a>' +
          '</div>' +
          promosHtml +
        '</div>' +
        '<div class="panel insight-card">' +
          '<h3>Upcoming Holidays &amp; Closed Dates</h3>' +
          '<p class="insight-subtitle">Appointments cannot be booked on these closed clinic dates</p>' +
          holidaysHtml +
        '</div>' +
      '</div>';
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
    pageSubtitle.textContent = "View your appointments, billing summary, promos, and clinic schedule";
    headerActions.innerHTML =
      '<a href="../Doctors/doctors.html" class="btn-primary btn-link">Find a Dentist</a>';

    const myAppointments = [];
    let upcomingCount = 0;

    for (let i = 0; i < appointments.length; i++) {
      if (Number(appointments[i].patient_id) === Number(currentUser.patient_id)) {
        myAppointments.push(appointments[i]);
        if (appointments[i].status === "Scheduled") {
          upcomingCount++;
        }
      }
    }

    let myPending = 0;
    let myPaid = 0;

    for (let i = 0; i < billing.length; i++) {
      if (Number(billing[i].patient_id) === Number(currentUser.patient_id)) {
        myPaid += Number(billing[i].amount_paid || 0);
        myPending += getBillBalance(billing[i]);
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
          '<p>Search all ' + services.length + ' dental services and book directly with our ' + doctors.length + ' specialist dentists.</p>' +
        '</div>' +
        '<a href="../Doctors/doctors.html" class="btn-primary btn-link">Search Services &amp; Book</a>' +
      '</div>';

    renderClinicUpdates();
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
      const paid = Number(billing[i].amount_paid || 0);
      const balance = getBillBalance(billing[i]);
      collectedRevenue += paid;
      if (balance > 0) {
        pendingBalanceTotal += balance;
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

    // Count Saturday peak bookings using local date parsing
    let saturdayBookings = 0;
    const serviceTotals = [];

    for (let i = 0; i < services.length; i++) {
      let count = 0;
      for (let j = 0; j < appointments.length; j++) {
        if (Number(appointments[j].service_id) === Number(services[i].service_id)) {
          count++;
        }
      }
      if (count > 0) {
        serviceTotals.push({ name: services[i].service_name, count: count });
      }
    }

    for (let i = 0; i < appointments.length; i++) {
      if (getDayNameFromDate(appointments[i].appointment_date) === "Saturday") {
        saturdayBookings++;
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

    renderClinicUpdates();
    tableHeading.textContent = "Recent Clinic Appointments";
    renderRecentAppointments(appointments, false);
  }

  // Handle one-click Copy Code buttons inside Active Promos
  clinicUpdatesSection.addEventListener("click", function (event) {
    const copyBtn = event.target.closest("[data-copy-promo]");
    if (copyBtn) {
      copyTextToClipboard(copyBtn.getAttribute("data-copy-promo"));
    }
  });

  // Load the matching Home screen for the logged-in role
  if (currentUser.role === "User") {
    loadUserHome();
  } else {
    loadStaffHome();
  }
}
