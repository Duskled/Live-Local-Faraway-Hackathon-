let notifications = [];

function generateNotifications() {

    notifications = [];

    const services =
        JSON.parse(
            localStorage.getItem("liveLocalServices")
        ) || [];

    const demands =
        JSON.parse(
            localStorage.getItem("liveLocalDemands")
        ) || [];

    services
        .filter(s => s.type === "fake")
        .slice(0, 8)
        .forEach((service, index) => {

            notifications.push({
                type: "service",
                icon: "📍",
                title: `${service.name} available nearby`,
                message: `${service.name} is currently active in your area.`,
                time: `${index + 1} min ago`
            });

        });

    demands.forEach((demand, index) => {

        notifications.push({
            type: "demand",
            icon: "📈",
            title: `Demand rising for ${demand.name}`,
            message: `${demand.count} people requested this service.`,
            time: `${index + 3} mins ago`
        });

        if (demand.count >= 20) {

            notifications.push({
                type: "alert",
                icon: "🚨",
                title: "High demand hotspot detected",
                message: `${demand.name} demand is extremely high.`,
                time: `${index + 2} mins ago`
            });

        }

    });

}

function updateStats() {

    document.getElementById("totalNotifications").innerText =
        notifications.length;

    document.getElementById("unreadNotifications").innerText =
        notifications.length;

    document.getElementById("demandAlerts").innerText =
        notifications.filter(
            n => n.type === "demand"
        ).length;

    document.getElementById("serviceAlerts").innerText =
        notifications.filter(
            n => n.type === "service"
        ).length;

}

function renderNotifications(filter = "all") {

    const container =
        document.getElementById("notificationList");

    if (!container) return;

    container.innerHTML = "";

    let filtered = notifications;

    if (filter !== "all") {

        filtered = notifications.filter(
            n => n.type === filter
        );

    }

    if (filtered.length === 0) {

        container.innerHTML = `
            <div class="notification-card">
                <div class="notification-content">
                    <h3>No notifications found</h3>
                    <p>Nothing to display right now.</p>
                </div>
            </div>
        `;

        return;
    }

    filtered.forEach(item => {

        const card = document.createElement("div");

        card.className =
            `notification-card ${item.type}`;

        card.innerHTML = `
            <div class="notification-left">
                <div class="notification-icon">
                    ${item.icon}
                </div>

                <div class="notification-content">
                    <h3>${item.title}</h3>
                    <p>${item.message}</p>
                </div>
            </div>

            <div class="notification-time">
                ${item.time}
            </div>
        `;

        container.appendChild(card);

    });

}

function initFilters() {

    const buttons =
        document.querySelectorAll(".filter-btn");

    buttons.forEach(btn => {

        btn.addEventListener("click", () => {

            buttons.forEach(b =>
                b.classList.remove("active")
            );

            btn.classList.add("active");

            renderNotifications(
                btn.dataset.filter
            );

        });

    });

}

document.addEventListener(
    "DOMContentLoaded",
    () => {

        generateNotifications();

        updateStats();

        renderNotifications("all");

        initFilters();

    }
);

const menuBtn = document.getElementById("menuBtn");
const sidebar = document.querySelector(".sidebar");

menuBtn.addEventListener("click", () => {
    sidebar.classList.toggle("open");
});

document.querySelectorAll(".nav-item").forEach(link => {
    link.addEventListener("click", () => {
        sidebar.classList.remove("open");
    });
});