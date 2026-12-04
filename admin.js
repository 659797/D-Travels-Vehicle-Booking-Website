
/* =========================================
   D TRAVELS ADMIN DASHBOARD
   LocalStorage version - No database
========================================= */

const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "DTravels@2026";

const VEHICLES_KEY = "dTravelsVehicles";
const PACKAGES_KEY = "dTravelsPackages";
const SESSION_KEY = "dTravelsAdminLoggedIn";

const fallbackImage =
    "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1000";

// Initial vehicle information
const defaultVehicles = [
    {
        id: "v1",
        name: "Toyota Prius",
        image: "https://imagecdn.zigwheels.ae/large/gallery/color/40/997/toyota-prius-color-802224.jpg?tr=w-930",
        passengers: 4,
        luggage: 2,
        type: "Hybrid Car",
        rate: 100,
        description: "A comfortable hybrid vehicle suitable for city travel and long journeys.",
        features: ["Air Conditioning", "Comfortable Seating", "Hybrid Engine"],
        available: true
    },
    {
        id: "v2",
        name: "Toyota KDH",
        image: "https://i.pinimg.com/736x/05/c1/9d/05c19d9b7a42e055038db38b5a1d7bef.jpg",
        passengers: 9,
        luggage: 5,
        type: "Van",
        rate: 150,
        description: "A spacious van suitable for families and group journeys.",
        features: ["Air Conditioning", "Spacious Interior", "Large Luggage Space"],
        available: true
    },
    {
        id: "v3",
        name: "Toyota Noah",
        image: "https://static.carfromjapan.com/car_810eda4f-1ce8-4b30-905b-26bacd13e9a3",
        passengers: 7,
        luggage: 3,
        type: "Family Van",
        rate: 130,
        description: "A practical family vehicle with comfortable seating.",
        features: ["Air Conditioning", "Family Friendly", "Comfortable Interior"],
        available: true
    },
    {
        id: "v4",
        name: "Toyota Fortuner",
        image: "https://img.autotrader.co.za/12648764",
        passengers: 7,
        luggage: 3,
        type: "SUV",
        rate: 180,
        description: "A premium SUV suitable for comfortable long-distance journeys.",
        features: ["Air Conditioning", "Premium Interior", "Spacious Cabin"],
        available: true
    },
    {
        id: "v5",
        name: "Toyota Axio",
        image: "https://image.news.livedoor.com/newsimage/stf/8/0/8048a_1568_f088a548a2edc024d5939358ef66613d.jpg",
        passengers: 4,
        luggage: 2,
        type: "Sedan",
        rate: 110,
        description: "A comfortable sedan for everyday and business travel.",
        features: ["Air Conditioning", "Comfortable Seating", "Fuel Efficient"],
        available: true
    },
    {
        id: "v6",
        name: "Toyota Aqua",
        image: "https://img.goo-net.com/sss/magazine/2022/04/21/1650527592.jpg",
        passengers: 4,
        luggage: 2,
        type: "Hybrid Car",
        rate: 90,
        description: "A compact and economical hybrid vehicle.",
        features: ["Hybrid Engine", "Air Conditioning", "Compact Design"],
        available: true
    },
    {
        id: "v7",
        name: "Toyota Vitz",
        image: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1000",
        passengers: 4,
        luggage: 2,
        type: "Hatchback",
        rate: 90,
        description: "A compact hatchback suitable for city travel and everyday journeys.",
        features: ["Air Conditioning", "Compact Design", "Fuel Efficient"],
        available: true
    },
    {
        id: "v8",
        name: "Toyota Corolla",
        image: "https://media.toyota-gib.com/web/models/corolla/zre182r-gefnkn/zre182r-gefnkn-g1.jpg",
        passengers: 4,
        luggage: 2,
        type: "Sedan",
        rate: 120,
        description: "A reliable sedan offering comfortable passenger space.",
        features: ["Air Conditioning", "Comfortable Interior", "Spacious Boot"],
        available: true
    },
    {
        id: "v9",
        name: "Honda Vezel",
        image: "https://img.goo-net.com/sss/magazine/2022/09/30/1664539197.jpg",
        passengers: 5,
        luggage: 2,
        type: "SUV",
        rate: 160,
        description: "A stylish SUV with a comfortable interior.",
        features: ["Air Conditioning", "Premium Design", "Spacious Cabin"],
        available: true
    },
    {
        id: "v10",
        name: "Toyota Hiace",
        image: "https://n.sinaimg.cn/tj/crawl/163/w550h413/20221028/96c7-6ab336d63dc74a74826cccf9c2f9e73d.jpg",
        passengers: 10,
        luggage: 5,
        type: "Passenger Van",
        rate: 180,
        description: "A spacious passenger van for group transportation.",
        features: ["Air Conditioning", "Group Travel", "Large Interior"],
        available: true
    }
];

