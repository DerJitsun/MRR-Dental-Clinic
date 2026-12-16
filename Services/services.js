const currentUser = renderAppShell("services");

if (currentUser) {
  const isAdmin = currentUser.role === "Admin";

  const serviceSearch = document.getElementById("serviceSearch");
  const doctorFilter = document.getElementById("doctorFilter");
  const serviceActions = document.getElementById("serviceActions");
  const actionsColHead = document.getElementById("actionsColHead");
  const serviceTableBody = document.getElementById("serviceTableBody");

  const serviceModal = setupModal("serviceModal", "closeServiceModal", "cancelServiceBtn");
  const serviceModalTitle = document.getElementById("serviceModalTitle");
  const serviceForm = document.getElementById("serviceForm");
  const editServiceId = document.getElementById("editServiceId");
  const svcName = document.getElementById("svcName");
  const svcDesc = document.getElementById("svcDesc");
  const svcDoctorId = document.getElementById("svcDoctorId");
  const svcFee = document.getElementById("svcFee");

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
    const doctors = getTable("clinicDoctors");
    fillSelectOptions(svcDoctorId, doctors, "doctor_id", "full_name");

    let filterHtml = '<option value="All">All Specialists</option>';
    for (let i = 0; i < doctors.length; i++) {
      filterHtml += '<option value="' + doctors[i].doctor_id + '">' + doctors[i].full_name + "</option>";
    }
    doctorFilter.innerHTML = filterHtml;
  }

  // ---------- 3. Render Services Table ----------
  function renderServices() {
    const services = getTable("clinicServices");
    const doctors = getTable("clinicDoctors");
    const query = serviceSearch.value.trim().toLowerCase();
    const docFilterVal = doctorFilter.value;

    let html = "";
    let visibleCount = 0;

    for (let i = 0; i < services.length; i++) {
      const s = services[i];
      if (docFilterVal !== "All" && s.doctor_id !== Number(docFilterVal)) {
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
      html +=
        "<tr>" +
          "<td>#" + s.service_id + "</td>" +
          "<td><strong>" + s.service_name + "</strong></td>" +
          "<td>" + s.description + "</td>" +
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
      let colCount = 5;
      if (isAdmin) colCount = 6;
      serviceTableBody.innerHTML =
        '<tr><td colspan="' + colCount + '" class="empty-state">No services match your search.</td></tr>';
      return;
    }

    serviceTableBody.innerHTML = html;
  }

  // ---------- 4. Admin Add / Edit / Delete Services ----------
  function openServiceModal(serviceId) {
    if (!isAdmin) return;

    if (serviceId) {
      const s = findById(getTable("clinicServices"), "service_id", serviceId);
      if (!s) return;
      serviceModalTitle.textContent = "Edit Service #" + s.service_id;
      editServiceId.value = s.service_id;
      svcName.value = s.service_name;
      svcDesc.value = s.description;
      svcDoctorId.value = s.doctor_id;
      svcFee.value = s.standard_fee;
    } else {
      serviceModalTitle.textContent = "Add Dental Service";
      editServiceId.value = "";
      svcName.value = "";
      svcDesc.value = "";
      svcFee.value = 1000;
    }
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

    const services = getTable("clinicServices");

    if (editServiceId.value) {
      const targetId = Number(editServiceId.value);
      for (let i = 0; i < services.length; i++) {
        if (services[i].service_id === targetId) {
          services[i].service_name = svcName.value.trim();
          services[i].description = svcDesc.value.trim();
          services[i].doctor_id = Number(svcDoctorId.value);
          services[i].standard_fee = Number(svcFee.value);
          break;
        }
      }
      showToast("Service updated!");
    } else {
      services.push({
        service_id: getNextId(services, "service_id"),
        doctor_id: Number(svcDoctorId.value),
        service_name: svcName.value.trim(),
        description: svcDesc.value.trim(),
        standard_fee: Number(svcFee.value)
      });
      showToast("New service added!");
    }

    saveTable("clinicServices", services);
    serviceModal.close();
    renderServices();
  });

  serviceTableBody.addEventListener("click", function (event) {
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

      deleteById("clinicServices", "service_id", svcId);
      renderServices();
      showToast("Service deleted.");
    }
  });

  populateDoctorSelects();
  serviceSearch.addEventListener("input", renderServices);
  doctorFilter.addEventListener("change", renderServices);
  renderServices();
}
