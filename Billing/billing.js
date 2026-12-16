const currentUser = renderAppShell("billing");

if (currentUser) {
  const isUser = currentUser.role === "User";
  const isAdmin = currentUser.role === "Admin";

  const pageTitle = document.getElementById("pageTitle");
  const pageSubtitle = document.getElementById("pageSubtitle");
  const billingSearch = document.getElementById("billingSearch");
  const paymentFilter = document.getElementById("paymentFilter");
  const billingBadgeSlot = document.getElementById("billingBadgeSlot");
  const billingSummary = document.getElementById("billingSummary");
  const billingTableHead = document.getElementById("billingTableHead");
  const billingTableBody = document.getElementById("billingTableBody");

  const paymentModal = setupModal("paymentModal", "closePaymentModal", "cancelPaymentBtn");
  const paymentModalTitle = document.getElementById("paymentModalTitle");
  const paymentForm = document.getElementById("paymentForm");
  const editBillingId = document.getElementById("editBillingId");
  const billInfoBanner = document.getElementById("billInfoBanner");
  const payStatus = document.getElementById("payStatus");
  const payAmount = document.getElementById("payAmount");
  const payDate = document.getElementById("payDate");

  let activeBillTotal = 0;

  // ---------- 1. Role-Specific Header Setup ----------
  if (isUser) {
    pageTitle.textContent = "My Billing";
    pageSubtitle.textContent = "Read-only summary of your dental invoices and payment balances";
    billingSearch.placeholder = "Search dental service...";
    billingBadgeSlot.innerHTML = '<span class="readonly-note">Read-Only View</span>';
    billingTableHead.innerHTML =
      "<th>Bill ID</th><th>Appointment</th><th>Service</th><th>Total Fee</th><th>Amount Paid</th><th>Balance</th><th>Status</th>";
  }

  // ---------- 2. Render Billing Summary & Table ----------
  function renderBilling() {
    const billing = getTable("clinicBilling");
    const patients = getTable("clinicPatients");
    const services = getTable("clinicServices");
    const appointments = getTable("clinicAppointments");

    const query = billingSearch.value.trim().toLowerCase();
    const filterVal = paymentFilter.value;

    let totalBilled = 0;
    let totalPaid = 0;
    let totalBalance = 0;
    let html = "";
    let visibleCount = 0;

    for (let i = billing.length - 1; i >= 0; i--) {
      const b = billing[i];

      if (isUser && b.patient_id !== currentUser.patient_id) {
        continue;
      }

      const amountTotal = Number(b.total_amount || 0);
      const amountPaid = Number(b.amount_paid || 0);
      const balance = Math.max(amountTotal - amountPaid, 0);

      totalBilled += amountTotal;
      totalPaid += amountPaid;
      totalBalance += balance;

      if (filterVal !== "All" && b.payment_status !== filterVal) {
        continue;
      }

      const patient = findById(patients, "patient_id", b.patient_id);
      const service = findById(services, "service_id", b.service_id);
      const appt = findById(appointments, "appointment_id", b.appointment_id);

      let patientName = "Unknown";
      if (patient) patientName = patient.full_name;

      let serviceName = "Service";
      if (service) serviceName = service.service_name;

      let apptDateText = "—";
      if (appt) apptDateText = appt.appointment_date;

      const searchText = (patientName + " " + serviceName + " " + b.payment_status).toLowerCase();
      if (query && searchText.indexOf(query) === -1) {
        continue;
      }

      visibleCount++;
      const statusClass = "status-" + b.payment_status.toLowerCase();

      if (isUser) {
        html +=
          "<tr>" +
            "<td>#" + b.billing_id + "</td>" +
            "<td>" + apptDateText + "</td>" +
            "<td><strong>" + serviceName + "</strong></td>" +
            "<td>" + formatPeso(amountTotal) + "</td>" +
            "<td>" + formatPeso(amountPaid) + "</td>" +
            '<td class="amount-bold">' + formatPeso(balance) + "</td>" +
            '<td><span class="status-badge ' + statusClass + '">' + b.payment_status + "</span></td>" +
          "</tr>";
      } else {
        let deleteBtn = "";
        if (isAdmin) {
          deleteBtn = '<button type="button" class="btn-sm btn-danger" data-delete-bill="' + b.billing_id + '">Delete</button>';
        }

        html +=
          "<tr>" +
            "<td>#" + b.billing_id + "</td>" +
            "<td><strong>" + patientName + "</strong></td>" +
            "<td>" + serviceName + "</td>" +
            "<td>" + formatPeso(amountTotal) + "</td>" +
            "<td>" + formatPeso(amountPaid) + "</td>" +
            '<td class="amount-bold">' + formatPeso(balance) + "</td>" +
            '<td><span class="status-badge ' + statusClass + '">' + b.payment_status + "</span></td>" +
            '<td class="actions-cell">' +
              '<button type="button" class="btn-sm btn-blue" data-pay-bill="' + b.billing_id + '">Update Payment</button>' +
              deleteBtn +
            "</td>" +
          "</tr>";
      }
    }

    let billedLabel = "Total Billed";
    let paidLabel = "Collected Payments";
    if (isUser) {
      billedLabel = "Total Charges";
      paidLabel = "Total Paid";
    }

    billingSummary.innerHTML =
      '<div class="summary-tile"><p>' + billedLabel + "</p><h3>" + formatPeso(totalBilled) + "</h3></div>" +
      '<div class="summary-tile accent"><p>' + paidLabel + "</p><h3>" + formatPeso(totalPaid) + "</h3></div>" +
      '<div class="summary-tile"><p>Pending Balance</p><h3>' + formatPeso(totalBalance) + "</h3></div>";

    if (visibleCount === 0) {
      let colCount = 8;
      if (isUser) colCount = 7;
      billingTableBody.innerHTML =
        '<tr><td colspan="' + colCount + '" class="empty-state">No billing records found.</td></tr>';
      return;
    }

    billingTableBody.innerHTML = html;
  }

  // ---------- 3. Update Payment Modal (Admin & Cashier) ----------
  function openPaymentModal(billingId) {
    if (isUser) return;

    const bill = findById(getTable("clinicBilling"), "billing_id", billingId);
    if (!bill) return;

    const patient = findById(getTable("clinicPatients"), "patient_id", bill.patient_id);
    const service = findById(getTable("clinicServices"), "service_id", bill.service_id);

    let patientName = "Unknown";
    if (patient) patientName = patient.full_name;

    let serviceName = "Service";
    if (service) serviceName = service.service_name;

    activeBillTotal = Number(bill.total_amount || 0);
    paymentModalTitle.textContent = "Update Payment — Bill #" + bill.billing_id;
    editBillingId.value = bill.billing_id;
    billInfoBanner.innerHTML =
      "<strong>Patient:</strong> " + patientName + "<br>" +
      "<strong>Service:</strong> " + serviceName + "<br>" +
      "<strong>Total Fee:</strong> " + formatPeso(activeBillTotal);

    payStatus.value = bill.payment_status;
    payAmount.value = bill.amount_paid || 0;
    payAmount.max = activeBillTotal;
    payDate.value = bill.payment_date || new Date().toISOString().split("T")[0];

    paymentModal.open();
  }

  payStatus.addEventListener("change", function () {
    if (payStatus.value === "Paid") {
      payAmount.value = activeBillTotal;
    } else if (payStatus.value === "Unpaid") {
      payAmount.value = 0;
    }
  });

  paymentForm.addEventListener("submit", function (event) {
    event.preventDefault();
    if (isUser) return;

    const billing = getTable("clinicBilling");
    const billId = Number(editBillingId.value);
    let enteredPaid = Number(payAmount.value || 0);
    let statusVal = payStatus.value;

    if (enteredPaid >= activeBillTotal && activeBillTotal > 0) {
      enteredPaid = activeBillTotal;
      statusVal = "Paid";
    } else if (enteredPaid <= 0) {
      enteredPaid = 0;
      statusVal = "Unpaid";
    } else {
      statusVal = "Partial";
    }

    let finalPayDate = payDate.value;
    if (statusVal === "Unpaid") {
      finalPayDate = "";
    }

    for (let i = 0; i < billing.length; i++) {
      if (billing[i].billing_id === billId) {
        billing[i].amount_paid = enteredPaid;
        billing[i].payment_status = statusVal;
        billing[i].payment_date = finalPayDate;
        break;
      }
    }

    saveTable("clinicBilling", billing);
    paymentModal.close();
    renderBilling();
    showToast("Payment updated to " + statusVal + "!");
  });

  // ---------- 4. Table Action Listeners ----------
  billingTableBody.addEventListener("click", function (event) {
    const payBtn = event.target.closest("[data-pay-bill]");
    if (payBtn && !isUser) {
      openPaymentModal(Number(payBtn.getAttribute("data-pay-bill")));
      return;
    }

    const deleteBtn = event.target.closest("[data-delete-bill]");
    if (deleteBtn && isAdmin) {
      const billId = Number(deleteBtn.getAttribute("data-delete-bill"));
      if (!confirm("Delete billing record #" + billId + "?")) return;

      deleteById("clinicBilling", "billing_id", billId);
      renderBilling();
      showToast("Billing record removed.");
    }
  });

  billingSearch.addEventListener("input", renderBilling);
  paymentFilter.addEventListener("change", renderBilling);
  renderBilling();
}