// Load saved data or initialize default data
function loadData(key, defaultData) {
    try {
        const saved = localStorage.getItem(key);

        if (saved !== null) {
            const parsed = JSON.parse(saved);
            return Array.isArray(parsed) ? parsed : defaultData;
        }

        localStorage.setItem(key, JSON.stringify(defaultData));
        return defaultData;
    } catch (error) {
        console.error("Storage loading error:", error);
        return defaultData;
    }
}

let vehicles = loadData(VEHICLES_KEY, defaultVehicles);
let packages = loadData(PACKAGES_KEY, []);

// Save data safely
function saveData(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
        return true;
    } catch (error) {
        console.error("Storage saving error:", error);

        alert(
            "Your browser storage is full or unavailable. " +
            "Try using smaller images or removing some old images."
        );

        return false;
    }
}

// HTML escaping for user-entered text
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

// =========================================
// LOGIN
// =========================================

const loginScreen = document.getElementById("loginScreen");
const dashboard = document.getElementById("dashboard");

function showDashboard() {
    loginScreen.classList.add("hidden");
    dashboard.classList.remove("hidden");

    renderVehicles();
    renderPackages();
    updateStats();
}

if (sessionStorage.getItem(SESSION_KEY) === "true") {
    showDashboard();
}

document.getElementById("loginForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
        sessionStorage.setItem(SESSION_KEY, "true");

        document.getElementById("loginError").textContent = "";

        showDashboard();
        showToast("Welcome to D Travels!");
    } else {
        document.getElementById("loginError").textContent =
            "Incorrect username or password.";
    }
});

document.getElementById("logoutBtn").addEventListener("click", function() {
    sessionStorage.removeItem(SESSION_KEY);

    dashboard.classList.add("hidden");
    loginScreen.classList.remove("hidden");

    document.getElementById("loginForm").reset();
});

// =========================================
// NAVIGATION
// =========================================

function switchView(viewName) {
    document.querySelectorAll(".view").forEach(view => {
        view.classList.add("hidden");
    });

    document.getElementById(viewName + "View").classList.remove("hidden");

    document.querySelectorAll(".nav-item").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.view === viewName
        );
    });

    const titles = {
        overview: "Dashboard Overview",
        vehicles: "Vehicle Management",
        packages: "Package Management"
    };

    document.getElementById("pageTitle").textContent =
        titles[viewName] || "Dashboard";
}

document.querySelectorAll(".nav-item").forEach(button => {
    button.addEventListener("click", () => {
        switchView(button.dataset.view);
    });
});

document.querySelectorAll("[data-go]").forEach(button => {
    button.addEventListener("click", () => {
        switchView(button.dataset.go);
    });
});

// =========================================
// DASHBOARD STATISTICS
// =========================================

function updateStats() {
    document.getElementById("vehicleCount").textContent = vehicles.length;

    document.getElementById("availableCount").textContent =
        vehicles.filter(vehicle => vehicle.available).length;

    document.getElementById("packageCount").textContent =
        packages.length;
}

// =========================================
// IMAGE PROCESSING
// =========================================

