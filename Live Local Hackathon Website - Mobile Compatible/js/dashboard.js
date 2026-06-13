let userLat = null;
let userLng = null;

let ALL_SERVICES = [];
let CURRENT_VIEW = [];

const fakeServicesBase = [
    { name: "Ice Cream Cart", category: "food mobile" },
    { name: "Vegetable Vendor", category: "food mobile" },
    { name: "Water Tanker", category: "utilities mobile" }
];

function getDistance(lat1, lon1, lat2, lon2) {
    const R = 6371;

    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;

    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(lat1 * Math.PI / 180) *
        Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) ** 2;

    return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

async function getNearbyPlaces(lat, lng) {

    const radius = 2000;

    const query = `
        [out:json];
        (
          node["amenity"](around:${radius},${lat},${lng});
          node["shop"](around:${radius},${lat},${lng});
          node["tourism"](around:${radius},${lat},${lng});
          node["healthcare"](around:${radius},${lat},${lng});
        );
        out;
    `;

    try {
        const res = await fetch(
            "https://overpass-api.de/api/interpreter?data=" +
            encodeURIComponent(query)
        );

        const data = await res.json();

        return (data.elements || [])
            .filter(e => e.lat && e.lon)
            .map(e => ({
                name: e.tags?.name || "Unnamed Service",
                lat: e.lat,
                lng: e.lon,
                category: e.tags?.amenity || e.tags?.shop || "real",
                type: "real"
            }));

    } catch (err) {
        console.log(err);
        return [];
    }
}

function generateFake(lat, lng) {
    return fakeServicesBase.map(s => ({
        ...s,
        lat: lat + (Math.random() - 0.5) * 0.01,
        lng: lng + (Math.random() - 0.5) * 0.01,
        type: "fake"
    }));
}

async function getLocationName(lat, lng) {
    try {
        const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
        );

        const data = await res.json();
        return data.display_name || "Unknown area";
    } catch {
        return "Location detected";
    }
}

function initLocation() {

    navigator.geolocation.getCurrentPosition(async (pos) => {

        userLat = pos.coords.latitude;
        userLng = pos.coords.longitude;

        const box = document.getElementById("locationBox");
        if (box) box.innerText = "Detecting...";

        const place = await getLocationName(userLat, userLng);

        if (box) {
            box.innerText = place.split(",").slice(0, 2).join(",");
        }

        loadData();

    }, () => {
        const box = document.getElementById("locationBox");
        if (box) box.innerText = "Location blocked";
    });
}

async function loadData() {

    const real = await getNearbyPlaces(userLat, userLng);
    const fake = generateFake(userLat, userLng);

    ALL_SERVICES = [...real, ...fake];
    localStorage.setItem(
    "liveLocalServices",
    JSON.stringify(ALL_SERVICES)
);

    render(ALL_SERVICES);
    updateStats(ALL_SERVICES);
}

function updateStats(list) {

    const real = list.filter(s => s.type === "real").length;
    const fake = list.filter(s => s.type === "fake").length;

    document.querySelectorAll(".stat-card")[0].querySelector("h2").innerText = list.length + "+";
    document.querySelectorAll(".stat-card")[1].querySelector("h2").innerText = fake;
    document.querySelectorAll(".stat-card")[2].querySelector("h2").innerText = fake;
    document.querySelectorAll(".stat-card")[3].querySelector("h2").innerText = Math.floor(list.length / 3);
}

function render(list) {

    const grid = document.querySelector(".services-grid");
    if (!grid) return;

    grid.innerHTML = "";

    list.forEach(s => {

        const dist = getDistance(userLat, userLng, s.lat, s.lng).toFixed(2);

        const card = document.createElement("div");
        card.className = "service-card";
        card.dataset.type = s.category + " " + s.type;

        card.innerHTML = `
            <h3>${s.name}</h3>
            <p class="distance">${dist} km away</p>

            <span class="status">${s.type === "real" ? "Open / Listed" : "Mobile Service"}</span>

            <div class="card-actions">
                <button class="view-details">View Details</button>

                <button class="open-map-btn">
                Open in Map
                </button>

                ${s.type === "fake" ? `<button class="raise-demand">Raise Demand</button>` : ""}
            </div>
        `;

        const status = card.querySelector(".status");

        if (s.type === "real") {
            status.style.background = "#dcfce7";
            status.style.color = "#166534";
        } else {
            status.style.background = "#fef9c3";
            status.style.color = "#854d0e";
        }

        card.querySelector(".view-details").onclick = () => {
            showDetails(s, dist);
        };

        card.querySelector(".open-map-btn").onclick = () => {

    window.location.href =
`map.html?lat=${s.lat}&lng=${s.lng}&name=${encodeURIComponent(s.name)}&type=${s.type}&category=${encodeURIComponent(s.category)}`;

};

        const demandBtn = card.querySelector(".raise-demand");

        if (demandBtn) {
            demandBtn.onclick = () => {
                let c = parseInt(demandBtn.dataset.count || "0");
                c++;
                demandBtn.dataset.count = c;
                demandBtn.innerText = `Raise Demand (${c})`;

                demandBtn.style.background = "#16a34a";
                demandBtn.style.color = "white";
            };
        }

        grid.appendChild(card);
    });
}

function showDetails(s, dist) {

    const panel = document.getElementById("detailsPanel");

    panel.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
            <h2>${s.name}</h2>

            <button id="closeDetailsBtn" style="
                background:#ef4444;
                color:white;
                border:none;
                padding:6px 10px;
                border-radius:8px;
                cursor:pointer;
                font-size:12px;
            ">✕</button>
        </div>

        <p><b>Distance:</b> ${dist} km</p>
        <p><b>Type:</b> ${s.type}</p>
        <p><b>Category:</b> ${s.category}</p>
    `;

    panel.classList.remove("hidden");
    panel.classList.add("show");

    const closeBtn = document.getElementById("closeDetailsBtn");

    if (closeBtn) {
        closeBtn.onclick = () => {
            panel.classList.add("hidden");
            panel.classList.remove("show");
            panel.innerHTML = "";
        };
    }
}

function initFilters() {

    const buttons = document.querySelectorAll(".filter-btn");

    buttons.forEach(btn => {

        btn.addEventListener("click", () => {

            buttons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");

            const cat = btn.dataset.category;

            const filtered = ALL_SERVICES.filter(s =>
                cat === "all" || s.category.includes(cat)
            );

            render(filtered);
        });
    });
}

function initSearch() {

    const input = document.querySelector(".search-input");

    input.addEventListener("input", () => {

        const val = input.value.toLowerCase();

        const filtered = ALL_SERVICES.filter(s =>
            s.name.toLowerCase().includes(val)
        );

        render(filtered);
    });
}

document.addEventListener("DOMContentLoaded", () => {
    initLocation();
    initFilters();
    initSearch();
});

document.addEventListener("click", (e) => {

    if (e.target && e.target.id === "closeDetailsBtn") {

        const panel = document.getElementById("detailsPanel");

        if (panel) {
            panel.classList.add("hidden");
            panel.innerHTML = "";
        }
    }

});

const menuToggle =
    document.getElementById("menuToggle");

const sidebar =
    document.querySelector(".sidebar");

if (menuToggle && sidebar) {

    menuToggle.addEventListener("click", () => {

        sidebar.classList.toggle("open");

    });

    document
        .querySelectorAll(".sidebar .nav-item")
        .forEach(link => {

            link.addEventListener("click", () => {

                sidebar.classList.remove("open");

            });

        });

}