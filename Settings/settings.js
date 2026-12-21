// Admin-only guard: Cashier and User are automatically redirected to ../Dashboard/dashboard.html
const currentUser = renderAppShell("settings", ["Admin"]);

if (currentUser) {
  // ---------- 1. Accessible Tab Switching ----------
  const tabButtons = document.querySelectorAll(".settings-tab");
  const tabPanels = document.querySelectorAll('[role="tabpanel"]');

  function activateTab(selectedBtn) {
    const targetId = selectedBtn.getAttribute("data-tab-target");
    for (let i = 0; i < tabButtons.length; i++) {
      const btn = tabButtons[i];
      const isSelected = btn === selectedBtn;
      btn.setAttribute("aria-selected", isSelected ? "true" : "false");
    }
    for (let i = 0; i < tabPanels.length; i++) {
      const panel = tabPanels[i];
      if (panel.id === targetId) {
        panel.hidden = false;
        panel.setAttribute("tabindex", "0");
      } else {
        panel.hidden = true;
        panel.removeAttribute("tabindex");
      }
    }
    selectedBtn.scrollIntoView({ block: "nearest", inline: "nearest" });
  }

  for (let i = 0; i < tabButtons.length; i++) {
    tabButtons[i].addEventListener("click", function () {
      activateTab(this);
    });
  }

  // ---------- 2. TAB 1: Clinic Hours & Booking Rules ----------
  const openDaysGrid = document.getElementById("openDaysGrid");
  const hoursForm = document.getElementById("hoursForm");
  const hoursError = document.getElementById("hoursError");
  const setOpenTime = document.getElementById("setOpenTime");
  const setCloseTime = document.getElementById("setCloseTime");
  const setLunchStart = document.getElementById("setLunchStart");
  const setLunchEnd = document.getElementById("setLunchEnd");
  const clearLunchBtn = document.getElementById("clearLunchBtn");
  const setSlotMinutes = document.getElementById("setSlotMinutes");
  const setConflictMode = document.getElementById("setConflictMode");
  const slotPreviewChips = document.getElementById("slotPreviewChips");

  const DISPLAY_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

  function renderSlotPreviewFromForm() {
    const openMins = timeToMinutes(setOpenTime.value);
    const closeMins = timeToMinutes(setCloseTime.value);
    const step = Number(setSlotMinutes.value) === 30 ? 30 : 60;
    const lunchStartMins = timeToMinutes(setLunchStart.value);
    const lunchEndMins = timeToMinutes(setLunchEnd.value);
    const hasLunch = lunchStartMins !== -1 && lunchEndMins !== -1 && lunchEndMins > lunchStartMins;

    if (openMins === -1 || closeMins === -1 || closeMins <= openMins) {
      slotPreviewChips.innerHTML = '<span class="muted-text">Set a valid open and close time.</span>';
      return;
    }

    let html = "";
    let count = 0;
    for (let t = openMins; t + step <= closeMins; t += step) {
      if (hasLunch && t < lunchEndMins && t + step > lunchStartMins) {
        continue;
      }
      count++;
      html += '<span class="slot-chip">' + formatTime12Hour(minutesToTime24(t)) + "</span>";
    }

    if (count === 0) {
      slotPreviewChips.innerHTML = '<span class="muted-text">No slots fit within this time range.</span>';
    } else {
      slotPreviewChips.innerHTML = html;
    }
  }

  function loadHoursTab() {
    const settings = getSettings();
    let daysHtml = "";
    for (let i = 0; i < DISPLAY_DAYS.length; i++) {
      const day = DISPLAY_DAYS[i];
      const checked = settings.open_days.indexOf(day) !== -1 ? " checked" : "";
      daysHtml +=
        '<label class="checkbox-inline">' +
          '<input type="checkbox" name="openDay" value="' + day + '"' + checked + '>' +
          '<span>' + day + '</span>' +
        '</label>';
    }
    openDaysGrid.innerHTML = daysHtml;

    setOpenTime.value = settings.open_time || "09:00";
    setCloseTime.value = settings.close_time || "16:00";
    setLunchStart.value = settings.lunch_start || "";
    setLunchEnd.value = settings.lunch_end || "";
    setSlotMinutes.value = String(settings.slot_minutes || 60);
    setConflictMode.value = settings.conflict_mode || "per_doctor";
    renderSlotPreviewFromForm();
  }

  setOpenTime.addEventListener("change", renderSlotPreviewFromForm);
  setCloseTime.addEventListener("change", renderSlotPreviewFromForm);
  setLunchStart.addEventListener("change", renderSlotPreviewFromForm);
  setLunchEnd.addEventListener("change", renderSlotPreviewFromForm);
  setSlotMinutes.addEventListener("change", renderSlotPreviewFromForm);

  clearLunchBtn.addEventListener("click", function () {
    setLunchStart.value = "";
    setLunchEnd.value = "";
    renderSlotPreviewFromForm();
  });

  hoursForm.addEventListener("submit", function (event) {
    event.preventDefault();
    hoursError.classList.add("hidden");

    const dayBoxes = openDaysGrid.querySelectorAll('input[name="openDay"]:checked');
    const selectedDays = [];
    for (let i = 0; i < dayBoxes.length; i++) {
      selectedDays.push(dayBoxes[i].value);
    }

    if (selectedDays.length === 0) {
      hoursError.textContent = "Please select at least one open day for the clinic.";
      hoursError.classList.remove("hidden");
      return;
    }

    const openMins = timeToMinutes(setOpenTime.value);
    const closeMins = timeToMinutes(setCloseTime.value);
    if (openMins === -1 || closeMins === -1 || closeMins <= openMins) {
      hoursError.textContent = "Closing time must be later than opening time.";
      hoursError.classList.remove("hidden");
      return;
    }

    const lStart = setLunchStart.value;
    const lEnd = setLunchEnd.value;
    if ((lStart && !lEnd) || (!lStart && lEnd)) {
      hoursError.textContent = "Provide both lunch break start and end times, or clear both.";
      hoursError.classList.remove("hidden");
      return;
    }
    if (lStart && lEnd && timeToMinutes(lEnd) <= timeToMinutes(lStart)) {
      hoursError.textContent = "Lunch break end time must be later than lunch start time.";
      hoursError.classList.remove("hidden");
      return;
    }

    const settings = getSettings();
    settings.open_days = selectedDays;
    settings.open_time = setOpenTime.value;
    settings.close_time = setCloseTime.value;
    settings.lunch_start = lStart;
    settings.lunch_end = lEnd;
    settings.slot_minutes = Number(setSlotMinutes.value) === 30 ? 30 : 60;
    settings.conflict_mode = setConflictMode.value;

    if (!saveSettings(settings)) {
      return;
    }
    renderSlotPreviewFromForm();
    showToast("Clinic hours and booking rules saved!");
  });

  // ---------- 3. TAB 2: Holidays Manager ----------
  const holidayTableBody = document.getElementById("holidayTableBody");
  const holidayModal = setupModal("holidayModal", "closeHolidayModal", "cancelHolidayBtn");
  const holidayModalTitle = document.getElementById("holidayModalTitle");
  const holidayForm = document.getElementById("holidayForm");
  const editHolidayId = document.getElementById("editHolidayId");
  const holName = document.getElementById("holName");
  const holDate = document.getElementById("holDate");
  const holType = document.getElementById("holType");

  function renderHolidays() {
    const holidays = getTable("cpamsHolidays");
    holidays.sort(function (a, b) {
      if (a.holiday_date < b.holiday_date) return -1;
      if (a.holiday_date > b.holiday_date) return 1;
      return 0;
    });

    if (holidays.length === 0) {
      holidayTableBody.innerHTML = '<tr><td colspan="6" class="empty-state">No holidays configured yet.</td></tr>';
      return;
    }

    let html = "";
    for (let i = 0; i < holidays.length; i++) {
      const h = holidays[i];
      let badgeClass = "status-scheduled";
      if (h.holiday_type === "Regular Holiday") {
        badgeClass = "status-unpaid";
      } else if (h.holiday_type === "Clinic Closed") {
        badgeClass = "status-partial";
      }

      html +=
        "<tr>" +
          "<td>#" + h.holiday_id + "</td>" +
          "<td><strong>" + h.holiday_date + "</strong></td>" +
          "<td>" + getDayNameFromDate(h.holiday_date) + "</td>" +
          "<td>" + h.holiday_name + "</td>" +
          '<td><span class="status-badge ' + badgeClass + '">' + h.holiday_type + "</span></td>" +
          '<td class="actions-cell">' +
            '<button type="button" class="btn-sm" data-edit-hol="' + h.holiday_id + '">Edit</button>' +
            '<button type="button" class="btn-sm btn-danger" data-delete-hol="' + h.holiday_id + '">Delete</button>' +
          "</td>" +
        "</tr>";
    }
    holidayTableBody.innerHTML = html;
  }

  function openHolidayModal(holidayId) {
    if (holidayId) {
      const h = findById(getTable("cpamsHolidays"), "holiday_id", holidayId);
      if (!h) return;
      holidayModalTitle.textContent = "Edit Holiday #" + h.holiday_id;
      editHolidayId.value = h.holiday_id;
      holName.value = h.holiday_name;
      holDate.value = h.holiday_date;
      holType.value = h.holiday_type;
    } else {
      holidayModalTitle.textContent = "Add Closed Date / Holiday";
      editHolidayId.value = "";
      holName.value = "";
      holDate.value = getTomorrowDate();
      holType.value = "Clinic Closed";
    }
    holidayModal.open();
  }

  document.getElementById("addHolidayBtn").addEventListener("click", function () {
    openHolidayModal(null);
  });

  holidayForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const holidays = getTable("cpamsHolidays");
    const targetId = editHolidayId.value ? Number(editHolidayId.value) : null;

    if (targetId !== null) {
      for (let i = 0; i < holidays.length; i++) {
        if (Number(holidays[i].holiday_id) === targetId) {
          holidays[i].holiday_name = holName.value.trim();
          holidays[i].holiday_date = holDate.value;
          holidays[i].holiday_type = holType.value;
          break;
        }
      }
    } else {
      holidays.push({
        holiday_id: getNextId(holidays, "holiday_id"),
        holiday_name: holName.value.trim(),
        holiday_date: holDate.value,
        holiday_type: holType.value
      });
    }

    if (!saveTable("cpamsHolidays", holidays)) {
      return;
    }
    holidayModal.close();
    renderHolidays();
    showToast(targetId !== null ? "Holiday updated!" : "Holiday added!");
  });

  holidayTableBody.addEventListener("click", function (event) {
    const editBtn = event.target.closest("[data-edit-hol]");
    if (editBtn) {
      openHolidayModal(Number(editBtn.getAttribute("data-edit-hol")));
      return;
    }

    const delBtn = event.target.closest("[data-delete-hol]");
    if (delBtn) {
      const id = Number(delBtn.getAttribute("data-delete-hol"));
      if (!confirm("Delete holiday #" + id + "?")) return;
      deleteById("cpamsHolidays", "holiday_id", id);
      renderHolidays();
      showToast("Holiday deleted.");
    }
  });

  // ---------- 4. TAB 3: Discounts & Promos Manager ----------
  const discountTableBody = document.getElementById("discountTableBody");
  const discountModal = setupModal("discountModal", "closeDiscountModal", "cancelDiscountBtn");
  const discountModalTitle = document.getElementById("discountModalTitle");
  const discountForm = document.getElementById("discountForm");
  const editDiscountId = document.getElementById("editDiscountId");
  const discName = document.getElementById("discName");
  const discPercent = document.getElementById("discPercent");
  const discRequiresId = document.getElementById("discRequiresId");
  const discActive = document.getElementById("discActive");

  function renderDiscounts() {
    const discounts = getTable("cpamsDiscounts");
    if (discounts.length === 0) {
      discountTableBody.innerHTML = '<tr><td colspan="6" class="empty-state">No discounts found.</td></tr>';
      return;
    }

    let html = "";
    for (let i = 0; i < discounts.length; i++) {
      const d = discounts[i];
      const statusText = d.is_active ? "Active" : "Inactive";
      const statusClass = d.is_active ? "status-completed" : "status-unpaid";
      let toggleControl = '<span class="muted-text">Default</span>';
      if (Number(d.discount_id) !== 1) {
        const toggleLabel = d.is_active ? "Deactivate" : "Activate";
        toggleControl = '<button type="button" class="btn-sm" data-toggle-disc="' + d.discount_id + '">' + toggleLabel + "</button>";
      }

      html +=
        "<tr>" +
          "<td>#" + d.discount_id + "</td>" +
          "<td><strong>" + d.discount_name + "</strong></td>" +
          "<td>" + d.discount_percent + "%</td>" +
          "<td>" + (d.requires_id ? "Yes" : "No") + "</td>" +
          '<td><span class="status-badge ' + statusClass + '">' + statusText + "</span></td>" +
          '<td class="actions-cell">' +
            '<button type="button" class="btn-sm" data-edit-disc="' + d.discount_id + '">Edit</button>' +
            toggleControl +
          "</td>" +
        "</tr>";
    }
    discountTableBody.innerHTML = html;
  }

  function openDiscountModal(discountId) {
    if (discountId) {
      const d = findById(getTable("cpamsDiscounts"), "discount_id", discountId);
      if (!d) return;
      discountModalTitle.textContent = "Edit Discount #" + d.discount_id;
      editDiscountId.value = d.discount_id;
      discName.value = d.discount_name;
      discPercent.value = d.discount_percent;
      discRequiresId.checked = Boolean(d.requires_id);
      discActive.value = Number(d.discount_id) === 1 ? "true" : (d.is_active ? "true" : "false");
      discActive.disabled = Number(d.discount_id) === 1;
    } else {
      discountModalTitle.textContent = "Add Discount";
      editDiscountId.value = "";
      discName.value = "";
      discPercent.value = 10;
      discRequiresId.checked = false;
      discActive.value = "true";
      discActive.disabled = false;
    }
    discountModal.open();
  }

  document.getElementById("addDiscountBtn").addEventListener("click", function () {
    openDiscountModal(null);
  });

  discountForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const discounts = getTable("cpamsDiscounts");
    const targetId = editDiscountId.value ? Number(editDiscountId.value) : null;

    if (targetId !== null) {
      for (let i = 0; i < discounts.length; i++) {
        if (Number(discounts[i].discount_id) === targetId) {
          discounts[i].discount_name = discName.value.trim();
          discounts[i].discount_percent = Number(discPercent.value);
          discounts[i].requires_id = discRequiresId.checked;
          discounts[i].is_active = targetId === 1 ? true : (discActive.value === "true");
          break;
        }
      }
    } else {
      discounts.push({
        discount_id: getNextId(discounts, "discount_id"),
        discount_name: discName.value.trim(),
        discount_percent: Number(discPercent.value),
        requires_id: discRequiresId.checked,
        is_active: discActive.value === "true"
      });
    }

    if (!saveTable("cpamsDiscounts", discounts)) {
      return;
    }
    discountModal.close();
    renderDiscounts();
    showToast(targetId !== null ? "Discount updated!" : "New discount added!");
  });

  discountTableBody.addEventListener("click", function (event) {
    const editBtn = event.target.closest("[data-edit-disc]");
    if (editBtn) {
      openDiscountModal(Number(editBtn.getAttribute("data-edit-disc")));
      return;
    }

    const toggleBtn = event.target.closest("[data-toggle-disc]");
    if (toggleBtn) {
      const id = Number(toggleBtn.getAttribute("data-toggle-disc"));
      if (id === 1) {
        showToast("The default None discount cannot be deactivated.");
        return;
      }
      const discounts = getTable("cpamsDiscounts");
      for (let i = 0; i < discounts.length; i++) {
        if (Number(discounts[i].discount_id) === id) {
          discounts[i].is_active = !discounts[i].is_active;
          break;
        }
      }
      saveTable("cpamsDiscounts", discounts);
      renderDiscounts();
      showToast("Discount status updated.");
    }
  });

  // Promo Codes
  const promoTableBody = document.getElementById("promoTableBody");
  const promoModal = setupModal("promoModal", "closePromoModal", "cancelPromoBtn");
  const promoModalTitle = document.getElementById("promoModalTitle");
  const promoForm = document.getElementById("promoForm");
  const editPromoId = document.getElementById("editPromoId");
  const prmCode = document.getElementById("prmCode");
  const prmActive = document.getElementById("prmActive");
  const prmTitle = document.getElementById("prmTitle");
  const prmDesc = document.getElementById("prmDesc");
  const prmType = document.getElementById("prmType");
  const prmValue = document.getElementById("prmValue");
  const prmServiceId = document.getElementById("prmServiceId");
  const prmStart = document.getElementById("prmStart");
  const prmEnd = document.getElementById("prmEnd");

  function populatePromoServices() {
    const services = getTable("cpamsServices");
    let html = '<option value="">All Services (Clinic-Wide)</option>';
    for (let i = 0; i < services.length; i++) {
      html += '<option value="' + services[i].service_id + '">' + services[i].service_name + "</option>";
    }
    prmServiceId.innerHTML = html;
  }

  function renderPromos() {
    const promos = getTable("cpamsPromos");
    const services = getTable("cpamsServices");
    if (promos.length === 0) {
      promoTableBody.innerHTML = '<tr><td colspan="7" class="empty-state">No promo codes added yet.</td></tr>';
      return;
    }

    let html = "";
    for (let i = 0; i < promos.length; i++) {
      const p = promos[i];
      let valLabel = p.discount_value + "%";
      if (p.discount_type === "Fixed") {
        valLabel = formatPeso(p.discount_value);
      }

      let scopeLabel = "All Services";
      if (p.applicable_service_id !== null && p.applicable_service_id !== "") {
        const svc = findById(services, "service_id", p.applicable_service_id);
        if (svc) scopeLabel = svc.service_name;
      }

      const statusText = p.is_active ? "Active" : "Inactive";
      const statusClass = p.is_active ? "status-completed" : "status-unpaid";
      const toggleLabel = p.is_active ? "Deactivate" : "Activate";

      html +=
        "<tr>" +
          '<td><span class="promo-chip">' + p.promo_code + "</span></td>" +
          "<td><strong>" + p.title + '</strong><span class="sub-note">' + (p.description || "") + "</span></td>" +
          "<td>" + valLabel + "</td>" +
          "<td>" + scopeLabel + "</td>" +
          "<td>" + p.start_date + " to " + p.end_date + "</td>" +
          '<td><span class="status-badge ' + statusClass + '">' + statusText + "</span></td>" +
          '<td class="actions-cell">' +
            '<button type="button" class="btn-sm" data-edit-promo="' + p.promo_id + '">Edit</button>' +
            '<button type="button" class="btn-sm" data-toggle-promo="' + p.promo_id + '">' + toggleLabel + "</button>" +
          "</td>" +
        "</tr>";
    }
    promoTableBody.innerHTML = html;
  }

  function openPromoModal(promoId) {
    populatePromoServices();
    if (promoId) {
      const p = findById(getTable("cpamsPromos"), "promo_id", promoId);
      if (!p) return;
      promoModalTitle.textContent = "Edit Promo Code";
      editPromoId.value = p.promo_id;
      prmCode.value = p.promo_code;
      prmActive.value = p.is_active ? "true" : "false";
      prmTitle.value = p.title;
      prmDesc.value = p.description || "";
      prmType.value = p.discount_type;
      prmValue.value = p.discount_value;
      prmServiceId.value = p.applicable_service_id === null ? "" : String(p.applicable_service_id);
      prmStart.value = p.start_date;
      prmEnd.value = p.end_date;
    } else {
      promoModalTitle.textContent = "Add Promo Code";
      editPromoId.value = "";
      prmCode.value = "";
      prmActive.value = "true";
      prmTitle.value = "";
      prmDesc.value = "";
      prmType.value = "Percent";
      prmValue.value = 10;
      prmServiceId.value = "";
      prmStart.value = getTodayDate();
      prmEnd.value = "2027-12-31";
    }
    promoModal.open();
  }

  document.getElementById("addPromoBtn").addEventListener("click", function () {
    openPromoModal(null);
  });

  promoForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const promos = getTable("cpamsPromos");
    const targetId = editPromoId.value ? Number(editPromoId.value) : null;
    const cleanCode = prmCode.value.trim().toUpperCase();

    for (let i = 0; i < promos.length; i++) {
      if (
        String(promos[i].promo_code || "").toUpperCase() === cleanCode &&
        Number(promos[i].promo_id) !== targetId
      ) {
        showToast("That promo code already exists.");
        return;
      }
    }

    const svcVal = prmServiceId.value === "" ? null : Number(prmServiceId.value);
    if (prmEnd.value < prmStart.value) {
      showToast("Promo end date must not be earlier than start date.");
      return;
    }

    if (targetId !== null) {
      for (let i = 0; i < promos.length; i++) {
        if (Number(promos[i].promo_id) === targetId) {
          promos[i].promo_code = cleanCode;
          promos[i].title = prmTitle.value.trim();
          promos[i].description = prmDesc.value.trim();
          promos[i].discount_type = prmType.value;
          promos[i].discount_value = Number(prmValue.value);
          promos[i].applicable_service_id = svcVal;
          promos[i].start_date = prmStart.value;
          promos[i].end_date = prmEnd.value;
          promos[i].is_active = prmActive.value === "true";
          break;
        }
      }
    } else {
      promos.push({
        promo_id: getNextId(promos, "promo_id"),
        promo_code: cleanCode,
        title: prmTitle.value.trim(),
        description: prmDesc.value.trim(),
        discount_type: prmType.value,
        discount_value: Number(prmValue.value),
        applicable_service_id: svcVal,
        start_date: prmStart.value,
        end_date: prmEnd.value,
        is_active: prmActive.value === "true"
      });
    }

    if (!saveTable("cpamsPromos", promos)) {
      return;
    }
    promoModal.close();
    renderPromos();
    showToast(targetId !== null ? "Promo code updated!" : "New promo code added!");
  });

  promoTableBody.addEventListener("click", function (event) {
    const editBtn = event.target.closest("[data-edit-promo]");
    if (editBtn) {
      openPromoModal(Number(editBtn.getAttribute("data-edit-promo")));
      return;
    }

    const toggleBtn = event.target.closest("[data-toggle-promo]");
    if (toggleBtn) {
      const id = Number(toggleBtn.getAttribute("data-toggle-promo"));
      const promos = getTable("cpamsPromos");
      for (let i = 0; i < promos.length; i++) {
        if (Number(promos[i].promo_id) === id) {
          promos[i].is_active = !promos[i].is_active;
          break;
        }
      }
      saveTable("cpamsPromos", promos);
      renderPromos();
      showToast("Promo status updated.");
    }
  });

  // ---------- 5. TAB 4: Insurance / HMO Manager ----------
  const insuranceTableBody = document.getElementById("insuranceTableBody");
  const insuranceModal = setupModal("insuranceModal", "closeInsuranceModal", "cancelInsuranceBtn");
  const insuranceModalTitle = document.getElementById("insuranceModalTitle");
  const insuranceForm = document.getElementById("insuranceForm");
  const editInsuranceId = document.getElementById("editInsuranceId");
  const insName = document.getElementById("insName");
  const insNote = document.getElementById("insNote");
  const insActive = document.getElementById("insActive");

  function renderInsurance() {
    const providers = getTable("cpamsInsurance");
    if (providers.length === 0) {
      insuranceTableBody.innerHTML = '<tr><td colspan="5" class="empty-state">No HMO providers listed.</td></tr>';
      return;
    }

    let html = "";
    for (let i = 0; i < providers.length; i++) {
      const p = providers[i];
      const statusText = p.is_active ? "Active" : "Inactive";
      const statusClass = p.is_active ? "status-completed" : "status-unpaid";
      let toggleControl = '<span class="muted-text">Default</span>';
      if (Number(p.insurance_id) !== 1) {
        const toggleLabel = p.is_active ? "Deactivate" : "Activate";
        toggleControl = '<button type="button" class="btn-sm" data-toggle-ins="' + p.insurance_id + '">' + toggleLabel + "</button>";
      }

      html +=
        "<tr>" +
          "<td>#" + p.insurance_id + "</td>" +
          "<td><strong>" + p.provider_name + "</strong></td>" +
          "<td>" + (p.coverage_note || "—") + "</td>" +
          '<td><span class="status-badge ' + statusClass + '">' + statusText + "</span></td>" +
          '<td class="actions-cell">' +
            '<button type="button" class="btn-sm" data-edit-ins="' + p.insurance_id + '">Edit</button>' +
            toggleControl +
          "</td>" +
        "</tr>";
    }
    insuranceTableBody.innerHTML = html;
  }

  function openInsuranceModal(insuranceId) {
    if (insuranceId) {
      const p = findById(getTable("cpamsInsurance"), "insurance_id", insuranceId);
      if (!p) return;
      insuranceModalTitle.textContent = "Edit HMO Provider #" + p.insurance_id;
      editInsuranceId.value = p.insurance_id;
      insName.value = p.provider_name;
      insNote.value = p.coverage_note || "";
      insActive.value = Number(p.insurance_id) === 1 ? "true" : (p.is_active ? "true" : "false");
      insActive.disabled = Number(p.insurance_id) === 1;
    } else {
      insuranceModalTitle.textContent = "Add HMO Provider";
      editInsuranceId.value = "";
      insName.value = "";
      insNote.value = "";
      insActive.value = "true";
      insActive.disabled = false;
    }
    insuranceModal.open();
  }

  document.getElementById("addInsuranceBtn").addEventListener("click", function () {
    openInsuranceModal(null);
  });

  insuranceForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const providers = getTable("cpamsInsurance");
    const targetId = editInsuranceId.value ? Number(editInsuranceId.value) : null;

    if (targetId !== null) {
      for (let i = 0; i < providers.length; i++) {
        if (Number(providers[i].insurance_id) === targetId) {
          providers[i].provider_name = insName.value.trim();
          providers[i].coverage_note = insNote.value.trim();
          providers[i].is_active = targetId === 1 ? true : (insActive.value === "true");
          break;
        }
      }
    } else {
      providers.push({
        insurance_id: getNextId(providers, "insurance_id"),
        provider_name: insName.value.trim(),
        coverage_note: insNote.value.trim(),
        is_active: insActive.value === "true"
      });
    }

    if (!saveTable("cpamsInsurance", providers)) {
      return;
    }
    insuranceModal.close();
    renderInsurance();
    showToast(targetId !== null ? "HMO provider updated!" : "HMO provider added!");
  });

  insuranceTableBody.addEventListener("click", function (event) {
    const editBtn = event.target.closest("[data-edit-ins]");
    if (editBtn) {
      openInsuranceModal(Number(editBtn.getAttribute("data-edit-ins")));
      return;
    }

    const toggleBtn = event.target.closest("[data-toggle-ins]");
    if (toggleBtn) {
      const id = Number(toggleBtn.getAttribute("data-toggle-ins"));
      if (id === 1) {
        showToast("The default None / Self Pay option cannot be deactivated.");
        return;
      }
      const providers = getTable("cpamsInsurance");
      for (let i = 0; i < providers.length; i++) {
        if (Number(providers[i].insurance_id) === id) {
          providers[i].is_active = !providers[i].is_active;
          break;
        }
      }
      saveTable("cpamsInsurance", providers);
      renderInsurance();
      showToast("HMO status updated.");
    }
  });

  // ---------- 6. TAB 5: Maintenance Mode & Backup Tools ----------
  const maintenanceForm = document.getElementById("maintenanceForm");
  const maintModeCheck = document.getElementById("maintModeCheck");
  const maintBlockCashierCheck = document.getElementById("maintBlockCashierCheck");
  const maintMessage = document.getElementById("maintMessage");
  const maintUntil = document.getElementById("maintUntil");
  const backupStatus = document.getElementById("backupStatus");
  const exportBackupBtn = document.getElementById("exportBackupBtn");
  const importBackupInput = document.getElementById("importBackupInput");
  const importBackupBtn = document.getElementById("importBackupBtn");
  const resetDemoBtn = document.getElementById("resetDemoBtn");

  function loadMaintenanceTab() {
    const settings = getSettings();
    maintModeCheck.checked = Boolean(settings.maintenance_mode);
    maintBlockCashierCheck.checked = Boolean(settings.maintenance_block_cashier);
    maintMessage.value = settings.maintenance_message || DEFAULT_SETTINGS.maintenance_message;
    maintUntil.value = settings.maintenance_until || "";
  }

  maintenanceForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const settings = getSettings();
    settings.maintenance_mode = maintModeCheck.checked;
    settings.maintenance_block_cashier = maintBlockCashierCheck.checked;
    settings.maintenance_message = maintMessage.value.trim() || DEFAULT_SETTINGS.maintenance_message;
    settings.maintenance_until = maintUntil.value.trim();

    if (!saveSettings(settings)) {
      return;
    }

    // Update the top amber bar immediately
    syncMaintenanceAmberBar(currentUser);
    if (settings.maintenance_mode) {
      showToast("Maintenance Mode is now ON.");
    } else {
      showToast("Maintenance Mode turned OFF.");
    }
  });

  function showBackupError(msg) {
    backupStatus.textContent = msg;
    backupStatus.classList.remove("hidden");
  }

  function hideBackupError() {
    backupStatus.textContent = "";
    backupStatus.classList.add("hidden");
  }

  // Export all cpams* tables + cpamsSettings as cpams_backup.json
  exportBackupBtn.addEventListener("click", function () {
    hideBackupError();
    const backup = {
      exported_at: new Date().toISOString(),
      cpamsSettings: getSettings()
    };
    for (let i = 0; i < CPAMS_TABLE_KEYS.length; i++) {
      const key = CPAMS_TABLE_KEYS[i];
      backup[key] = getTable(key);
    }

    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "cpams_backup.json";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast("Downloaded cpams_backup.json!");
  });

  // Import and validate backup JSON before overwriting localStorage
  importBackupBtn.addEventListener("click", function () {
    hideBackupError();
    const file = importBackupInput.files[0];
    if (!file) {
      showBackupError("Please select a cpams_backup.json file first.");
      return;
    }

    const reader = new FileReader();
    reader.onload = function (event) {
      let data = null;
      try {
        data = JSON.parse(event.target.result);
      } catch (err) {
        showBackupError("Invalid JSON file. Could not parse backup contents.");
        return;
      }

      if (!data || typeof data !== "object" || Array.isArray(data)) {
        showBackupError("Backup JSON must be an object containing cpams* keys.");
        return;
      }

      // Require all 6 core cpams* tables as arrays
      const requiredKeys = [
        "cpamsUsers",
        "cpamsDoctors",
        "cpamsServices",
        "cpamsPatients",
        "cpamsAppointments",
        "cpamsBilling"
      ];
      for (let i = 0; i < requiredKeys.length; i++) {
        if (!Array.isArray(data[requiredKeys[i]])) {
          showBackupError('Backup file is missing valid array key "' + requiredKeys[i] + '".');
          return;
        }
      }

      // Verify any optional cpams* table key included is also an array
      for (let i = 0; i < CPAMS_TABLE_KEYS.length; i++) {
        const key = CPAMS_TABLE_KEYS[i];
        if (data[key] !== undefined && !Array.isArray(data[key])) {
          showBackupError('Key "' + key + '" must be an array.');
          return;
        }
      }

      if (
        data.cpamsSettings !== undefined &&
        (typeof data.cpamsSettings !== "object" || data.cpamsSettings === null || Array.isArray(data.cpamsSettings))
      ) {
        showBackupError('Key "cpamsSettings" must be a valid object.');
        return;
      }

      // Ensure at least one active Admin remains so the user cannot lock themselves out
      let activeAdmin = null;
      for (let i = 0; i < data.cpamsUsers.length; i++) {
        const u = data.cpamsUsers[i];
        if (u && u.role === "Admin" && u.status !== "Inactive") {
          activeAdmin = u;
          break;
        }
      }
      if (!activeAdmin) {
        showBackupError("Backup must include at least one active Admin account.");
        return;
      }

      // Snapshot previous localStorage values so we can roll back on quota error
      const snapshot = {};
      for (let i = 0; i < CPAMS_TABLE_KEYS.length; i++) {
        snapshot[CPAMS_TABLE_KEYS[i]] = localStorage.getItem(CPAMS_TABLE_KEYS[i]);
      }
      snapshot.cpamsSettings = localStorage.getItem("cpamsSettings");

      try {
        for (let i = 0; i < CPAMS_TABLE_KEYS.length; i++) {
          const key = CPAMS_TABLE_KEYS[i];
          if (data[key] !== undefined) {
            localStorage.setItem(key, JSON.stringify(data[key]));
          }
        }
        if (data.cpamsSettings !== undefined) {
          localStorage.setItem("cpamsSettings", JSON.stringify(data.cpamsSettings));
        }
      } catch (err) {
        // Roll back snapshot
        const snapKeys = Object.keys(snapshot);
        for (let i = 0; i < snapKeys.length; i++) {
          const k = snapKeys[i];
          if (snapshot[k] === null) {
            localStorage.removeItem(k);
          } else {
            localStorage.setItem(k, snapshot[k]);
          }
        }
        showBackupError("Import failed because browser storage is full. Previous data was kept.");
        return;
      }

      initClinicData();
      localStorage.setItem("cpamsCurrentUser", JSON.stringify(activeAdmin));
      showToast("Backup restored! Reloading...");
      setTimeout(function () {
        window.location.reload();
      }, 700);
    };

    reader.onerror = function () {
      showBackupError("Failed to read the selected backup file.");
    };
    reader.readAsText(file);
  });

  // Reset Demo Data (clears cpams* AND legacy clinic* keys)
  resetDemoBtn.addEventListener("click", function () {
    if (!confirm("Reset all clinic data back to the default laboratory demo records? This cannot be undone.")) {
      return;
    }

    resetClinicDemoData();
    // Keep Admin signed in cleanly on the freshly reset database
    const freshUsers = getTable("cpamsUsers");
    if (freshUsers.length > 0) {
      localStorage.setItem("cpamsCurrentUser", JSON.stringify(freshUsers[0]));
    }
    showToast("Demo data restored! Reloading...");
    setTimeout(function () {
      window.location.reload();
    }, 600);
  });

  // Initial Load of All Tabs
  loadHoursTab();
  renderHolidays();
  renderDiscounts();
  renderPromos();
  renderInsurance();
  loadMaintenanceTab();
}