// Resize uploaded photos to reduce browser storage usage
function processImage(file) {
    return new Promise((resolve, reject) => {
        if (!file) {
            resolve("");
            return;
        }

        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
            reject(new Error("Please select a JPG, PNG or WebP image."));
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            reject(new Error("Please choose an image smaller than 10 MB."));
            return;
        }

        const reader = new FileReader();

        reader.onload = function(event) {
            const image = new Image();

            image.onload = function() {
                const maxWidth = 1000;
                const scale = Math.min(1, maxWidth / image.width);

                const canvas = document.createElement("canvas");

                canvas.width = Math.round(image.width * scale);
                canvas.height = Math.round(image.height * scale);

                const context = canvas.getContext("2d");

                context.drawImage(
                    image,
                    0,
                    0,
                    canvas.width,
                    canvas.height
                );

                resolve(
                    canvas.toDataURL("image/jpeg", 0.75)
                );
            };

            image.onerror = () => reject(
                new Error("Unable to read this image.")
            );

            image.src = event.target.result;
        };

        reader.onerror = () => reject(
            new Error("Image upload failed.")
        );

        reader.readAsDataURL(file);
    });
}

function setupImagePreview(inputId, previewId) {
    const input = document.getElementById(inputId);
    const preview = document.getElementById(previewId);

    input.addEventListener("change", async function() {
        preview.innerHTML = "";

        const file = this.files[0];

        if (!file) return;

        try {
            const imageData = await processImage(file);

            const image = document.createElement("img");
            image.src = imageData;

            preview.appendChild(image);
        } catch (error) {
            alert(error.message);
            input.value = "";
        }
    });
}

setupImagePreview("vehicleImage", "vehicleImagePreview");
setupImagePreview("packageImage", "packageImagePreview");

// =========================================
// VEHICLE MANAGEMENT
// =========================================

const vehicleModal = document.getElementById("vehicleModal");
const vehicleForm = document.getElementById("vehicleForm");

function renderVehicles() {
    const container = document.getElementById("vehicleList");

    if (!vehicles.length) {
        container.innerHTML =
            '<div class="empty-state">No vehicles added yet. Click Add Vehicle to get started.</div>';
        updateStats();
        return;
    }

    container.innerHTML = vehicles.map(vehicle => `
        <article class="management-card">
            <img
                src="${escapeHTML(vehicle.image || fallbackImage)}"
                alt="${escapeHTML(vehicle.name)}"
                onerror="this.onerror=null;this.src='${fallbackImage}'"
            >

            <div class="management-info">
                <h3>${escapeHTML(vehicle.name)}</h3>
                <p>Rs. ${Number(vehicle.rate).toLocaleString("en-LK")} / km</p>

                <small>
                    ${escapeHTML(vehicle.type)} ·
                    ${Number(vehicle.passengers)} passengers ·
                    ${Number(vehicle.luggage)} bags
                </small>

                <span class="status ${vehicle.available ? "" : "off"}">
                    ${vehicle.available ? "AVAILABLE" : "UNAVAILABLE"}
                </span>

                <div class="card-actions">
                    <button class="edit-btn" data-edit-vehicle="${escapeHTML(vehicle.id)}">
                        Edit
                    </button>

                    <button class="delete-btn" data-delete-vehicle="${escapeHTML(vehicle.id)}">
                        Delete
                    </button>
                </div>
            </div>
        </article>
    `).join("");

    updateStats();
}

function openVehicleModal(vehicle = null) {
    vehicleForm.reset();

    document.getElementById("vehicleImagePreview").innerHTML = "";
    document.getElementById("vehicleModalTitle").textContent =
        vehicle ? "Edit Vehicle" : "Add Vehicle";

    document.getElementById("vehicleId").value = vehicle?.id || "";
    document.getElementById("vehicleName").value = vehicle?.name || "";
    document.getElementById("vehicleType").value = vehicle?.type || "";
    document.getElementById("vehicleRate").value = vehicle?.rate ?? "";
    document.getElementById("vehiclePassengers").value =
        vehicle?.passengers ?? 4;
    document.getElementById("vehicleLuggage").value =
        vehicle?.luggage ?? 2;
    document.getElementById("vehicleDescription").value =
        vehicle?.description || "";
    document.getElementById("vehicleFeatures").value =
        vehicle?.features?.join(", ") || "";
    document.getElementById("vehicleAvailable").checked =
        vehicle ? vehicle.available : true;

    if (vehicle?.image) {
        document.getElementById("vehicleImagePreview").innerHTML =
            `<img src="${escapeHTML(vehicle.image)}" alt="Current vehicle photo">`;
    }

    vehicleModal.classList.remove("hidden");
}

