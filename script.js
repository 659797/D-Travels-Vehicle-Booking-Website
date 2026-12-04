
/* =========================================
   D TRAVELS - PUBLIC WEBSITE
   Connected to Supabase Database
========================================= */

const whatsappNumber = "94772933601";

const SUPABASE_URL = "https://tpbkhjorhvcahkhjwvdb.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_AxWh42L5iGTFumxt__ClWA_YCD0Oxj6";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);

const fallbackImage =
    "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1000";

let vehicles = [];
let packages = [];

let isLoading = false;

/* =========================================
   HELPER FUNCTIONS
========================================= */

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

function formatPrice(value) {
    return Number(value || 0).toLocaleString("en-LK");
}

function getVehicleName(vehicle) {
    return vehicle.name || vehicle.vehicleName || "Unnamed Vehicle";
}

function getVehicleRate(vehicle) {
    return Number(
        vehicle.rate ??
        vehicle.rate_per_km ??
        vehicle.pricePerKm ??
        vehicle.price ??
        0
    );
}

function getVehicleImage(vehicle) {
    return vehicle.image ||
        vehicle.images ||
        vehicle.imageUrl ||
        vehicle.photo ||
        fallbackImage;
}

function getVehicleFeatures(vehicle) {
    const features = vehicle.features || [];

    if (Array.isArray(features)) {
        return features;
    }

    if (typeof features === "string") {
        return features.split(",").map(item => item.trim()).filter(Boolean);
    }

    return [];
}

function isVehicleAvailable(vehicle) {
    if (
        vehicle.available === false ||
        vehicle.is_available === false ||
        vehicle.isAvailable === false
    ) {
        return false;
    }

    if (String(vehicle.status || "").toLowerCase() === "unavailable") {
        return false;
    }

    return true;
}

function isPackageActive(travelPackage) {
    if (
        travelPackage.active === false ||
        travelPackage.isActive === false
    ) {
        return false;
    }

    if (String(travelPackage.status || "").toLowerCase() === "inactive") {
        return false;
    }

    return true;
}

/* =========================================
   LOAD DATA FROM SUPABASE
========================================= */

async function loadWebsiteData() {

    if (isLoading) return;

    isLoading = true;

    try {

        const [vehicleResult, packageResult] = await Promise.all([

            supabaseClient
                .from("vehicles")
                .select("*")
                .eq("available", true)
                .order("created_at", { ascending: true }),

            supabaseClient
                .from("packages")
                .select("*")
                .eq("active", true)
                .order("created_at", { ascending: true })

        ]);

        if (vehicleResult.error) {
            throw vehicleResult.error;
        }

        if (packageResult.error) {
            throw packageResult.error;
        }

        vehicles = Array.isArray(vehicleResult.data)
            ? vehicleResult.data
            : [];

        packages = Array.isArray(packageResult.data)
            ? packageResult.data
            : [];
            console.log("PACKAGES RECEIVED:", packages);

        renderVehicles();
        renderVehicleDropdown();
        renderPackages();
        calculatePrice();

        console.log("D Travels data successfully loaded from Supabase.");

    } catch (error) {

        console.error("Supabase loading error:", error);

        vehicles = [];
        packages = [];

        renderVehicles();
        renderVehicleDropdown();
        renderPackages();
        calculatePrice();

        const vehicleGrid = document.getElementById("vehicleGrid");
        const packageGrid = document.getElementById("packageGrid");

        if (vehicleGrid) {
            vehicleGrid.innerHTML = `
                <p class="loading-message">
                    Unable to load vehicles right now.
                    Please try again later or contact D Travels.
                </p>
            `;
        }

        if (packageGrid) {
            packageGrid.innerHTML = `
                <p class="loading-message">
                    Unable to load travel packages right now.
                    Please contact D Travels for assistance.
                </p>
            `;
        }

    } finally {

        isLoading = false;

    }
}

/* =========================================
   VEHICLE CARDS
========================================= */

function renderVehicles() {

    const vehicleGrid = document.getElementById("vehicleGrid");

    if (!vehicleGrid) return;

    const availableVehicles = vehicles.filter(isVehicleAvailable);

    if (availableVehicles.length === 0) {

        vehicleGrid.innerHTML = `
            <p class="loading-message">
                No vehicles are currently available.
                Please contact D Travels for assistance.
            </p>
        `;

        return;
    }

    vehicleGrid.innerHTML = availableVehicles.map(vehicle => {

        const name = getVehicleName(vehicle);
        const image = getVehicleImage(vehicle);
        const type = vehicle.type || vehicle.vehicle_type || "Vehicle";
        const rate = getVehicleRate(vehicle);

        return `
            <article class="vehicle-card">

                <div class="vehicle-image">
                    <img
                        src="${escapeHTML(image)}"
                        alt="${escapeHTML(name)}"
                        loading="lazy"
                        onerror="this.onerror=null; this.src='${fallbackImage}'"
                    >
                </div>

                <div class="vehicle-info">

                    <span class="vehicle-type">
                        ${escapeHTML(type.toUpperCase())}
                    </span>

                    <h3>${escapeHTML(name)}</h3>

                    <div class="vehicle-bottom">
                        <p>
                            Rs. ${formatPrice(rate)}
                            <small>/ km</small>
                        </p>

                        <button
                            type="button"
                            data-action="details"
                            data-vehicle="${escapeHTML(name)}"
                        >
                            View Details
                        </button>
                    </div>

                    <button
                        type="button"
                        class="book-card"
                        data-action="book"
                        data-vehicle="${escapeHTML(name)}"
                    >
                        Book Vehicle
                    </button>

                </div>

            </article>
        `;

    }).join("");
}

