let demands = [];
let vendorOnline = true;
let vendorService = "";

function loadDemands() {

    const stored =
        localStorage.getItem("liveLocalDemands");

    if (stored) {
        demands = JSON.parse(stored);
    } else {
        demands = [];
    }

}

function loadVendorService() {

    vendorService =
        localStorage.getItem("vendorService") || "";

    const select =
        document.getElementById("serviceSelect");

    if (select) {

        select.value = vendorService;

        select.addEventListener("change", () => {

            vendorService = select.value;

            localStorage.setItem(
                "vendorService",
                vendorService
            );

            updateStats();
            renderOpportunities();
            updateEarnings();

        });

    }

}

function getSelectedDemand() {

    if (!vendorService) return null;

    return demands.find(
        d =>
        d.name.toLowerCase() ===
        vendorService.toLowerCase()
    );

}

function updateStats() {

    const demand =
        getSelectedDemand();

    const requests =
        demand ? demand.count : 0;

    const demandScore =
        requests * 5;

    const customersNearby =
        requests * 3;

    const revenueOpportunity =
        requests * 50;

    document.getElementById(
        "activeRequests"
    ).innerText = requests;

    document.getElementById(
        "demandScore"
    ).innerText = demandScore;

    document.getElementById(
        "customersNearby"
    ).innerText = customersNearby;

    document.getElementById(
        "earningPotential"
    ).innerText =
        "₹" + revenueOpportunity.toLocaleString();

}

function renderOpportunities() {

    const grid =
        document.getElementById(
            "opportunityGrid"
        );

    grid.innerHTML = "";

    if (!vendorService) {

        grid.innerHTML = `
            <div class="opportunity-card">
                <h3>Select Your Service</h3>
                <p>Choose a service from the dropdown above.</p>
            </div>
        `;

        return;
    }

    const demand =
        getSelectedDemand();

    if (!demand) {

        grid.innerHTML = `
            <div class="opportunity-card">
                <h3>${vendorService}</h3>
                <p>No demand detected yet.</p>
            </div>
        `;

        return;
    }

    let level = "low";
    let label = "Low";

    if (demand.count >= 20) {
        level = "high";
        label = "High";
    }
    else if (demand.count >= 10) {
        level = "medium";
        label = "Medium";
    }

    grid.innerHTML = `
        <div class="opportunity-card">

            <h3>${demand.name}</h3>

            <span class="opportunity-badge ${level}">
                ${label} Demand
            </span>

            <p>${demand.count} Requests</p>

            <p>
                Estimated Revenue:
                ₹${(demand.count * 50).toLocaleString()}
            </p>

            <button
                class="accept-btn"
                id="startServingBtn"
            >
                Start Serving
            </button>

        </div>
    `;

    document
        .getElementById(
            "startServingBtn"
        )
        .addEventListener(
            "click",
            () => {

                alert(
                    `You are now serving ${demand.name}.`
                );

            }
        );

}

function updateEarnings() {

    const demand =
        getSelectedDemand();

    const count =
        demand ? demand.count : 0;

    document.getElementById(
        "todayEarnings"
    ).innerText =
        "₹" + (count * 50).toLocaleString();

    document.getElementById(
        "weekEarnings"
    ).innerText =
        "₹" + (count * 300).toLocaleString();

    document.getElementById(
        "monthEarnings"
    ).innerText =
        "₹" + (count * 1200).toLocaleString();

}

function initStatusToggle() {

    const btn =
        document.getElementById("toggleStatusBtn");

    const status =
        document.getElementById("vendorStatus");

    if (!btn || !status) return;

    function render() {

        if (vendorOnline) {

            status.innerText = "Online";
            status.style.background = "#dcfce7";
            status.style.color = "#166534";

            btn.innerText = "Go Offline";
            btn.style.background = "#dc2626";
            btn.style.color = "white";

        } else {

            status.innerText = "Offline";
            status.style.background = "#fee2e2";
            status.style.color = "#b91c1c";

            btn.innerText = "Go Online";
            btn.style.background = "#16a34a";
            btn.style.color = "white";
        }
    }

    btn.addEventListener("click", () => {

        vendorOnline = !vendorOnline;
        render();

    });

    render();
}

function initBroadcast() {

    const btn =
        document.getElementById(
            "broadcastBtn"
        );

    if (!btn) return;

    btn.addEventListener(
        "click",
        () => {

            if (!vendorService) {

                alert(
                    "Please select your service first."
                );

                return;
            }

            alert(
                "availability broadcast sent successfully."
            );

        }
    );

}

document.addEventListener(
    "DOMContentLoaded",
    () => {

        loadDemands();

        loadVendorService();

        updateStats();

        renderOpportunities();

        updateEarnings();

        initStatusToggle();

        initBroadcast();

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