document.getElementById("addVehicleBtn").addEventListener("click", () => {
    openVehicleModal();
});

document.getElementById("vehicleList").addEventListener("click", function(event) {
    const editButton = event.target.closest("[data-edit-vehicle]");
    const deleteButton = event.target.closest("[data-delete-vehicle]");

    if (editButton) {
        const vehicle = vehicles.find(
            item => item.id === editButton.dataset.editVehicle
        );

        if (vehicle) openVehicleModal(vehicle);
    }

    if (deleteButton) {
        const id = deleteButton.dataset.deleteVehicle;
        const vehicle = vehicles.find(item => item.id === id);

        if (!vehicle) return;

        if (confirm(`Are you sure you want to delete ${vehicle.name}?`)) {
            const updated = vehicles.filter(item => item.id !== id);

            if (saveData(VEHICLES_KEY, updated)) {
                vehicles = updated;
                renderVehicles();
                showToast("Vehicle deleted successfully.");
            }
        }
    }
});

vehicleForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const id = document.getElementById("vehicleId").value;
    const existingVehicle = vehicles.find(vehicle => vehicle.id === id);

    const imageFile = document.getElementById("vehicleImage").files[0];

    let image = existingVehicle?.image || "";

    try {
        if (imageFile) {
            image = await processImage(imageFile);
        }
    } catch (error) {
        alert(error.message);
        return;
    }

    const name = document.getElementById("vehicleName").value.trim();

    const duplicate = vehicles.some(vehicle =>
        vehicle.name.toLowerCase() === name.toLowerCase() &&
        vehicle.id !== id
    );

    if (duplicate) {
        alert("A vehicle with this name already exists.");
        return;
    }

    const vehicle = {
        id: id || "v-" + Date.now(),
        name,
        image: image || fallbackImage,
        type: document.getElementById("vehicleType").value.trim(),
        rate: Number(document.getElementById("vehicleRate").value),
        passengers: Number(document.getElementById("vehiclePassengers").value),
        luggage: Number(document.getElementById("vehicleLuggage").value),
        description: document.getElementById("vehicleDescription").value.trim(),
        features: document.getElementById("vehicleFeatures").value
            .split(",")
            .map(feature => feature.trim())
            .filter(Boolean),
        available: document.getElementById("vehicleAvailable").checked
    };

    const updated = id
        ? vehicles.map(item => item.id === id ? vehicle : item)
        : [...vehicles, vehicle];

    if (saveData(VEHICLES_KEY, updated)) {
        vehicles = updated;
        renderVehicles();
        vehicleModal.classList.add("hidden");
        showToast(id ? "Vehicle updated!" : "Vehicle added!");
    }
});

// =========================================
// PACKAGE MANAGEMENT
// =========================================

const packageModal = document.getElementById("packageModal");
const packageForm = document.getElementById("packageForm");

function renderPackages() {
    const container = document.getElementById("packageList");

    if (!packages.length) {
        container.innerHTML =
            '<div class="empty-state">No travel packages yet. Click Add Package to create your first package.</div>';
        updateStats();
        return;
    }

    container.innerHTML = packages.map(item => `
        <article class="management-card">
            <img
                src="${escapeHTML(item.image || fallbackImage)}"
                alt="${escapeHTML(item.name)}"
                onerror="this.onerror=null;this.src='${fallbackImage}'"
            >

            <div class="management-info">
                <h3>${escapeHTML(item.name)}</h3>
                <p>Rs. ${Number(item.price).toLocaleString("en-LK")}</p>

                <small>
                    ${escapeHTML(item.destination)} ·
                    ${escapeHTML(item.duration)}
                </small>

                <span class="status ${item.active ? "" : "off"}">
                    ${item.active ? "ACTIVE" : "HIDDEN"}
                </span>

                <div class="card-actions">
                    <button class="edit-btn" data-edit-package="${escapeHTML(item.id)}">
                        Edit
                    </button>

                    <button class="delete-btn" data-delete-package="${escapeHTML(item.id)}">
                        Delete
                    </button>
                </div>
            </div>
        </article>
    `).join("");

    updateStats();
}

