document.addEventListener("DOMContentLoaded", () => {
    // 1. Initial State & Load Data
    let rooms = KostDB.getRooms();

    // Elements
    const kamarTableBody = document.getElementById("kamarTableBody");
    const modalKamar = document.getElementById("modalKamar");
    const confirmModal = document.getElementById("confirmModal");
    const formKamar = document.getElementById("formKamar");
    const modalKamarTitle = document.getElementById("modalKamarTitle");
    const searchInput = document.querySelector(".search-wrapper input");
    
    // Form Inputs
    const kamarIndexInput = document.getElementById("kamarIndex");
    const noKamarInput = document.getElementById("noKamar");
    const tipeKamarInput = document.getElementById("tipeKamar");
    const hargaKamarInput = document.getElementById("hargaKamar");
    const statusKamarInput = document.getElementById("statusKamar");

    // Modal Triggers
    const btnTambahKamar = document.getElementById("btnTambahKamar");
    const btnCloseKamarModal = document.getElementById("btnCloseKamarModal");
    const btnCancelKamarModal = document.getElementById("btnCancelKamarModal");
    const btnCloseConfirmModal = document.getElementById("btnCloseConfirmModal");
    const btnCancelConfirmModal = document.getElementById("btnCancelConfirmModal");
    const btnConfirmDelete = document.getElementById("btnConfirmDelete");

    let deleteIndex = null;

    // Helper functions to format currency
    function formatRupiah(num) {
        return "Rp " + Number(num).toLocaleString("id-ID");
    }

    // 2. Render Rooms Table
    function renderRooms(filterText = "") {
        kamarTableBody.innerHTML = "";
        
        let counter = 1;
        rooms.forEach((room, index) => {
            if (filterText && !room.no.toLowerCase().includes(filterText.toLowerCase()) && !room.tipe.toLowerCase().includes(filterText.toLowerCase())) {
                return;
            }

            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td>${counter++}</td>
                <td><strong>${room.no}</strong></td>
                <td>${room.tipe}</td>
                <td>${formatRupiah(room.harga)}</td>
                <td><span class="status-badge-mockup ${room.status === "Terisi" ? "success" : "processing"}">${room.status}</span></td>
                <td>
                    <button class="btn-wish-mockup btn-edit" data-index="${index}" style="background-color: #f39c12; padding: 4px 10px; font-size: 0.75rem; border: none; margin-right: 5px;">Edit</button>
                    <button class="btn-wish-mockup btn-delete" data-index="${index}" style="background-color: #e74c3c; padding: 4px 10px; font-size: 0.75rem; border: none;">Hapus</button>
                </td>
            `;
            kamarTableBody.appendChild(tr);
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

    // 3. Modal open/close logic
    function openAddModal() {
        formKamar.reset();
        kamarIndexInput.value = "";
        modalKamarTitle.textContent = "Tambah Kamar";
        modalKamar.classList.add("show");
    }

    function openEditModal(idx) {
        const room = rooms[idx];
        kamarIndexInput.value = idx;
        noKamarInput.value = room.no;
        tipeKamarInput.value = room.tipe;
        hargaKamarInput.value = room.harga;
        statusKamarInput.value = room.status;
        modalKamarTitle.textContent = "Edit Kamar";
        modalKamar.classList.add("show");
    }

    function closeKamarModal() {
        modalKamar.classList.remove("show");
    }

    function openDeleteConfirm(idx) {
        deleteIndex = idx;
        confirmModal.classList.add("show");
    }

    function closeConfirmModal() {
        confirmModal.classList.remove("show");
        deleteIndex = null;
    }

    // 4. Form Submit Handler (Create and Update)
    formKamar.addEventListener("submit", (e) => {
        e.preventDefault();
        
        const idx = kamarIndexInput.value;
        const roomData = {
            no: noKamarInput.value.trim(),
            tipe: tipeKamarInput.value,
            harga: parseInt(hargaKamarInput.value),
            status: statusKamarInput.value
        };

        if (idx === "") {
            // Add Room
            rooms.push(roomData);
        } else {
            // Update Room
            rooms[idx] = roomData;
        }

        KostDB.saveRooms(rooms);
        closeKamarModal();
        renderRooms();
    });

    // 5. Confirm Delete Action
    btnConfirmDelete.addEventListener("click", () => {
        if (deleteIndex !== null) {
            rooms.splice(deleteIndex, 1);
            KostDB.saveRooms(rooms);
            closeConfirmModal();
            renderRooms();
        }
    });

    // Event Listeners for triggers
    btnTambahKamar.addEventListener("click", openAddModal);
    btnCloseKamarModal.addEventListener("click", closeKamarModal);
    btnCancelKamarModal.addEventListener("click", closeKamarModal);
    btnCloseConfirmModal.addEventListener("click", closeConfirmModal);
    btnCancelConfirmModal.addEventListener("click", closeConfirmModal);

    // Live Search Filter
    if (searchInput) {
        searchInput.addEventListener("input", (e) => {
            renderRooms(e.target.value);
        });
    }

    // Init Render
    renderRooms();
});
