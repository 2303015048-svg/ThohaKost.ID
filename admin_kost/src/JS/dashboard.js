document.addEventListener("DOMContentLoaded", () => {
    // Determine path resolution based on file location
    const isAtRoot = !window.location.pathname.includes("/src/Page/");
    const loginPath = isAtRoot ? "./src/Page/login.html" : "login.html";

    // 1. Sidebar Toggle on Mobile (Hamburger and Close buttons)
    const menuToggle = document.getElementById("menuToggle");
    const menuToggleMobile = document.getElementById("menuToggleMobile");
    const sidebar = document.querySelector(".sidebar");

    if (sidebar) {
        const toggleSidebar = (e) => {
            e.stopPropagation();
            sidebar.classList.toggle("show-sidebar");
        };

        if (menuToggle) menuToggle.addEventListener("click", toggleSidebar);
        if (menuToggleMobile) menuToggleMobile.addEventListener("click", toggleSidebar);

        // Close sidebar if clicked outside of it on mobile
        document.addEventListener("click", (e) => {
            if (window.innerWidth <= 768) {
                if (!sidebar.contains(e.target) && e.target !== menuToggle && e.target !== menuToggleMobile) {
                    sidebar.classList.remove("show-sidebar");
                }
            }
        });
    }

    // 2. Session Validation
    const userRole = localStorage.getItem("userRole");
    const userName = localStorage.getItem("userName");

    const isLoginPage = window.location.pathname.endsWith("login.html");
    const isPengunjungPage = window.location.pathname.endsWith("pengunjung.html");

    if (!userRole && !isLoginPage && !isPengunjungPage) {
        console.warn("Session not found, redirecting to login...");
        window.location.href = loginPath;
        return;
    }

    // 3. Adjust UI based on Role (Admin vs Guest)
    const header = document.querySelector(".header");
    if (header && userRole) {
        const userSection = document.createElement("div");
        userSection.style.display = "flex";
        userSection.style.alignItems = "center";
        userSection.style.gap = "10px";

        const roleBadge = document.createElement("span");
        roleBadge.textContent = userRole === "admin" ? "Admin" : "Pengunjung";
        roleBadge.style.padding = "4px 8px";
        roleBadge.style.borderRadius = "4px";
        roleBadge.style.fontSize = "0.8rem";
        roleBadge.style.fontWeight = "bold";
        roleBadge.style.color = "#white";
        roleBadge.style.backgroundColor = userRole === "admin" ? "var(--primary-color)" : "var(--text-grey)";
        roleBadge.style.color = "#fff";

        const nameSpan = document.createElement("span");
        nameSpan.textContent = userName || "User";
        nameSpan.style.fontWeight = "600";
        nameSpan.style.fontSize = "0.9rem";
        nameSpan.style.display = window.innerWidth <= 480 ? "none" : "inline"; // hide name on very small screens

        userSection.appendChild(roleBadge);
        userSection.appendChild(nameSpan);
        header.querySelector(".header-right").insertBefore(userSection, header.querySelector(".social-icons"));
    }

    // 4. Logout Handling
    const logoutBtn = document.getElementById("btnLogout") || document.querySelector(".ti-power-off")?.closest("a");
    if (logoutBtn) {
        logoutBtn.addEventListener("click", (e) => {
            e.preventDefault();
            localStorage.removeItem("userRole");
            localStorage.removeItem("userName");
            window.location.href = loginPath;
        });
    }

    // 5. Dynamic Calculations for root Dashboard (index.html)
    if (isAtRoot) {
        // Load data from KostDB
        let rooms = KostDB.getRooms();
        let tenants = KostDB.getTenants();
        let payments = KostDB.getPayments();

        // Calculate Room Stats
        const totalRooms = rooms.length;
        const activeTenants = tenants.filter(t => t.status === "Aktif").length;

        // Calculate Monthly Billing for Current Month (Juni 2026 in mock DB)
        const currentMonth = "Juni 2026";
        const monthlyBilling = payments
            .filter(p => p.bulan === currentMonth)
            .reduce((sum, p) => sum + p.jumlah, 0);

        // Update Stats UI elements
        const totalRoomsEl = document.getElementById("stat-total-rooms");
        if (totalRoomsEl) totalRoomsEl.textContent = totalRooms;

        const activeTenantsEl = document.getElementById("stat-active-tenants");
        if (activeTenantsEl) activeTenantsEl.textContent = activeTenants;

        const monthlyBillingEl = document.getElementById("stat-monthly-billing");
        if (monthlyBillingEl) {
            monthlyBillingEl.textContent = "Rp " + monthlyBilling.toLocaleString("id-ID");
        }

        // Render Recent Activity (latest 3 payments)
        const recentPaymentsTbody = document.getElementById("recent-payments-tbody");
        if (recentPaymentsTbody) {
            recentPaymentsTbody.innerHTML = "";

            // Sort payments by date descending and get top 3
            const sortedPayments = [...payments].sort((a, b) => new Date(b.tgl) - new Date(a.tgl)).slice(0, 3);

            if (sortedPayments.length === 0) {
                recentPaymentsTbody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-grey);">Tidak ada aktivitas terbaru</td></tr>`;
            } else {
                sortedPayments.forEach(p => {
                    const tr = document.createElement("tr");
                    tr.innerHTML = `
                        <td><strong>${p.nama}</strong></td>
                        <td>${formatDateIndo(p.tgl)}</td>
                        <td>${p.bulan}</td>
                        <td>${p.kamar}</td>
                        <td><span class="status-badge-mockup ${p.status === "Lunas" ? "success" : "processing"}">${p.status}</span></td>
                    `;
                    recentPaymentsTbody.appendChild(tr);
                });
            }
        }
    }

    // Helper function to format date
    function formatDateIndo(dateStr) {
        if (!dateStr) return "-";
        const parts = dateStr.split("-");
        if (parts.length !== 3) return dateStr;
        const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
        return `${parts[2]} ${months[parseInt(parts[1]) - 1]} ${parts[0]}`;
    }
});