function openPackageModal(item = null) {
    packageForm.reset();

    document.getElementById("packageImagePreview").innerHTML = "";
    document.getElementById("packageModalTitle").textContent =
        item ? "Edit Package" : "Add Package";

    document.getElementById("packageId").value = item?.id || "";
    document.getElementById("packageName").value = item?.name || "";
    document.getElementById("packageDestination").value =
        item?.destination || "";
    document.getElementById("packageDuration").value = item?.duration || "";
    document.getElementById("packagePrice").value = item?.price ?? "";
    document.getElementById("packageDescription").value =
        item?.description || "";
    document.getElementById("packageActive").checked =
        item ? item.active : true;

    if (item?.image) {
        document.getElementById("packageImagePreview").innerHTML =
            `<img src="${escapeHTML(item.image)}" alt="Current package photo">`;
    }

    packageModal.classList.remove("hidden");
}

document.getElementById("addPackageBtn").addEventListener("click", () => {
    openPackageModal();
});

document.getElementById("packageList").addEventListener("click", function(event) {
    const editButton = event.target.closest("[data-edit-package]");
    const deleteButton = event.target.closest("[data-delete-package]");

    if (editButton) {
        const item = packages.find(
            packageItem => packageItem.id === editButton.dataset.editPackage
        );

        if (item) openPackageModal(item);
    }

    if (deleteButton) {
        const id = deleteButton.dataset.deletePackage;
        const item = packages.find(packageItem => packageItem.id === id);

        if (!item) return;

        if (confirm(`Are you sure you want to delete ${item.name}?`)) {
            const updated = packages.filter(packageItem => packageItem.id !== id);

            if (saveData(PACKAGES_KEY, updated)) {
                packages = updated;
                renderPackages();
                showToast("Package deleted successfully.");
            }
        }
    }
});

packageForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const id = document.getElementById("packageId").value;
    const existing = packages.find(item => item.id === id);

    const imageFile = document.getElementById("packageImage").files[0];

    let image = existing?.image || "";

    try {
        if (imageFile) {
            image = await processImage(imageFile);
        }
    } catch (error) {
        alert(error.message);
        return;
    }

    const item = {
        id: id || "p-" + Date.now(),
        name: document.getElementById("packageName").value.trim(),
        destination: document.getElementById("packageDestination").value.trim(),
        duration: document.getElementById("packageDuration").value.trim(),
        price: Number(document.getElementById("packagePrice").value),
        description: document.getElementById("packageDescription").value.trim(),
        image: image || fallbackImage,
        active: document.getElementById("packageActive").checked
    };

    const updated = id
        ? packages.map(existingItem => existingItem.id === id ? item : existingItem)
        : [...packages, item];

    if (saveData(PACKAGES_KEY, updated)) {
        packages = updated;
        renderPackages();
        packageModal.classList.add("hidden");
        showToast(id ? "Package updated!" : "Package added!");
    }
});

// =========================================
// MODAL CONTROLS
// =========================================

document.querySelectorAll("[data-close]").forEach(button => {
    button.addEventListener("click", () => {
        document.getElementById(button.dataset.close).classList.add("hidden");
    });
});

document.querySelectorAll(".modal").forEach(modal => {
    modal.addEventListener("click", function(event) {
        if (event.target === this) {
            this.classList.add("hidden");
        }
    });
});

document.addEventListener("keydown", function(event) {
    if (event.key === "Escape") {
        document.querySelectorAll(".modal").forEach(modal => {
            modal.classList.add("hidden");
        });
    }
});

// =========================================
// NOTIFICATIONS
// =========================================

function showToast(message) {
    const toast = document.getElementById("toast");

    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

// Initial rendering
renderVehicles();
renderPackages();
updateStats();