/* =========================================
   VEHICLE BOOKING DROPDOWN
========================================= */

function renderVehicleDropdown() {

    const vehicleSelect = document.getElementById("vehicle");

    if (!vehicleSelect) return;

    const previousValue = vehicleSelect.value;

    const availableVehicles = vehicles.filter(isVehicleAvailable);

    vehicleSelect.innerHTML = `
        <option value="">Choose a vehicle</option>

        ${availableVehicles.map(vehicle => {

            const name = getVehicleName(vehicle);

            return `
                <option value="${escapeHTML(name)}">
                    ${escapeHTML(name)} - Rs. ${formatPrice(getVehicleRate(vehicle))}/km
                </option>
            `;

        }).join("")}
    `;

    if (
        availableVehicles.some(vehicle =>
            getVehicleName(vehicle) === previousValue
        )
    ) {
        vehicleSelect.value = previousValue;
    }
}

/* =========================================
   TRAVEL PACKAGES
========================================= */

function renderPackages() {

    const packageGrid = document.getElementById("packageGrid");

    if (!packageGrid) return;

    const activePackages = packages.filter(isPackageActive);

    if (activePackages.length === 0) {

        packageGrid.innerHTML = `
            <p class="loading-message">
                Our travel packages will be available soon.
                Contact us to plan your journey.
            </p>
        `;

        return;
    }

    packageGrid.innerHTML = activePackages.map(travelPackage => {

        const name = travelPackage.name ||
            travelPackage.destination ||
            "Travel Package";

        const destination = travelPackage.destination || name;
        const duration = travelPackage.duration || "";
        const price = Number(travelPackage.price || 0);
        const image = travelPackage.image ||
            travelPackage.imageUrl ||
            fallbackImage;

        const description = travelPackage.description || "";

        const message = `
Hello D Travels! I am interested in your travel package.

Package: ${name}
Destination: ${destination}
Duration: ${duration}
Advertised Price: Rs. ${formatPrice(price)}

Please provide more information. Thank you!
        `;

        const whatsappLink =
            "https://wa.me/" + whatsappNumber +
            "?text=" + encodeURIComponent(message);

        return `
            <article class="package-card">

                <div class="package-image">
                    <img
                        src="${escapeHTML(image)}"
                        alt="${escapeHTML(name)}"
                        loading="lazy"
                        onerror="this.onerror=null; this.src='${fallbackImage}'"
                    >
                </div>

                <div class="package-info">

                    <span class="package-destination">
                        ${escapeHTML(destination)}
                    </span>

                    <h3>${escapeHTML(name)}</h3>

                    <p>${escapeHTML(description)}</p>

                    <div class="package-details">
                        <span>${escapeHTML(duration)}</span>
                        <strong>Rs. ${formatPrice(price)}</strong>
                    </div>

                    <a
                        href="${whatsappLink}"
                        class="btn btn-gold"
                        target="_blank"
                        rel="noopener"
                    >
                        Enquire Now
                    </a>

                </div>

            </article>
        `;

    }).join("");
}

/* =========================================
   VEHICLE DETAILS MODAL
========================================= */

function showVehicleDetails(vehicleName) {

    const vehicle = vehicles.find(item =>
        getVehicleName(item) === vehicleName
    );

    if (!vehicle || !isVehicleAvailable(vehicle)) return;

    const modal = document.getElementById("vehicleModal");
    const modalImage = document.getElementById("modalVehicleImage");

    modalImage.src = getVehicleImage(vehicle);

    modalImage.onerror = function () {
        this.onerror = null;
        this.src = fallbackImage;
    };

    document.getElementById("modalVehicleName").textContent =
        getVehicleName(vehicle);

    document.getElementById("modalVehicleDescription").textContent =
        vehicle.description || "Contact D Travels for more information.";

    document.getElementById("modalPassengers").textContent =
        vehicle.passengers ?? "N/A";

    document.getElementById("modalLuggage").textContent =
        (vehicle.luggage ?? "N/A") + " bags";

    document.getElementById("modalType").textContent =
        vehicle.type || vehicle.vehicle_type || "Vehicle";

    document.getElementById("modalRate").textContent =
        "Rs. " + formatPrice(getVehicleRate(vehicle)) + " / km";

    const featuresList = document.getElementById("modalFeatures");

    featuresList.innerHTML = "";

    getVehicleFeatures(vehicle).forEach(feature => {

        const li = document.createElement("li");

        li.textContent = feature;

        featuresList.appendChild(li);

    });

    document.getElementById("modalBookButton").onclick = function () {

        closeVehicleDetails();

        selectVehicle(vehicleName);

    };

    modal.classList.add("active");

    document.body.style.overflow = "hidden";
}

