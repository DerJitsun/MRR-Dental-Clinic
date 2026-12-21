const currentUser = renderAppShell("services");

if (currentUser) {
  const isAdmin = currentUser.role === "Admin";

  const serviceSearch = document.getElementById("serviceSearch");
  const doctorFilter = document.getElementById("doctorFilter");
  const serviceActions = document.getElementById("serviceActions");
  const servicesPromoBanner = document.getElementById("servicesPromoBanner");
  const actionsColHead = document.getElementById("actionsColHead");
  const serviceTableBody = document.getElementById("serviceTableBody");

  const serviceModal = setupModal("serviceModal", "closeServiceModal", "cancelServiceBtn");
  const serviceModalTitle = document.getElementById("serviceModalTitle");
  const serviceForm = document.getElementById("serviceForm");
  const editServiceId = document.getElementById("editServiceId");
  const svcPhotoPreview = document.getElementById("svcPhotoPreview");
  const svcPhotoInput = document.getElementById("svcPhotoInput");
  const removeSvcPhotoBtn = document.getElementById("removeSvcPhotoBtn");
  const svcPhotoError = document.getElementById("svcPhotoError");
  const svcName = document.getElementById("svcName");
  const svcDesc = document.getElementById("svcDesc");
  const svcDoctorId = document.getElementById("svcDoctorId");
  const svcFee = document.getElementById("svcFee");

  let currentSvcPhotoData = "";

  const SVC_PLACEHOLDER_SVG =
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M9 3c-2.5 0-4.5 1.8-4.5 4.6 0 2.5 1.1 4.4 1.6 7.3.4 2.1 1.1 3.6 2.3 3.6 1.1 0 1.5-1.5 2-3.4.3-.9.8-1.4 1.6-1.4s1.3.5 1.6 1.4c.5 1.9.9 3.4 2 3.4 1.2 0 1.9-1.5 2.3-3.6.5-2.9 1.6-4.8 1.6-7.3C19.5 4.8 17.5 3 15 3c-1.5 0-2.4.7-3 .7S10.5 3 9 3z"/>' +
    '</svg>';

  // ---------- 1. Role-Specific Header Controls ----------
  if (isAdmin) {
    serviceActions.innerHTML = '<button type="button" id="addServiceBtn" class="btn-primary">+ Add Service</button>';
  } else if (currentUser.role === "Cashier") {
    serviceActions.innerHTML = '<span class="readonly-note">Read-Only Catalog</span>';
    actionsColHead.classList.add("hidden");
  } else {
    serviceActions.innerHTML =
      '<a href="../Doctors/doctors.html" class="btn-primary btn-link">Book via Find a Dentist</a>';
    actionsColHead.classList.add("hidden");
  }

  // ---------- 2. Populate Doctor Dropdowns ----------
  function populateDoctorSelects() {
    const doctors = getTable("cpamsDoctors");
    fillSelectOptions(svcDoctorId, doctors, "doctor_id", "full_name");

    let filterHtml = '<option value="All">All Specialists</option>';
    for (let i = 0; i < doctors.length; i++) {
      filterHtml += '<option value="' + doctors[i].doctor_id + '">' + doctors[i].full_name + "</option>";
    }
    doctorFilter.innerHTML = filterHtml;
  }

  // Show clinic-wide active promos above the Services table
  function renderClinicWidePromoBanner(activePromos) {
    const globalPromos = [];
    for (let i = 0; i < activePromos.length; i++) {
      if (activePromos[i].applicable_service_id === null || activePromos[i].applicable_service_id === "") {
        globalPromos.push(activePromos[i]);
      }
    }

    if (globalPromos.length === 0) {
      servicesPromoBanner.classList.add("hidden");
      return;
    }

    let html = '<strong>Clinic-Wide Active Promos (Applies to any service):</strong><div class="strip-promos-wrap">';
    for (let i = 0; i < globalPromos.length; i++) {
      const p = globalPromos[i];
      let valLabel = p.discount_value + "% off";
      if (p.discount_type === "Fixed") {
        valLabel = formatPeso(p.discount_value) + " off";
      }
      html +=
        '<span class="svc-promo-row">' +
          '<span class="promo-chip">' + p.promo_code + '</span>' +
          '<span>' + valLabel + '</span>' +
          '<button type="button" class="btn-copy-code" data-copy-code="' + p.promo_code + '">Copy Code</button>' +
        '</span>';
    }
    html += '</div>';
    servicesPromoBanner.innerHTML = html;
    servicesPromoBanner.classList.remove("hidden");
  }

  // ---------- 3. Render Services Table ----------
  function renderServices() {
    const services = getTable("cpamsServices");
    const doctors = getTable("cpamsDoctors");
    const activePromos = getActivePromosForDate(getTodayDate());
    const query = serviceSearch.value.trim().toLowerCase();
    const docFilterVal = doctorFilter.value;

    renderClinicWidePromoBanner(activePromos);

    let html = "";
    let visibleCount = 0;

    for (let i = 0; i < services.length; i++) {
      const s = services[i];
      if (docFilterVal !== "All" && Number(s.doctor_id) !== Number(docFilterVal)) {
        continue;
      }

      const doc = findById(doctors, "doctor_id", s.doctor_id);
      let doctorName = "Unassigned";
      if (doc) doctorName = doc.full_name;

      const searchText = (s.service_name + " " + s.description + " " + doctorName).toLowerCase();
      if (query && searchText.indexOf(query) === -1) {
        continue;
      }

      visibleCount++;

      // Service thumbnail photo or subtle placeholder
      let thumbHtml = '<div class="svc-thumb">' + SVC_PLACEHOLDER_SVG + "</div>";
      if (s.photo_data) {
        thumbHtml = '<div class="svc-thumb"><img src="' + s.photo_data + '" alt="' + s.service_name + '"></div>';
      }

      // Specific active promos matching this service
      let promoCellHtml = "";
      for (let p = 0; p < activePromos.length; p++) {
        const promo = activePromos[p];
        if (
          promo.applicable_service_id !== null &&
          promo.applicable_service_id !== "" &&
          Number(promo.applicable_service_id) === Number(s.service_id)
        ) {
          let label = promo.discount_value + "% off";
          if (promo.discount_type === "Fixed") {
            label = formatPeso(promo.discount_value) + " off";
          }
          promoCellHtml +=
            '<div class="svc-promo-row">' +
              '<span class="promo-chip">' + promo.promo_code + '</span>' +
              '<button type="button" class="btn-copy-code" data-copy-code="' + promo.promo_code + '">Copy</button>' +
              '<span class="sub-note" style="margin-top:0;">' + label + '</span>' +
            '</div>';
        }
      }

      if (!promoCellHtml) {
        promoCellHtml = '<span class="muted-text">—</span>';
      } else {
        promoCellHtml = '<div class="svc-promo-list">' + promoCellHtml + "</div>";
      }

      html +=
        "<tr>" +
          "<td>#" + s.service_id + "</td>" +
          "<td>" + thumbHtml + "</td>" +
          "<td><strong>" + s.service_name + "</strong></td>" +
          "<td>" + s.description + "</td>" +
          "<td>" + promoCellHtml + "</td>" +
          '<td><span class="doc-pill">' + doctorName + "</span></td>" +
          '<td class="fee-cell">' + formatPeso(s.standard_fee) + "</td>";

      if (isAdmin) {
        html +=
          '<td class="actions-cell">' +
            '<button type="button" class="btn-sm" data-edit-svc="' + s.service_id + '">Edit</button>' +
            '<button type="button" class="btn-sm btn-danger" data-delete-svc="' + s.service_id + '">Delete</button>' +
          "</td>";
      }

      html += "</tr>";
    }

    if (visibleCount === 0) {
      let colCount = 7;
      if (isAdmin) colCount = 8;
      serviceTableBody.innerHTML =
        '<tr><td colspan="' + colCount + '" class="empty-state">No services match your search.</td></tr>';
      return;
    }

    serviceTableBody.innerHTML = html;
  }

  // ---------- 4. Admin Service Photo Preview & Modal ----------
  function renderSvcPhotoPreview() {
    if (currentSvcPhotoData) {
      svcPhotoPreview.innerHTML = '<img src="' + currentSvcPhotoData + '" alt="Service preview">';
    } else {
      svcPhotoPreview.innerHTML = SVC_PLACEHOLDER_SVG;
    }
  }

  svcPhotoInput.addEventListener("change", function () {
    svcPhotoError.classList.add("hidden");
    const file = svcPhotoInput.files[0];
    if (!file) return;

    readImageFileAsDataUrl(
      file,
      function (dataUrl) {
        currentSvcPhotoData = dataUrl;
        renderSvcPhotoPreview();
      },
      function (errorMsg) {
        svcPhotoError.textContent = errorMsg;
        svcPhotoError.classList.remove("hidden");
        svcPhotoInput.value = "";
      }
    );
  });

  removeSvcPhotoBtn.addEventListener("click", function () {
    currentSvcPhotoData = "";
    svcPhotoInput.value = "";
    svcPhotoError.classList.add("hidden");
    renderSvcPhotoPreview();
  });

  function openServiceModal(serviceId) {
    if (!isAdmin) return;
    svcPhotoInput.value = "";
    svcPhotoError.classList.add("hidden");

    if (serviceId) {
      const s = findById(getTable("cpamsServices"), "service_id", serviceId);
      if (!s) return;
      serviceModalTitle.textContent = "Edit Service #" + s.service_id;
      editServiceId.value = s.service_id;
      svcName.value = s.service_name;
      svcDesc.value = s.description;
      svcDoctorId.value = s.doctor_id;
      svcFee.value = s.standard_fee;
      currentSvcPhotoData = s.photo_data || "";
    } else {
      serviceModalTitle.textContent = "Add Dental Service";
      editServiceId.value = "";
      svcName.value = "";
      svcDesc.value = "";
      svcFee.value = 1000;
      currentSvcPhotoData = "";
    }

    renderSvcPhotoPreview();
    serviceModal.open();
  }

  const addServiceBtn = document.getElementById("addServiceBtn");
  if (addServiceBtn) {
    addServiceBtn.addEventListener("click", function () {
      openServiceModal(null);
    });
  }

  serviceForm.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!isAdmin) return;

    const services = getTable("cpamsServices");

    if (editServiceId.value) {
      const targetId = Number(editServiceId.value);
      for (let i = 0; i < services.length; i++) {
        if (Number(services[i].service_id) === targetId) {
          services[i].service_name = svcName.value.trim();
          services[i].description = svcDesc.value.trim();
          services[i].doctor_id = Number(svcDoctorId.value);
          services[i].standard_fee = Number(svcFee.value);
          services[i].photo_data = currentSvcPhotoData;
          break;
        }
      }
    } else {
      services.push({
        service_id: getNextId(services, "service_id"),
        doctor_id: Number(svcDoctorId.value),
        service_name: svcName.value.trim(),
        description: svcDesc.value.trim(),
        standard_fee: Number(svcFee.value),
        photo_data: currentSvcPhotoData
      });
    }

    if (!saveTable("cpamsServices", services)) {
      return;
    }

    serviceModal.close();
    renderServices();
    if (editServiceId.value) {
      showToast("Service updated!");
    } else {
      showToast("New service added!");
    }
  });

  // Handle Copy Code buttons anywhere on the Services page
  servicesPromoBanner.addEventListener("click", function (event) {
    const copyBtn = event.target.closest("[data-copy-code]");
    if (copyBtn) {
      copyTextToClipboard(copyBtn.getAttribute("data-copy-code"));
    }
  });

  serviceTableBody.addEventListener("click", function (event) {
    const copyBtn = event.target.closest("[data-copy-code]");
    if (copyBtn) {
      copyTextToClipboard(copyBtn.getAttribute("data-copy-code"));
      return;
    }

    if (!isAdmin) return;

    const editBtn = event.target.closest("[data-edit-svc]");
    if (editBtn) {
      openServiceModal(Number(editBtn.getAttribute("data-edit-svc")));
      return;
    }

    const deleteBtn = event.target.closest("[data-delete-svc]");
    if (deleteBtn) {
      const svcId = Number(deleteBtn.getAttribute("data-delete-svc"));
      if (!confirm("Delete service #" + svcId + "?")) return;

      deleteById("cpamsServices", "service_id", svcId);
      renderServices();
      showToast("Service deleted.");
    }
  });

  populateDoctorSelects();
  serviceSearch.addEventListener("input", renderServices);
  doctorFilter.addEventListener("change", renderServices);
  renderServices();
}
