let map;
let userLat = null;
let userLng = null;

let routingControl = null;

let allMarkers = [];
let allData = [];

const fakeServices = [
    { name: "Ice Cream Cart", category: "food mobile" },
    { name: "Vegetable Vendor", category: "food mobile" },
    { name: "Water Tanker", category: "utilities mobile" },
    { name: "Juice Cart", category: "food mobile" }
];

function initMap(lat, lng) {

    map = L.map('map').setView([lat, lng], 15);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    L.marker([lat, lng])
        .addTo(map)
        .bindPopup("📍 You are here")
        .openPopup();

}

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

    const radius = 1500;

    const query = `
        [out:json];
        (
          node["amenity"="restaurant"](around:${radius},${lat},${lng});
          node["amenity"="pharmacy"](around:${radius},${lat},${lng});
          node["amenity"="clinic"](around:${radius},${lat},${lng});
          node["shop"](around:${radius},${lat},${lng});
        );
        out;
    `;

    const url =
        "https://overpass-api.de/api/interpreter?data=" +
        encodeURIComponent(query);

    try {

        const res = await fetch(url);
        const data = await res.json();

        return (data.elements || [])
            .filter(e => e.lat && e.lon)
            .map(e => ({
                name: e.tags?.name || "Unnamed Place",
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

    return fakeServices.map(s => ({

        ...s,

        lat: lat + (Math.random() - 0.5) * 0.01,
        lng: lng + (Math.random() - 0.5) * 0.01,

        type: "fake"

    }));

}

function drawRoute(destLat, destLng) {

    if (!map || !userLat || !userLng) return;

    if (routingControl) {
        map.removeControl(routingControl);
        routingControl = null;
    }

    routingControl = L.Routing.control({
        waypoints: [
            L.latLng(userLat, userLng),
            L.latLng(destLat, destLng)
        ],
        router: L.Routing.osrmv1({
            serviceUrl: "https://router.project-osrm.org/route/v1"
        }),
        lineOptions: {
            styles: [{ color: "#2563eb", weight: 5 }]
        },
        createMarker: () => null,
        addWaypoints: false,
        routeWhileDragging: false,
        draggableWaypoints: false,
        fitSelectedRoutes: true,
        show: true
    }).addTo(map);
}

function addMarkers(places) {

    allMarkers = [];
    allData = places;

    places.forEach(p => {

        const dist = getDistance(userLat, userLng, p.lat, p.lng).toFixed(2);

        const marker = L.marker([p.lat, p.lng]).addTo(map);

        marker.bindPopup(`
            <b>${p.name}</b><br>
            ${p.type}<br>
            ${dist} km away
        `);

        marker.on("click", () => {
            showInfo(p, dist);
            drawRoute(p.lat, p.lng);
        });

        allMarkers.push({ marker, data: p });

    });
}

function showInfo(p, dist) {

    const panel = document.getElementById("infoPanel");

    panel.innerHTML = `
        <h3>${p.name}</h3>
        <p><b>Type:</b> ${p.type}</p>
        <p><b>Category:</b> ${p.category}</p>
        <p><b>Distance:</b> ${dist} km</p>
    `;

    panel.classList.remove("hidden");
    panel.classList.add("show");

}

function getLocation() {

    navigator.geolocation.getCurrentPosition(async (pos) => {

        userLat = pos.coords.latitude;
        userLng = pos.coords.longitude;

        const box = document.getElementById("locationBox");

        if (box) box.innerText = "Detecting area...";

        try {
            const res = await fetch(
                `https://nominatim.openstreetmap.org/reverse?format=json&lat=${userLat}&lon=${userLng}`
            );

            const data = await res.json();

            if (box) {
                box.innerText = data.display_name.split(",").slice(0, 2).join(",");
            }

        } catch {
            if (box) box.innerText = "Location found";
        }

        initMap(userLat, userLng);

        const stored =
    localStorage.getItem("liveLocalServices");

if (stored) {

    const all = JSON.parse(stored);

    addMarkers(all);

} else {

    const real = await getNearbyPlaces(userLat, userLng);
    const fake = generateFake(userLat, userLng);

    const all = [...real, ...fake];

    addMarkers(all);
}

const params = new URLSearchParams(window.location.search);

const targetLat = parseFloat(params.get("lat"));
const targetLng = parseFloat(params.get("lng"));
const targetName = params.get("name");
const targetType = params.get("type");
const targetCategory = params.get("category");

if (!isNaN(targetLat) && !isNaN(targetLng)) {

    map.setView([targetLat, targetLng], 17);

    drawRoute(targetLat, targetLng);

    const target = {
    name: targetName || "Selected Service",
    lat: targetLat,
    lng: targetLng,
    type: targetType || "service",
    category: targetCategory || "service"
};

    if (target) {

        const dist = getDistance(
            userLat,
            userLng,
            target.lat,
            target.lng
        ).toFixed(2);

        L.marker([targetLat, targetLng])
    .addTo(map)
    .bindPopup(target.name)
    .openPopup();
        showInfo(target, dist);

        const markerObj = allMarkers.find(obj =>
            Math.abs(obj.data.lat - targetLat) < 0.0001 &&
            Math.abs(obj.data.lng - targetLng) < 0.0001
        );

        if (markerObj) {
            markerObj.marker.openPopup();
        }
    }
}

    }, () => {
        alert("Location permission required to load map.");
    });

}

document.addEventListener("DOMContentLoaded", () => {

    const input = document.getElementById("mapSearch");
    const resultsBox = document.getElementById("searchResults");

    if (!input || !resultsBox) return;

    input.addEventListener("input", (e) => {

        const q = e.target.value.toLowerCase().trim();

        resultsBox.innerHTML = "";

        if (!q) return;

        const matches = allMarkers.filter(obj =>
            obj.data.name.toLowerCase().includes(q)
        );

        matches.slice(0, 6).forEach(obj => {

            const div = document.createElement("div");
            div.className = "search-item";
            div.innerText = obj.data.name;

            div.onclick = () => {

                map.setView([obj.data.lat, obj.data.lng], 17);

                obj.marker.openPopup();

                resultsBox.innerHTML = "";
                input.value = obj.data.name;

            };

            resultsBox.appendChild(div);

        });

    });

    document.addEventListener("click", (e) => {
        if (!resultsBox.contains(e.target) && e.target !== input) {
            resultsBox.innerHTML = "";
        }
    });

});

document.addEventListener("DOMContentLoaded", () => {
    getLocation();
});

document.getElementById("hamburgerBtn").addEventListener("click", () => {
    document.querySelector(".sidebar").classList.toggle("open");
});

document.querySelectorAll(".nav-item").forEach(link => {
    link.addEventListener("click", () => {
        document.querySelector(".sidebar").classList.remove("open");
    });
});