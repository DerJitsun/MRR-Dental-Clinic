const currentUser = renderAppShell("billing");

if (currentUser) {
  const isUser = currentUser.role === "User";
  const isAdmin = currentUser.role === "Admin";

  const pageTitle = document.getElementById("pageTitle");
  const pageSubtitle = document.getElementById("pageSubtitle");
  const billingSearch = document.getElementById("billingSearch");
  const paymentFilter = document.getElementById("paymentFilter");
  const methodFilter = document.getElementById("methodFilter");
  const billingBadgeSlot = document.getElementById("billingBadgeSlot");
  const billingSummary = document.getElementById("billingSummary");
  const billingTableHead = document.getElementById("billingTableHead");
  const billingTableBody = document.getElementById("billingTableBody");

  // Modal Elements
  const paymentModal = setupModal("paymentModal", "closePaymentModal", "cancelPaymentBtn");
  const paymentModalTitle = document.getElementById("paymentModalTitle");
  const paymentForm = document.getElementById("paymentForm");
  const editBillingId = document.getElementById("editBillingId");
  const billInfoBanner = document.getElementById("billInfoBanner");
  const billFormError = document.getElementById("billFormError");
  const billDiscountId = document.getElementById("billDiscountId");
  const billDiscountRef = document.getElementById("billDiscountRef");
  const billDiscountReqTag = document.getElementById("billDiscountReqTag");
  const billPromoCode = document.getElementById("billPromoCode");
  const applyBillPromoBtn = document.getElementById("applyBillPromoBtn");
  const clearBillPromoBtn = document.getElementById("clearBillPromoBtn");
  const billPromoFeedback = document.getElementById("billPromoFeedback");
  const billInsuranceId = document.getElementById("billInsuranceId");
  const billPolicyNo = document.getElementById("billPolicyNo");
  const billInsuranceCoverage = document.getElementById("billInsuranceCoverage");
  const billPaymentMethod = document.getElementById("billPaymentMethod");
  const billPaymentRef = document.getElementById("billPaymentRef");
  const payAmount = document.getElementById("payAmount");
  const payFullBtn = document.getElementById("payFullBtn");
  const payDate = document.getElementById("payDate");

  // Populate Payment Method dropdowns
  fillPaymentMethodOptions(methodFilter, true);
  fillPaymentMethodOptions(billPaymentMethod, false);

  let activeBill = null;
  let activeBaseAmount = 0;
  let modalPromoCode = "";
  let modalPromoDiscount = 0;
  let lastBreakdown = null;

  // ---------- 1. Role-Specific Header Setup ----------
  if (isUser) {
    pageTitle.textContent = "My Billing";
    pageSubtitle.textContent = "Read-only summary of your dental invoices, discounts, payment methods, and balances";
    billingSearch.placeholder = "Search dental service or method...";
    billingBadgeSlot.innerHTML = '<span class="readonly-note">Read-Only View</span>';
    billingTableHead.innerHTML =
      "<th>Bill ID</th><th>Appointment</th><th>Service</th><th>Final Fee</th><th>Amount Paid</th><th>Balance</th><th>Method</th><th>Status</th>";
  }

  // ---------- 2. Render Billing Summary & Table ----------
  function renderBilling() {
    const billing = getTable("cpamsBilling");
    const patients = getTable("cpamsPatients");
    const services = getTable("cpamsServices");
    const appointments = getTable("cpamsAppointments");

    const query = billingSearch.value.trim().toLowerCase();
    const statusFilterVal = paymentFilter.value;
    const methodFilterVal = methodFilter.value;

    let totalBilled = 0;
    let totalPaid = 0;
    let totalBalance = 0;
    let html = "";
    let visibleCount = 0;

    for (let i = billing.length - 1; i >= 0; i--) {
      const b = billing[i];

      if (isUser && Number(b.patient_id) !== Number(currentUser.patient_id)) {
        continue;
      }

      const baseAmount = Number(b.base_amount !== undefined ? b.base_amount : b.total_amount || 0);
      const finalAmount = Number(b.final_amount !== undefined ? b.final_amount : b.total_amount || 0);
      const amountPaid = Number(b.amount_paid || 0);
      const balance = Math.max(finalAmount - amountPaid, 0);
      const payMethod = b.payment_method || "Cash";

      totalBilled += finalAmount;
      totalPaid += amountPaid;
      totalBalance += balance;

      if (statusFilterVal !== "All" && b.payment_status !== statusFilterVal) {
        continue;
      }
      if (methodFilterVal !== "All" && payMethod !== methodFilterVal) {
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

      const searchText = (
        patientName + " " + serviceName + " " + b.payment_status + " " + payMethod + " " + (b.promo_code || "")
      ).toLowerCase();
      if (query && searchText.indexOf(query) === -1) {
        continue;
      }

      visibleCount++;
      const statusClass = "status-" + b.payment_status.toLowerCase();

      // Show a small breakdown note under Final Fee whenever discounts/promo/HMO were applied
      let feeNoteHtml = "";
      const totalDeductions =
        Number(b.discount_amount || 0) +
        Number(b.promo_discount || 0) +
        Number(b.insurance_coverage || 0);
      if (totalDeductions > 0) {
        feeNoteHtml = '<span class="sub-note">Base ' + formatPeso(baseAmount) + " (-" + formatPeso(totalDeductions) + ")</span>";
      }

      let refNoteHtml = "";
      if (b.payment_reference) {
        refNoteHtml = '<span class="sub-note">Ref: ' + b.payment_reference + "</span>";
      }

      let serviceNotesHtml = "";
      if (b.discount_name && b.discount_name !== "None") {
        serviceNotesHtml += '<span class="sub-note">' + b.discount_name + "</span>";
      }
      if (b.promo_code) {
        serviceNotesHtml += '<span class="sub-note">Promo: ' + b.promo_code + "</span>";
      }
      if (Number(b.insurance_coverage || 0) > 0) {
        serviceNotesHtml += '<span class="sub-note">HMO: -' + formatPeso(b.insurance_coverage) + "</span>";
      }

      if (isUser) {
        html +=
          "<tr>" +
            "<td>#" + b.billing_id + "</td>" +
            "<td>" + apptDateText + "</td>" +
            "<td><strong>" + serviceName + "</strong>" + serviceNotesHtml + "</td>" +
            "<td>" + formatPeso(finalAmount) + feeNoteHtml + "</td>" +
            "<td>" + formatPeso(amountPaid) + "</td>" +
            '<td class="amount-bold">' + formatPeso(balance) + "</td>" +
            '<td><span class="method-pill">' + payMethod + "</span>" + refNoteHtml + "</td>" +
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
            "<td>" + serviceName + serviceNotesHtml + "</td>" +
            "<td>" + formatPeso(finalAmount) + feeNoteHtml + "</td>" +
            "<td>" + formatPeso(amountPaid) + "</td>" +
            '<td class="amount-bold">' + formatPeso(balance) + "</td>" +
            '<td><span class="method-pill">' + payMethod + "</span>" + refNoteHtml + "</td>" +
            '<td><span class="status-badge ' + statusClass + '">' + b.payment_status + "</span></td>" +
            '<td class="actions-cell">' +
              '<button type="button" class="btn-sm btn-blue" data-pay-bill="' + b.billing_id + '">Update Payment</button>' +
              deleteBtn +
            "</td>" +
          "</tr>";
      }
    }

    let billedLabel = "Total Final Billed";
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
      let colCount = 9;
      if (isUser) colCount = 8;
      billingTableBody.innerHTML =
        '<tr><td colspan="' + colCount + '" class="empty-state">No billing records found.</td></tr>';
      return;
    }

    billingTableBody.innerHTML = html;
  }

  // ---------- 3. Payment Modal Helpers ----------
  function showBillError(msg) {
    billFormError.textContent = msg;
    billFormError.classList.remove("hidden");
  }

  function hideBillError() {
    billFormError.textContent = "";
    billFormError.classList.add("hidden");
  }

  function populateDiscountDropdown(selectedId) {
    const discounts = getTable("cpamsDiscounts");
    let html = "";
    for (let i = 0; i < discounts.length; i++) {
      const d = discounts[i];
      if (!d.is_active && Number(d.discount_id) !== Number(selectedId)) {
        continue;
      }
      let extra = "";
      if (!d.is_active) extra = " (Inactive)";
      html +=
        '<option value="' + d.discount_id + '">' +
          d.discount_name + " (" + d.discount_percent + "%)" + extra +
        "</option>";
    }
    billDiscountId.innerHTML = html;
    billDiscountId.value = selectedId || 1;
  }

  function populateInsuranceDropdown(selectedId) {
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
    billInsuranceId.innerHTML = html;
    billInsuranceId.value = selectedId || 1;
  }

  function getSelectedDiscountObj() {
    return findById(getTable("cpamsDiscounts"), "discount_id", billDiscountId.value);
  }

  function updateDiscountRequiredIndicator() {
    const disc = getSelectedDiscountObj();
    if (disc && disc.requires_id) {
      billDiscountReqTag.classList.remove("hidden");
      billDiscountRef.required = true;
    } else {
      billDiscountReqTag.classList.add("hidden");
      billDiscountRef.required = false;
    }
  }

  // Recompute breakdown strictly from base_amount
  function updateLiveBreakdown() {
    const disc = getSelectedDiscountObj();
    const discPct = disc ? Number(disc.discount_percent || 0) : 0;
    const coverage = Number(billInsuranceCoverage.value || 0);
    const paid = Number(payAmount.value || 0);

    lastBreakdown = calculateBillingBreakdown(
      activeBaseAmount,
      discPct,
      modalPromoDiscount,
      coverage,
      paid
    );

    document.getElementById("bdBase").textContent = formatPeso(lastBreakdown.base_amount);
    document.getElementById("bdDiscount").textContent = "-" + formatPeso(lastBreakdown.discount_amount);
    document.getElementById("bdPromo").textContent = "-" + formatPeso(lastBreakdown.promo_discount);
    document.getElementById("bdInsurance").textContent = "-" + formatPeso(lastBreakdown.insurance_coverage);
    document.getElementById("bdFinal").textContent = formatPeso(lastBreakdown.final_amount);
    document.getElementById("bdPaid").textContent = formatPeso(lastBreakdown.amount_paid);
    document.getElementById("bdBalance").textContent = formatPeso(lastBreakdown.balance);

    const statusBadge = document.getElementById("bdStatus");
    statusBadge.textContent = lastBreakdown.payment_status;
    statusBadge.className = "status-badge status-" + lastBreakdown.payment_status.toLowerCase();

    updateDiscountRequiredIndicator();
  }

  function applyBillPromo() {
    if (!activeBill) return;
    const raw = billPromoCode.value.trim();
    if (!raw) {
      modalPromoCode = "";
      modalPromoDiscount = 0;
      billPromoFeedback.textContent = "Enter a promo code first.";
      billPromoFeedback.className = "promo-feedback invalid";
      clearBillPromoBtn.classList.add("hidden");
      updateLiveBreakdown();
      return;
    }

    const appt = findById(getTable("cpamsAppointments"), "appointment_id", activeBill.appointment_id);
    const checkDate = appt && appt.appointment_date ? appt.appointment_date : getTodayDate();
    const res = validatePromoCode(raw, activeBill.service_id, activeBaseAmount, checkDate);

    if (res.valid) {
      modalPromoCode = res.promo.promo_code;
      modalPromoDiscount = res.discountAmount;
      billPromoCode.value = res.promo.promo_code;
      billPromoFeedback.textContent = res.message;
      billPromoFeedback.className = "promo-feedback valid";
      clearBillPromoBtn.classList.remove("hidden");
    } else {
      modalPromoCode = "";
      modalPromoDiscount = 0;
      billPromoFeedback.textContent = res.message;
      billPromoFeedback.className = "promo-feedback invalid";
      clearBillPromoBtn.classList.add("hidden");
    }

    updateLiveBreakdown();
  }

  function clearBillPromo() {
    modalPromoCode = "";
    modalPromoDiscount = 0;
    billPromoCode.value = "";
    billPromoFeedback.textContent = "";
    billPromoFeedback.className = "promo-feedback";
    clearBillPromoBtn.classList.add("hidden");
    updateLiveBreakdown();
  }

  function openPaymentModal(billingId) {
    if (isUser) return;

    const bill = findById(getTable("cpamsBilling"), "billing_id", billingId);
    if (!bill) return;

    const patient = findById(getTable("cpamsPatients"), "patient_id", bill.patient_id);
    const service = findById(getTable("cpamsServices"), "service_id", bill.service_id);

    activeBill = bill;
    activeBaseAmount = Number(bill.base_amount !== undefined ? bill.base_amount : bill.total_amount || 0);

    let patientName = "Unknown";
    if (patient) patientName = patient.full_name;
    let serviceName = "Service";
    if (service) serviceName = service.service_name;

    paymentModalTitle.textContent = "Update Payment — Bill #" + bill.billing_id;
    editBillingId.value = bill.billing_id;
    hideBillError();

    billInfoBanner.innerHTML =
      "<strong>Patient:</strong> " + patientName + "<br>" +
      "<strong>Service:</strong> " + serviceName + "<br>" +
      "<strong>Base Standard Fee:</strong> " + formatPeso(activeBaseAmount);

    // Prefill saved discount
    populateDiscountDropdown(bill.discount_id || 1);
    billDiscountRef.value = bill.discount_id_number || "";

    // Prefill promo carried from Booking WITHOUT double-applying
    modalPromoCode = bill.promo_code || "";
    modalPromoDiscount = Number(bill.promo_discount || 0);
    billPromoCode.value = modalPromoCode;
    if (modalPromoCode) {
      billPromoFeedback.textContent = "Applied from booking/record: " + modalPromoCode + " (-" + formatPeso(modalPromoDiscount) + ")";
      billPromoFeedback.className = "promo-feedback valid";
      clearBillPromoBtn.classList.remove("hidden");
    } else {
      billPromoFeedback.textContent = "";
      billPromoFeedback.className = "promo-feedback";
      clearBillPromoBtn.classList.add("hidden");
    }

    // Prefill Insurance / HMO provider and policy number as a matched pair
    const billInsId = Number(bill.insurance_id || 1);
    const billPolicy = String(bill.policy_no || "").trim();
    const billCoverage = Number(bill.insurance_coverage || 0);
    const patientInsId = patient && patient.insurance_id ? Number(patient.insurance_id) : 1;
    const patientPolicy = patient && patient.policy_no ? String(patient.policy_no).trim() : "";

    let defaultInsId = billInsId;
    let defaultPolicy = billPolicy;

    // Only pull from patient profile when the bill still has untouched default HMO values
    if (billInsId <= 1 && billPolicy === "" && billCoverage === 0) {
      if (patientInsId > 1) {
        defaultInsId = patientInsId;
        defaultPolicy = patientPolicy;
      } else {
        defaultInsId = 1;
        defaultPolicy = "";
      }
    }

    populateInsuranceDropdown(defaultInsId);
    billPolicyNo.value = defaultPolicy;
    billInsuranceCoverage.value = billCoverage;

    // Prefill Payment Method & Amount
    billPaymentMethod.value = bill.payment_method || "Cash";
    billPaymentRef.value = bill.payment_reference || "";
    payAmount.value = Number(bill.amount_paid || 0);
    payDate.value = bill.payment_date || getTodayDate();

    updateLiveBreakdown();
    paymentModal.open();
  }

  billDiscountId.addEventListener("change", updateLiveBreakdown);
  billInsuranceCoverage.addEventListener("input", updateLiveBreakdown);
  payAmount.addEventListener("input", updateLiveBreakdown);
  applyBillPromoBtn.addEventListener("click", applyBillPromo);
  clearBillPromoBtn.addEventListener("click", clearBillPromo);

  payFullBtn.addEventListener("click", function () {
    updateLiveBreakdown();
    if (lastBreakdown) {
      payAmount.value = lastBreakdown.final_amount;
      updateLiveBreakdown();
    }
  });

  paymentForm.addEventListener("submit", function (event) {
    event.preventDefault();
    if (isUser || !activeBill) return;
    hideBillError();

    // 1. Require ID reference when discount requires ID
    const discObj = getSelectedDiscountObj();
    if (discObj && discObj.requires_id && billDiscountRef.value.trim() === "") {
      showBillError("Please enter the required ID / reference number for the " + discObj.discount_name + " discount.");
      billDiscountRef.focus();
      return;
    }

    // 2. If staff edited the promo input manually without clicking Apply, validate or clear it
    const typedPromo = billPromoCode.value.trim().toUpperCase();
    if (typedPromo !== modalPromoCode.toUpperCase()) {
      if (!typedPromo) {
        modalPromoCode = "";
        modalPromoDiscount = 0;
      } else {
        const appt = findById(getTable("cpamsAppointments"), "appointment_id", activeBill.appointment_id);
        const checkDate = appt && appt.appointment_date ? appt.appointment_date : getTodayDate();
        const check = validatePromoCode(typedPromo, activeBill.service_id, activeBaseAmount, checkDate);
        if (!check.valid) {
          showBillError(check.message);
          billPromoFeedback.textContent = check.message;
          billPromoFeedback.className = "promo-feedback invalid";
          return;
        }
        modalPromoCode = check.promo.promo_code;
        modalPromoDiscount = check.discountAmount;
      }
    }

    // 3. Recompute exact billing math from base_amount
    const discPct = discObj ? Number(discObj.discount_percent || 0) : 0;
    const coverageVal = Math.max(Number(billInsuranceCoverage.value || 0), 0);
    const paidVal = Math.max(Number(payAmount.value || 0), 0);

    const breakdown = calculateBillingBreakdown(
      activeBaseAmount,
      discPct,
      modalPromoDiscount,
      coverageVal,
      paidVal
    );

    let finalPayDate = payDate.value || getTodayDate();
    if (breakdown.payment_status === "Unpaid" && breakdown.amount_paid === 0) {
      finalPayDate = "";
    }

    // 4. Save all relational columns to cpamsBilling
    const billing = getTable("cpamsBilling");
    const billId = Number(editBillingId.value);

    for (let i = 0; i < billing.length; i++) {
      if (Number(billing[i].billing_id) === billId) {
        billing[i].base_amount = breakdown.base_amount;
        billing[i].discount_id = discObj ? Number(discObj.discount_id) : 1;
        billing[i].discount_name = discObj ? discObj.discount_name : "None";
        billing[i].discount_id_number = billDiscountRef.value.trim();
        billing[i].discount_amount = breakdown.discount_amount;
        billing[i].promo_code = modalPromoCode;
        billing[i].promo_discount = breakdown.promo_discount;
        billing[i].insurance_id = Number(billInsuranceId.value || 1);
        billing[i].policy_no = billPolicyNo.value.trim();
        billing[i].insurance_coverage = breakdown.insurance_coverage;
        billing[i].final_amount = breakdown.final_amount;
        billing[i].total_amount = breakdown.final_amount;
        billing[i].amount_paid = breakdown.amount_paid;
        billing[i].balance = breakdown.balance;
        billing[i].payment_method = billPaymentMethod.value || "Cash";
        billing[i].payment_reference = billPaymentRef.value.trim();
        billing[i].payment_status = breakdown.payment_status;
        billing[i].payment_date = finalPayDate;
        break;
      }
    }

    if (!saveTable("cpamsBilling", billing)) {
      return;
    }

    paymentModal.close();
    renderBilling();
    showToast("Billing saved! Status: " + breakdown.payment_status + ".");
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

      deleteById("cpamsBilling", "billing_id", billId);
      renderBilling();
      showToast("Billing record removed.");
    }
  });

  billingSearch.addEventListener("input", renderBilling);
  paymentFilter.addEventListener("change", renderBilling);
  methodFilter.addEventListener("change", renderBilling);
  renderBilling();
}
