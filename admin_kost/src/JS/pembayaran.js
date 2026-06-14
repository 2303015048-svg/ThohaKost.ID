document.addEventListener("DOMContentLoaded", () => {
    // 1. Load Data
    let payments = KostDB.getPayments();
    let tenants = KostDB.getTenants();

    // Elements
    const pembayaranTableBody = document.getElementById("pembayaranTableBody");
    const modalPembayaran = document.getElementById("modalPembayaran");
    const confirmModal = document.getElementById("confirmModal");
    const formPembayaran = document.getElementById("formPembayaran");
    const modalPembayaranTitle = document.getElementById("modalPembayaranTitle");
    const searchInput = document.querySelector(".search-wrapper input");

    // Form Inputs
    const pembayaranIndexInput = document.getElementById("pembayaranIndex");
    const namaPembayaranSelect = document.getElementById("namaPembayaran");
    const noKamarPembayaranInput = document.getElementById("noKamarPembayaran");
    const bulanPembayaranSelect = document.getElementById("bulanPembayaran");
    const tglPembayaranInput = document.getElementById("tglPembayaran");
    const jumlahPembayaranInput = document.getElementById("jumlahPembayaran");
    const statusPembayaranSelect = document.getElementById("statusPembayaran");

    // Modal Triggers
    const btnTambahPembayaran = document.getElementById("btnTambahPembayaran");
    const btnClosePembayaranModal = document.getElementById("btnClosePembayaranModal");
    const btnCancelPembayaranModal = document.getElementById("btnCancelPembayaranModal");
    const btnCloseConfirmModal = document.getElementById("btnCloseConfirmModal");
    const btnCancelConfirmModal = document.getElementById("btnCancelConfirmModal");
    const btnConfirmDelete = document.getElementById("btnConfirmDelete");

    let deleteIndex = null;

    // Helper functions to format currency
    function formatRupiah(num) {
        return "Rp " + Number(num).toLocaleString("id-ID");
    }

    // Helper function to format date
    function formatDateIndo(dateStr) {
        if (!dateStr) return "-";
        const parts = dateStr.split("-");
        if (parts.length !== 3) return dateStr;
        const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
        return `${parts[2]} ${months[parseInt(parts[1]) - 1]} ${parts[0]}`;
    }

    // 2. Populate Tenants Dropdown
    function populateTenantsDropdown() {
        namaPembayaranSelect.innerHTML = "";
        
        const promptOpt = document.createElement("option");
        promptOpt.value = "";
        promptOpt.textContent = "-- Pilih Penghuni --";
        namaPembayaranSelect.appendChild(promptOpt);

        tenants.forEach(tenant => {
            if (tenant.status === "Aktif") {
                const opt = document.createElement("option");
                opt.value = tenant.nama;
                opt.textContent = `${tenant.nama} (${tenant.kamar})`;
                namaPembayaranSelect.appendChild(opt);
            }
        });
    }

    // Auto fill Room field and rent amount when tenant is selected
    namaPembayaranSelect.addEventListener("change", (e) => {
        const tenantName = e.target.value;
        if (!tenantName) {
            noKamarPembayaranInput.value = "";
            jumlahPembayaranInput.value = "";
            return;
        }
        const tenantObj = tenants.find(t => t.nama === tenantName);
        if (tenantObj) {
            noKamarPembayaranInput.value = tenantObj.kamar;
            
            // Fetch room price to auto-fill the payment amount
            const rooms = KostDB.getRooms();
            const roomObj = rooms.find(r => r.no === tenantObj.kamar);
            if (roomObj) {
                jumlahPembayaranInput.value = roomObj.harga;
            } else {
                jumlahPembayaranInput.value = "";
            }
        } else {
            noKamarPembayaranInput.value = "";
            jumlahPembayaranInput.value = "";
        }
    });

    // 3. Render Payments Table
    function renderPayments(filterText = "") {
        pembayaranTableBody.innerHTML = "";
        
        let counter = 1;
        payments.forEach((payment, index) => {
            if (filterText && !payment.nama.toLowerCase().includes(filterText.toLowerCase()) && !payment.kamar.toLowerCase().includes(filterText.toLowerCase()) && !payment.bulan.toLowerCase().includes(filterText.toLowerCase())) {
                return;
            }

            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td>${counter++}</td>
                <td><strong>${payment.nama}</strong></td>
                <td>${payment.kamar}</td>
                <td>${payment.bulan}</td>
                <td>${formatDateIndo(payment.tgl)}</td>
                <td>${formatRupiah(payment.jumlah)}</td>
                <td><span class="status-badge-mockup ${payment.status === "Lunas" ? "success" : "processing"}">${payment.status}</span></td>
                <td>
                    <button class="btn-wish-mockup btn-edit" data-index="${index}" style="background-color: #f39c12; padding: 4px 10px; font-size: 0.75rem; border: none; margin-right: 5px;">Edit</button>
                    <button class="btn-wish-mockup btn-delete" data-index="${index}" style="background-color: #e74c3c; padding: 4px 10px; font-size: 0.75rem; border: none;">Hapus</button>
                </td>
            `;
            pembayaranTableBody.appendChild(tr);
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
        formPembayaran.reset();
        pembayaranIndexInput.value = "";
        noKamarPembayaranInput.value = "";
        populateTenantsDropdown();
        modalPembayaranTitle.textContent = "Catat Pembayaran";
        modalPembayaran.classList.add("show");
    }

    function openEditModal(idx) {
        const payment = payments[idx];
        pembayaranIndexInput.value = idx;
        
        populateTenantsDropdown();
        
        // Ensure the tenant exists in the dropdown (even if not active anymore)
        let hasTenant = Array.from(namaPembayaranSelect.options).some(opt => opt.value === payment.nama);
        if (!hasTenant) {
            const opt = document.createElement("option");
            opt.value = payment.nama;
            opt.textContent = `${payment.nama} (${payment.kamar})`;
            namaPembayaranSelect.appendChild(opt);
        }

        namaPembayaranSelect.value = payment.nama;
        noKamarPembayaranInput.value = payment.kamar;
        bulanPembayaranSelect.value = payment.bulan;
        tglPembayaranInput.value = payment.tgl;
        jumlahPembayaranInput.value = payment.jumlah;
        statusPembayaranSelect.value = payment.status;

        modalPembayaranTitle.textContent = "Edit Pembayaran";
        modalPembayaran.classList.add("show");
    }

    function closePembayaranModal() {
        modalPembayaran.classList.remove("show");
    }

    function openDeleteConfirm(idx) {
        deleteIndex = idx;
        confirmModal.classList.add("show");
    }

    function closeConfirmModal() {
        confirmModal.classList.remove("show");
        deleteIndex = null;
    }

    // 5. Form Submit Handler (Create and Update)
    formPembayaran.addEventListener("submit", (e) => {
        e.preventDefault();
        
        const idx = pembayaranIndexInput.value;
        const paymentData = {
            nama: namaPembayaranSelect.value,
            kamar: noKamarPembayaranInput.value,
            bulan: bulanPembayaranSelect.value,
            tgl: tglPembayaranInput.value,
            jumlah: parseInt(jumlahPembayaranInput.value),
            status: statusPembayaranSelect.value
        };

        if (idx === "") {
            // Add Payment
            payments.push(paymentData);
        } else {
            // Update Payment
            payments[idx] = paymentData;
        }

        KostDB.savePayments(payments);
        closePembayaranModal();
        renderPayments();
    });

    // 6. Confirm Delete Action
    btnConfirmDelete.addEventListener("click", () => {
        if (deleteIndex !== null) {
            payments.splice(deleteIndex, 1);
            KostDB.savePayments(payments);
            closeConfirmModal();
            renderPayments();
        }
    });

    // Event Listeners
    btnTambahPembayaran.addEventListener("click", openAddModal);
    btnClosePembayaranModal.addEventListener("click", closePembayaranModal);
    btnCancelPembayaranModal.addEventListener("click", closePembayaranModal);
    btnCloseConfirmModal.addEventListener("click", closeConfirmModal);
    btnCancelConfirmModal.addEventListener("click", closeConfirmModal);

    // Live Search Filter
    if (searchInput) {
        searchInput.addEventListener("input", (e) => {
            renderPayments(e.target.value);
        });
    }

    // Init Render
    renderPayments();
});
