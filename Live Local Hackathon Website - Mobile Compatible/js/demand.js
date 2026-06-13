let demands = [];
let availableServices = [];

function loadServices() {

    const stored =
        localStorage.getItem("liveLocalServices");

    if (!stored) return;

    try {

        const services = JSON.parse(stored);

        availableServices =
            [...new Set(
                services
            .filter(s => s.type === "fake")
            .map(s => s.name)
            )];

    } catch (err) {
        console.log(err);
    }
}

function loadDemands() {

    const saved =
        localStorage.getItem("liveLocalDemands");

    if (saved) {

        demands = JSON.parse(saved);

    } else {

        demands = [
            {
                name: "Vegetable Vendor",
                count: 27
            },
            {
                name: "Water Tanker",
                count: 19
            },
            {
                name: "Ice Cream Cart",
                count: 11
            }
        ];

        saveDemands();
    }

    renderAll();
}

function saveDemands() {

    localStorage.setItem(
        "liveLocalDemands",
        JSON.stringify(demands)
    );
}

function addDemand(name) {

    name = name.trim();

    if (!name) return;

    const existing =
        demands.find(
            d => d.name.toLowerCase() === name.toLowerCase()
        );

    if (existing) {

        existing.count++;

    } else {

        demands.push({
            name,
            count: 1
        });

    }

    saveDemands();
    renderAll();
}

function updateStats() {

    const totalRequests =
        demands.reduce((sum, d) => sum + d.count, 0);

    const activeDemands =
        demands.length;

    const hotspots =
        demands.filter(d => d.count >= 5).length;

    let topService = "-";

    if (demands.length) {

        topService =
            [...demands]
            .sort((a, b) => b.count - a.count)[0]
            .name;
    }

    document.getElementById("totalRequests").innerText =
        totalRequests;

    document.getElementById("activeDemands").innerText =
        activeDemands;

    document.getElementById("hotspots").innerText =
        hotspots;

    document.getElementById("topService").innerText =
        topService;
}

function renderRankings() {

    const container =
        document.getElementById("rankingList");

    container.innerHTML = "";

    const sorted =
        [...demands]
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

    sorted.forEach((item, index) => {

        const card =
            document.createElement("div");

        card.className = "ranking-item";

        card.innerHTML = `
            <div>
                <strong>${item.name}</strong>
            </div>

            <div class="rank-badge">
                #${index + 1} • ${item.count} requests
            </div>
        `;

        container.appendChild(card);

    });
}

function renderDemandCards() {

    const grid =
        document.getElementById("demandGrid");

    grid.innerHTML = "";

    const sorted =
        [...demands]
        .sort((a, b) => b.count - a.count);

    sorted.forEach(item => {

        const card =
            document.createElement("div");

        card.className = "demand-card";

        let trend = "Stable";

        if (item.count >= 20) {
            trend = "High Demand";
        }
        else if (item.count >= 10) {
            trend = "Growing";
        }

        card.innerHTML = `
            <h3>${item.name}</h3>

            <p>${trend}</p>

            <span class="demand-count">
                ${item.count} Requests
            </span>
        `;

        grid.appendChild(card);

    });
}

function renderAll() {

    updateStats();
    renderRankings();
    renderDemandCards();
}

function initSearch() {

    const input =
        document.getElementById("newDemandInput");

    const results =
        document.getElementById("searchResults");

    if (!input || !results) return;

    input.addEventListener("input", () => {

        const q =
            input.value.toLowerCase().trim();

        results.innerHTML = "";

        if (!q) return;

        const matches =
            availableServices.filter(name =>
                name.toLowerCase().includes(q)
            );

        matches.slice(0, 6).forEach(name => {

            const item =
                document.createElement("div");

            item.className = "search-item";
            item.innerText = name;

            item.onclick = () => {

                addDemand(name);

                input.value = "";
                results.innerHTML = "";
            };

            results.appendChild(item);
        });

    });

    document.addEventListener("click", (e) => {

        if (
            !results.contains(e.target) &&
            e.target !== input
        ) {
            results.innerHTML = "";
        }

    });
}

function initForm() {

    const btn =
        document.getElementById("addDemandBtn");

    const input =
        document.getElementById("newDemandInput");

    btn.addEventListener("click", () => {

    const service =
        availableServices.find(
            s =>
            s.toLowerCase() ===
            input.value.trim().toLowerCase()
        );

    if (service) {

        addDemand(service);

        input.value = "";

        const results =
            document.getElementById("searchResults");

        if (results)
            results.innerHTML = "";

    } else {

        alert("Service doesn't exist.");

    }
});

    input.addEventListener("keypress", (e) => {

        if (e.key !== "Enter") return;

        const service =
            availableServices.find(
                s =>
                s.toLowerCase() ===
                input.value.trim().toLowerCase()
            );

        if (service) {

            addDemand(service);

            input.value = "";

            } else {

                alert("Service doesn't exist.");

            const results =
                document.getElementById("searchResults");

            if (results)
                results.innerHTML = "";
        }

    });
}

document.addEventListener("DOMContentLoaded", () => {

    loadServices();
    loadDemands();

    initForm();
    initSearch();

});

const menuBtn = document.getElementById("menuBtn");
const sidebar = document.querySelector(".sidebar");

menuBtn.addEventListener("click", () => {
    sidebar.classList.toggle("open");
});

document.querySelectorAll(".nav-item").forEach(link => {

    link.addEventListener("click", () => {

        if(window.innerWidth <= 768){
            sidebar.classList.remove("open");
        }

    });

});