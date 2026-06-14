document.addEventListener("DOMContentLoaded", () => {
    // 1. Load Data
    let tenants = KostDB.getTenants();
    let rooms = KostDB.getRooms();

    // Elements
    const penghuniTableBody = document.getElementById("penghuniTableBody");
    const modalPenghuni = document.getElementById("modalPenghuni");
    const confirmModal = document.getElementById("confirmModal");
    const formPenghuni = document.getElementById("formPenghuni");
    const modalPenghuniTitle = document.getElementById("modalPenghuniTitle");
    const searchInput = document.querySelector(".search-wrapper input");
    
    // Form Inputs
    const penghuniIndexInput = document.getElementById("penghuniIndex");
    const namaPenghuniInput = document.getElementById("namaPenghuni");
    const noKamarPenghuniSelect = document.getElementById("noKamarPenghuni");
    const waPenghuniInput = document.getElementById("waPenghuni");
    const tglPenghuniInput = document.getElementById("tglPenghuni");
    const statusPenghuniSelect = document.getElementById("statusPenghuni");

    // Modal Triggers
    const btnTambahPenghuni = document.getElementById("btnTambahPenghuni");
    const btnClosePenghuniModal = document.getElementById("btnClosePenghuniModal");
    const btnCancelPenghuniModal = document.getElementById("btnCancelPenghuniModal");
    const btnCloseConfirmModal = document.getElementById("btnCloseConfirmModal");
    const btnCancelConfirmModal = document.getElementById("btnCancelConfirmModal");
    const btnConfirmDelete = document.getElementById("btnConfirmDelete");

    let deleteIndex = null;

    // Helper functions to format date
    function formatDateIndo(dateStr) {
        if (!dateStr) return "-";
        const parts = dateStr.split("-");
        if (parts.length !== 3) return dateStr;
        const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
        return `${parts[2]} ${months[parseInt(parts[1]) - 1]} ${parts[0]}`;
    }

    // 2. Populate Rooms Dropdown
    function populateRoomsDropdown(currentRoom = "") {
        noKamarPenghuniSelect.innerHTML = "";
        
        // Add empty or default prompt option
        const promptOpt = document.createElement("option");
        promptOpt.value = "";
        promptOpt.textContent = "-- Pilih Kamar --";
        noKamarPenghuniSelect.appendChild(promptOpt);

        rooms.forEach(room => {
            // Show only vacant rooms OR the room currently assigned to the tenant being edited
            if (room.status === "Kosong" || room.no === currentRoom) {
                const opt = document.createElement("option");
                opt.value = room.no;
                opt.textContent = `${room.no} (${room.tipe} - Rp ${room.harga.toLocaleString("id-ID")})`;
                noKamarPenghuniSelect.appendChild(opt);
            }
        });
    }

    // 3. Render Tenants Table
    function renderTenants(filterText = "") {
        penghuniTableBody.innerHTML = "";
        
        let counter = 1;
        tenants.forEach((tenant, index) => {
            if (filterText && !tenant.nama.toLowerCase().includes(filterText.toLowerCase()) && !tenant.kamar.toLowerCase().includes(filterText.toLowerCase())) {
                return;
            }

            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td>${counter++}</td>
                <td><strong>${tenant.nama}</strong></td>
                <td>${tenant.kamar}</td>
                <td>${tenant.wa}</td>
                <td>${formatDateIndo(tenant.tgl)}</td>
                <td><span class="status-badge-mockup ${tenant.status === "Aktif" ? "success" : "processing"}">${tenant.status}</span></td>
                <td>
                    <button class="btn-wish-mockup btn-edit" data-index="${index}" style="background-color: #f39c12; padding: 4px 10px; font-size: 0.75rem; border: none; margin-right: 5px;">Edit</button>
                    <button class="btn-wish-mockup btn-delete" data-index="${index}" style="background-color: #e74c3c; padding: 4px 10px; font-size: 0.75rem; border: none;">Hapus</button>
                </td>
            `;
            penghuniTableBody.appendChild(tr);
        });

        // Add Event Listeners for action buttons
        document.querySelectorAll(".btn-edit").forEach(btn => {
            btn.addEventListener("click", (e) => {
                const idx = e.target.getAttribute("data-index");
                openEditModal(idx);
            });
        });

        document.querySelectorAll(".btn-delete").forEach(btn => {
            btn.addEventListener("click", (e) => {
                const idx = e.target.getAttribute("data-index");
                openDeleteConfirm(idx);
            });
        });
    }

    // 4. Modal open/close logic
    function openAddModal() {
        formPenghuni.reset();
        penghuniIndexInput.value = "";
        populateRoomsDropdown();
        modalPenghuniTitle.textContent = "Tambah Penghuni";
        modalPenghuni.classList.add("show");
    }

    function openEditModal(idx) {
        const tenant = tenants[idx];
        penghuniIndexInput.value = idx;
        namaPenghuniInput.value = tenant.nama;
        populateRoomsDropdown(tenant.kamar);
        noKamarPenghuniSelect.value = tenant.kamar;
        waPenghuniInput.value = tenant.wa;
        tglPenghuniInput.value = tenant.tgl;
        statusPenghuniSelect.value = tenant.status;
        modalPenghuniTitle.textContent = "Edit Penghuni";
        modalPenghuni.classList.add("show");
    }

    function closePenghuniModal() {
        modalPenghuni.classList.remove("show");
    }

    function openDeleteConfirm(idx) {
        deleteIndex = idx;
        confirmModal.classList.add("show");
    }

    function closeConfirmModal() {
        confirmModal.classList.remove("show");
        deleteIndex = null;
    }

    // 5. Update Room Status (Mark Occupied/Vacant)
    function setRoomStatus(roomNo, status) {
        KostDB.setRoomStatus(roomNo, status);
        rooms = KostDB.getRooms();
    }

    // 6. Form Submit Handler (Create and Update)
    formPenghuni.addEventListener("submit", (e) => {
        e.preventDefault();
        
        const idx = penghuniIndexInput.value;
        const oldRoom = idx !== "" ? tenants[idx].kamar : null;
        const newRoom = noKamarPenghuniSelect.value;
        const isCurrentlyActive = statusPenghuniSelect.value === "Aktif";

        const tenantData = {
            nama: namaPenghuniInput.value.trim(),
            kamar: newRoom,
            wa: waPenghuniInput.value.trim(),
            tgl: tglPenghuniInput.value,
            status: statusPenghuniSelect.value
        };

        if (idx === "") {
            // CREATE tenant
            tenants.push(tenantData);
            
            // Mark the new room as occupied if tenant is Active
            if (isCurrentlyActive) {
                setRoomStatus(newRoom, "Terisi");
            }
        } else {
            // UPDATE tenant
            const oldTenant = tenants[idx];
            tenants[idx] = tenantData;

            // Handle room change sync
            if (oldRoom !== newRoom) {
                // Set old room to vacant
                setRoomStatus(oldRoom, "Kosong");
                // Set new room to occupied if tenant is Active
                if (isCurrentlyActive) {
                    setRoomStatus(newRoom, "Terisi");
                }
            } else {
                // If room is same but status changed to Keluar
                if (oldTenant.status === "Aktif" && !isCurrentlyActive) {
                    setRoomStatus(newRoom, "Kosong");
                } else if (oldTenant.status === "Keluar" && isCurrentlyActive) {
                    setRoomStatus(newRoom, "Terisi");
                }
            }
        }

        KostDB.saveTenants(tenants);
        closePenghuniModal();
        renderTenants();
    });

    // 7. Confirm Delete Action
    btnConfirmDelete.addEventListener("click", () => {
        if (deleteIndex !== null) {
            const tenant = tenants[deleteIndex];
            
            // Set their room back to vacant
            setRoomStatus(tenant.kamar, "Kosong");

            tenants.splice(deleteIndex, 1);
            KostDB.saveTenants(tenants);
            closeConfirmModal();
            renderTenants();
        }
    });

    // Event Listeners
    btnTambahPenghuni.addEventListener("click", openAddModal);
    btnClosePenghuniModal.addEventListener("click", closePenghuniModal);
    btnCancelPenghuniModal.addEventListener("click", closePenghuniModal);
    btnCloseConfirmModal.addEventListener("click", closeConfirmModal);
    btnCancelConfirmModal.addEventListener("click", closeConfirmModal);

    // Live Search Filter
    if (searchInput) {
        searchInput.addEventListener("input", (e) => {
            renderTenants(e.target.value);
        });
    }

    // Init Render
    renderTenants();
});