function closeVehicleDetails() {

    document.getElementById("vehicleModal").classList.remove("active");

    document.body.style.overflow = "";
}

/* =========================================
   SELECT VEHICLE
========================================= */

function selectVehicle(vehicleName) {

    const vehicleSelect = document.getElementById("vehicle");

    const vehicle = vehicles.find(item =>
        getVehicleName(item) === vehicleName &&
        isVehicleAvailable(item)
    );

    if (!vehicle) {

        alert("Sorry, this vehicle is currently unavailable.");

        return;
    }

    vehicleSelect.value = vehicleName;

    calculatePrice();

    closeVehicleDetails();

    document.getElementById("booking").scrollIntoView({
        behavior: "smooth"
    });
}

/* =========================================
   ESTIMATED PRICE CALCULATION
========================================= */

function calculatePrice() {

    const vehicleName = document.getElementById("vehicle").value;

    const distance = Number(
        document.getElementById("distance").value
    );

    const priceElement = document.getElementById("estimatedPrice");

    if (!vehicleName || !distance || distance <= 0) {

        priceElement.textContent = "Rs. 0";

        return;
    }

    const vehicle = vehicles.find(item =>
        getVehicleName(item) === vehicleName &&
        isVehicleAvailable(item)
    );

    if (!vehicle) {

        priceElement.textContent = "Rs. 0";

        return;
    }

    const total = getVehicleRate(vehicle) * distance;

    priceElement.textContent =
        "Rs. " + formatPrice(total);
}

/* =========================================
   BOOKING FORM - WHATSAPP
========================================= */

document.getElementById("bookingForm").addEventListener("submit", function (event) {

    event.preventDefault();

    const name = document.getElementById("customerName").value.trim();

    const phone = document.getElementById("customerPhone").value.trim();

    const vehicleName = document.getElementById("vehicle").value;

    const date = document.getElementById("travelDate").value;

    const pickup = document.getElementById("pickup").value.trim();

    const destination = document.getElementById("destination").value.trim();

    const distance = Number(
        document.getElementById("distance").value
    );

    const vehicle = vehicles.find(item =>
        getVehicleName(item) === vehicleName &&
        isVehicleAvailable(item)
    );

    if (!vehicle || distance <= 0) {

        alert("Please select an available vehicle and enter a valid distance.");

        return;
    }

    const estimatedPrice = getVehicleRate(vehicle) * distance;

    const message = `
Hello D Travels! I would like to make a booking inquiry.

Customer Name: ${name}
Phone Number: ${phone}
Vehicle: ${vehicleName}
Travel Date: ${date}
Pickup Location: ${pickup}
Destination: ${destination}
Estimated Distance: ${distance} KM
Estimated Price: Rs. ${formatPrice(estimatedPrice)}

Please confirm the availability and final price. Thank you!
    `;

    const whatsappURL =
        "https://wa.me/" + whatsappNumber +
        "?text=" + encodeURIComponent(message);

    window.open(whatsappURL, "_blank");

});

/* =========================================
   EVENT LISTENERS
========================================= */

// Vehicle dropdown

document.getElementById("vehicle").addEventListener("change", calculatePrice);

// Distance input

document.getElementById("distance").addEventListener("input", calculatePrice);

// Vehicle card buttons

document.getElementById("vehicleGrid").addEventListener("click", function (event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const vehicleName = button.dataset.vehicle;

    if (button.dataset.action === "details") {

        showVehicleDetails(vehicleName);

    }

    if (button.dataset.action === "book") {

        selectVehicle(vehicleName);

    }

});

/* =========================================
   SET MINIMUM TRAVEL DATE
========================================= */

const today = new Date();

const localToday = new Date(
    today.getTime() - today.getTimezoneOffset() * 60000
).toISOString().split("T")[0];

document.getElementById("travelDate").min = localToday;

/* =========================================
   MODAL EVENT LISTENERS
========================================= */

// Close modal when clicking outside

document.getElementById("vehicleModal").addEventListener("click", function (event) {

    if (event.target === this) {

        closeVehicleDetails();

    }

});

// Close modal using Escape key

document.addEventListener("keydown", function (event) {

    if (event.key === "Escape") {

        closeVehicleDetails();

    }

});

/* =========================================
   AUTOMATIC SUPABASE DATA REFRESH
========================================= */

// Refresh when visitor returns to the website

window.addEventListener("focus", function () {

    loadWebsiteData();

});

document.addEventListener("visibilitychange", function () {

    if (!document.hidden) {

        loadWebsiteData();

    }

});

// Background refresh every 30 seconds

setInterval(function () {

    if (!document.hidden) {

        loadWebsiteData();

    }

}, 30000);

/* =========================================
   START WEBSITE
========================================= */

loadWebsiteData();
