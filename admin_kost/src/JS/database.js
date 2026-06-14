/**
 * ThohaKost.ID Database Management System
 * Built on top of LocalStorage to act as a centralized, robust relational database mock.
 */

(function () {
    // 1. Core Config & Seed Data
    const SEED_USERS = [
        { username: "Thoha", password: "12345", name: "Admin ThohaKost", role: "admin" }
    ];

    const SEED_ROOMS = [
        { no: "Kamar 1", tipe: "Standar", harga: 1200000, status: "Kosong" },
        { no: "Kamar 2", tipe: "Standar", harga: 1200000, status: "Terisi" },
        { no: "Kamar 3", tipe: "Standar", harga: 1200000, status: "Kosong" },
        { no: "Kamar 4", tipe: "Standar", harga: 1200000, status: "Terisi" },
        { no: "Kamar 5", tipe: "Standar", harga: 1200000, status: "Terisi" },
        { no: "Kamar 6", tipe: "Standar", harga: 1200000, status: "Kosong" },
        { no: "Kamar 7", tipe: "Standar", harga: 1200000, status: "Kosong" },
        { no: "Kamar 8", tipe: "Standar", harga: 1200000, status: "Kosong" },
        { no: "Kamar 9", tipe: "Standar", harga: 1200000, status: "Kosong" },
        { no: "Kamar 10", tipe: "Standar", harga: 1200000, status: "Kosong" },
        { no: "Kamar 11", tipe: "Standar", harga: 1200000, status: "Kosong" },
        { no: "Kamar 12", tipe: "Standar", harga: 1200000, status: "Kosong" },
        { no: "Kamar 13", tipe: "Standar", harga: 1200000, status: "Kosong" },
        { no: "Kamar 14", tipe: "Standar", harga: 1200000, status: "Kosong" },
        { no: "Kamar 15", tipe: "Standar", harga: 1200000, status: "Kosong" },
        { no: "Kamar 16", tipe: "Standar", harga: 1200000, status: "Kosong" },
        { no: "Kamar 17", tipe: "Standar", harga: 1200000, status: "Kosong" },
        { no: "Kamar 18", tipe: "Standar", harga: 1200000, status: "Kosong" },
        { no: "Kamar 19", tipe: "Standar", harga: 1200000, status: "Kosong" },
        { no: "Kamar 20", tipe: "Standar", harga: 1200000, status: "Kosong" }
    ];

    const SEED_TENANTS = [
        { nama: "Budi Santoso", kamar: "Kamar 2", wa: "0812-3456-7890", tgl: "2025-01-15", status: "Aktif" },
        { nama: "Dewi Sartika", kamar: "Kamar 4", wa: "0898-7654-3210", tgl: "2025-02-01", status: "Aktif" },
        { nama: "Rian Hidayat", kamar: "Kamar 5", wa: "0856-9988-7766", tgl: "2025-03-15", status: "Aktif" }
    ];

    const SEED_PAYMENTS = [
        { nama: "Budi Santoso", kamar: "Kamar 2", bulan: "Juni 2026", tgl: "2026-06-02", jumlah: 1200000, status: "Lunas" },
        { nama: "Dewi Sartika", kamar: "Kamar 4", bulan: "Juni 2026", tgl: "2026-06-01", jumlah: 1200000, status: "Lunas" },
        { nama: "Rian Hidayat", kamar: "Kamar 5", bulan: "Mei 2026", tgl: "2026-05-28", jumlah: 1200000, status: "Belum" }
    ];

    // Database Keys
    const KEYS = {
        USERS: "kost_users",
        ROOMS: "kost_rooms",
        TENANTS: "kost_tenants",
        PAYMENTS: "kost_payments"
    };

    // Helper functions
    function loadData(key) {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : null;
    }

    function saveData(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    }

    // 2. Global Database Object definition
    const KostDB = {
        /**
         * Initialize the database and ensure all collections are seeded
         */
        init() {
            // Check if there is old seeded data (like Kamar 101 or VIP) and force reset to new standard
            const existingRooms = loadData(KEYS.ROOMS);
            const hasOldData = existingRooms && existingRooms.some(r => r.no.includes("101") || r.tipe === "VIP");
            
            if (hasOldData) {
                localStorage.removeItem(KEYS.USERS);
                localStorage.removeItem(KEYS.ROOMS);
                localStorage.removeItem(KEYS.TENANTS);
                localStorage.removeItem(KEYS.PAYMENTS);
            }

            if (!loadData(KEYS.USERS)) {
                saveData(KEYS.USERS, SEED_USERS);
            }
            if (!loadData(KEYS.ROOMS)) {
                saveData(KEYS.ROOMS, SEED_ROOMS);
            }
            if (!loadData(KEYS.TENANTS)) {
                saveData(KEYS.TENANTS, SEED_TENANTS);
            }
            if (!loadData(KEYS.PAYMENTS)) {
                saveData(KEYS.PAYMENTS, SEED_PAYMENTS);
            }
            console.log("KostDB initialized successfully.");
        },

        // --- USER & AUTHENTICATION API ---
        getUsers() {
            return loadData(KEYS.USERS) || [];
        },
        saveUsers(users) {
            saveData(KEYS.USERS, users);
        },
        authenticate(username, password) {
            const users = this.getUsers();
            const user = users.find(u => u.username.toLowerCase() === username.toLowerCase().trim() && u.password === password);
            return user ? { name: user.name, role: user.role } : null;
        },

        // --- ROOMS API ---
        getRooms() {
            return loadData(KEYS.ROOMS) || [];
        },
        saveRooms(rooms) {
            saveData(KEYS.ROOMS, rooms);
        },
        setRoomStatus(roomNo, status) {
            const rooms = this.getRooms();
            const updatedRooms = rooms.map(room => {
                if (room.no === roomNo) {
                    return { ...room, status: status };
                }
                return room;
            });
            this.saveRooms(updatedRooms);
        },

        // --- TENANTS API ---
        getTenants() {
            return loadData(KEYS.TENANTS) || [];
        },
        saveTenants(tenants) {
            saveData(KEYS.TENANTS, tenants);
        },

        // --- PAYMENTS API ---
        getPayments() {
            return loadData(KEYS.PAYMENTS) || [];
        },
        savePayments(payments) {
            saveData(KEYS.PAYMENTS, payments);
        }
    };

    // Auto init on script load
    KostDB.init();

    // Export to global scope
    window.KostDB = KostDB;
})();
