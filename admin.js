
/* =========================================
   D TRAVELS ADMIN DASHBOARD
   Supabase Database + Authentication
========================================= */

const SUPABASE_URL = "https://tpbkhjorhvcahkhjwvdb.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
    "sb_publishable_AxWh42L5iGTFumxt__ClWA_YCD0Oxj6";

const ADMIN_UID = "5158fecf-f2d8-4f19-8647-0980d34a044e";

const STORAGE_BUCKET = "vehicle-images";

const VEHICLES_KEY = "dTravelsVehicles";
const PACKAGES_KEY = "dTravelsPackages";

const fallbackImage =
    "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1000";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);

/* =========================================
   APPLICATION DATA
========================================= */

let vehicles = [];
let packages = [];

const loginScreen = document.getElementById("loginScreen");
const dashboard = document.getElementById("dashboard");

const vehicleModal = document.getElementById("vehicleModal");
const packageModal = document.getElementById("packageModal");

const vehicleForm = document.getElementById("vehicleForm");
const packageForm = document.getElementById("packageForm");

/* =========================================
   GENERAL HELPERS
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

function showToast(message) {
    const toast = document.getElementById("toast");

    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}

function showError(error, fallbackMessage) {
    console.error(error);

    showToast(
        error?.message
            ? `${fallbackMessage}: ${error.message}`
            : fallbackMessage
    );
}

function setButtonLoading(button, loading, loadingText = "Saving...") {
    if (loading) {
        button.dataset.originalText = button.textContent;
        button.disabled = true;
        button.textContent = loadingText;
    } else {
        button.disabled = false;
        button.textContent =
            button.dataset.originalText || button.textContent;
    }
}

/* =========================================
   AUTHENTICATION
========================================= */

function showLogin() {
    dashboard.classList.add("hidden");
    loginScreen.classList.remove("hidden");
}

async function verifyAdminSession() {
    const {
        data: { session },
        error
    } = await supabaseClient.auth.getSession();

    if (error) {
        console.error("Session error:", error);
        showLogin();
        return;
    }

    if (!session) {
        showLogin();
        return;
    }

    if (session.user.id !== ADMIN_UID) {
        await supabaseClient.auth.signOut();

        showLogin();

        document.getElementById("loginError").textContent =
            "This account does not have administrator access.";

        return;
    }

    await showDashboard();
}

document.getElementById("loginForm").addEventListener(
    "submit",
    async function(event) {

        event.preventDefault();

        const email = document.getElementById("username").value.trim();
        const password = document.getElementById("password").value;

        const loginButton = document.getElementById("loginButton");
        const errorElement = document.getElementById("loginError");

        errorElement.textContent = "";

        setButtonLoading(loginButton, true, "Signing in...");

        try {

            const { data, error } =
                await supabaseClient.auth.signInWithPassword({
                    email,
                    password
                });

            if (error) throw error;

            if (!data.user || data.user.id !== ADMIN_UID) {

                await supabaseClient.auth.signOut();

                throw new Error(
                    "This account is not authorised to access the dashboard."
                );
            }

            document.getElementById("loginForm").reset();

            await showDashboard();

            showToast("Welcome to D Travels!");

        } catch (error) {

            console.error("Login error:", error);

            errorElement.textContent =
                error.message || "Unable to sign in. Please try again.";

        } finally {

            setButtonLoading(loginButton, false);

        }
    }
);

document.getElementById("logoutBtn").addEventListener(
    "click",
    async function() {

        const { error } = await supabaseClient.auth.signOut();

        if (error) {
            showError(error, "Unable to log out");
            return;
        }

        vehicles = [];
        packages = [];

        showLogin();

        showToast("You have been logged out.");

    }
);

/* =========================================
   LOAD DASHBOARD
========================================= */

async function showDashboard() {

    loginScreen.classList.add("hidden");
    dashboard.classList.remove("hidden");

    await loadDashboardData();

    await checkForLegacyDataImport();

}

async function loadDashboardData() {

    document.getElementById("vehicleList").innerHTML =
        '<p class="muted">Loading vehicles...</p>';

    document.getElementById("packageList").innerHTML =
        '<p class="muted">Loading packages...</p>';

    try {

        const [vehicleResult, packageResult] = await Promise.all([

            supabaseClient
                .from("vehicles")
                .select("*")
                .order("created_at", { ascending: true }),

            supabaseClient
                .from("packages")
                .select("*")
                .order("created_at", { ascending: true })

        ]);

        if (vehicleResult.error) throw vehicleResult.error;
        if (packageResult.error) throw packageResult.error;

        vehicles = vehicleResult.data || [];
        packages = packageResult.data || [];

        renderVehicles();
        renderPackages();
        updateStats();

    } catch (error) {

        showError(error, "Unable to load dashboard data");

        document.getElementById("vehicleList").innerHTML =
            '<p class="muted">Unable to load vehicles.</p>';

        document.getElementById("packageList").innerHTML =
            '<p class="muted">Unable to load packages.</p>';

    }
}

/* =========================================
   ONE-TIME LOCALSTORAGE MIGRATION
========================================= */

function getLegacyData(key) {

    try {

        const saved = localStorage.getItem(key);

        if (!saved) return [];

        const parsed = JSON.parse(saved);

        return Array.isArray(parsed) ? parsed : [];

    } catch (error) {

        console.error("Legacy data reading error:", error);

        return [];

    }
}

async function checkForLegacyDataImport() {

    // Only offer migration when BOTH Supabase tables are empty.
    if (vehicles.length > 0 || packages.length > 0) {
        return;
    }

    const oldVehicles = getLegacyData(VEHICLES_KEY);
    const oldPackages = getLegacyData(PACKAGES_KEY);

    if (oldVehicles.length === 0 && oldPackages.length === 0) {
        return;
    }

    const shouldImport = confirm(
        "We found your existing D Travels data in this browser.\n\n" +
        "Vehicles found: " + oldVehicles.length + "\n" +
        "Packages found: " + oldPackages.length + "\n\n" +
        "Would you like to import this existing data into Supabase now?\n\n" +
        "Your original browser data will not be deleted."
    );

    if (!shouldImport) {
        showToast("Existing browser data was left unchanged.");
        return;
    }

    try {

        showToast("Importing your existing data...");

        const vehicleRows = [];

        for (const vehicle of oldVehicles) {

            let image = vehicle.image || fallbackImage;

            if (image.startsWith("data:image/")) {
                image = await uploadImageSource(image, "vehicles");
            }

            vehicleRows.push({
                name: vehicle.name || "Unnamed Vehicle",
                image,
                passengers: Number(vehicle.passengers || 4),
                luggage: Number(vehicle.luggage || 0),
                type: vehicle.type || vehicle.vehicle_type || "Vehicle",
                rate: Number(vehicle.rate ?? vehicle.rate_per_km ?? 0),
                description: vehicle.description || "",
                features: Array.isArray(vehicle.features)
                    ? vehicle.features
                    : [],
                available: vehicle.available !== false
            });

        }

        const packageRows = [];

        for (const item of oldPackages) {

            let image = item.image || fallbackImage;

            if (image.startsWith("data:image/")) {
                image = await uploadImageSource(image, "packages");
            }

            packageRows.push({
                name: item.name || "Travel Package",
                destination: item.destination || "",
                duration: item.duration || "",
                price: Number(item.price || 0),
                description: item.description || "",
                image,
                active: item.active !== false
            });

        }

        if (vehicleRows.length > 0) {

            const { error } = await supabaseClient
                .from("vehicles")
                .insert(vehicleRows);

            if (error) throw error;

        }

        if (packageRows.length > 0) {

            const { error } = await supabaseClient
                .from("packages")
                .insert(packageRows);

            if (error) throw error;

        }

        await loadDashboardData();

        showToast("Your existing data was imported successfully!");

    } catch (error) {

        showError(error, "Data import failed");

        await loadDashboardData();

    }
}

/* =========================================
   IMAGE PROCESSING
========================================= */

function compressImage(blob) {

    return new Promise((resolve, reject) => {

        const objectURL = URL.createObjectURL(blob);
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

            URL.revokeObjectURL(objectURL);

            canvas.toBlob(
                result => {
                    if (!result) {
                        reject(new Error("Image processing failed."));
                        return;
                    }

                    if (result.size > 5 * 1024 * 1024) {
                        reject(new Error(
                            "Image is still larger than 5 MB. Please choose a smaller photo."
                        ));
                        return;
                    }

                    resolve(result);
                },
                "image/jpeg",
                0.75
            );

        };

        image.onerror = function() {

            URL.revokeObjectURL(objectURL);

            reject(new Error("Unable to read this image."));

        };

        image.src = objectURL;

    });
}

async function processImageFile(file) {

    if (!file) return null;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        throw new Error("Please select a JPG, PNG or WebP image.");
    }

    if (file.size > 10 * 1024 * 1024) {
        throw new Error("Please choose an image smaller than 10 MB.");
    }

    return await compressImage(file);
}

async function uploadImageBlob(blob, folder) {

    const filePath =
        folder + "/" + crypto.randomUUID() + ".jpg";

    const { error } = await supabaseClient
        .storage
        .from(STORAGE_BUCKET)
        .upload(filePath, blob, {
            contentType: "image/jpeg",
            cacheControl: "3600",
            upsert: false
        });

    if (error) throw error;

    const { data } = supabaseClient
        .storage
        .from(STORAGE_BUCKET)
        .getPublicUrl(filePath);

    return data.publicUrl;
}

async function uploadImageSource(dataURL, folder) {

    const response = await fetch(dataURL);

    const originalBlob = await response.blob();

    const compressedBlob = await compressImage(originalBlob);

    return await uploadImageBlob(compressedBlob, folder);
}

async function uploadSelectedImage(inputId, existingImage, folder) {

    const file = document.getElementById(inputId).files[0];

    if (!file) {
        return existingImage || fallbackImage;
    }

    const compressedBlob = await processImageFile(file);

    return await uploadImageBlob(compressedBlob, folder);
}

/* =========================================
   IMAGE PREVIEWS
========================================= */

function setupImagePreview(inputId, previewId) {

    const input = document.getElementById(inputId);
    const preview = document.getElementById(previewId);

    input.addEventListener("change", async function() {

        preview.innerHTML = "";

        const file = this.files[0];

        if (!file) return;

        try {

            const blob = await processImageFile(file);

            const image = document.createElement("img");

            image.src = URL.createObjectURL(blob);

            preview.appendChild(image);

        } catch (error) {

            alert(error.message);

            input.value = "";

        }

    });
}

setupImagePreview("vehicleImage", "vehicleImagePreview");
setupImagePreview("packageImage", "packageImagePreview");

/* =========================================
   NAVIGATION
========================================= */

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

/* =========================================
   DASHBOARD STATISTICS
========================================= */

function updateStats() {

    document.getElementById("vehicleCount").textContent =
        vehicles.length;

    document.getElementById("availableCount").textContent =
        vehicles.filter(vehicle => vehicle.available === true).length;

    document.getElementById("packageCount").textContent =
        packages.length;

}

/* =========================================
   VEHICLE MANAGEMENT
========================================= */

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

                <p>Rs. ${Number(vehicle.rate || 0).toLocaleString("en-LK")} / km</p>

                <small>
                    ${escapeHTML(vehicle.type || "Vehicle")} ·
                    ${Number(vehicle.passengers || 0)} passengers ·
                    ${Number(vehicle.luggage || 0)} bags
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

    document.getElementById("vehicleId").value =
        vehicle?.id || "";

    document.getElementById("vehicleName").value =
        vehicle?.name || "";

    document.getElementById("vehicleType").value =
        vehicle?.type || "";

    document.getElementById("vehicleRate").value =
        vehicle?.rate ?? "";

    document.getElementById("vehiclePassengers").value =
        vehicle?.passengers ?? 4;

    document.getElementById("vehicleLuggage").value =
        vehicle?.luggage ?? 2;

    document.getElementById("vehicleDescription").value =
        vehicle?.description || "";

    document.getElementById("vehicleFeatures").value =
        vehicle?.features?.join(", ") || "";

    document.getElementById("vehicleAvailable").checked =
        vehicle ? vehicle.available === true : true;

    if (vehicle?.image) {

        document.getElementById("vehicleImagePreview").innerHTML =
            `<img src="${escapeHTML(vehicle.image)}" alt="Current vehicle photo">`;

    }

    vehicleModal.classList.remove("hidden");
}

document.getElementById("addVehicleBtn").addEventListener("click", () => {
    openVehicleModal();
});

document.getElementById("vehicleList").addEventListener("click", async function(event) {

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

        if (!confirm(`Are you sure you want to delete ${vehicle.name}?`)) {
            return;
        }

        try {

            const { error } = await supabaseClient
                .from("vehicles")
                .delete()
                .eq("id", id);

            if (error) throw error;

            await loadDashboardData();

            showToast("Vehicle deleted successfully.");

        } catch (error) {

            showError(error, "Unable to delete vehicle");

        }

    }

});

vehicleForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const submitButton = vehicleForm.querySelector('[type="submit"]');

    setButtonLoading(submitButton, true, "Saving...");

    try {

        const id = document.getElementById("vehicleId").value;

        const existingVehicle = vehicles.find(
            vehicle => vehicle.id === id
        );

        const name = document.getElementById("vehicleName").value.trim();

        const duplicate = vehicles.some(vehicle =>
            vehicle.name.toLowerCase() === name.toLowerCase() &&
            vehicle.id !== id
        );

        if (duplicate) {
            throw new Error("A vehicle with this name already exists.");
        }

        const image = await uploadSelectedImage(
            "vehicleImage",
            existingVehicle?.image,
            "vehicles"
        );

        const vehicleData = {

            name,

            image,

            type: document.getElementById("vehicleType").value.trim(),

            rate: Number(document.getElementById("vehicleRate").value),

            passengers: Number(
                document.getElementById("vehiclePassengers").value
            ),

            luggage: Number(
                document.getElementById("vehicleLuggage").value
            ),

            description: document.getElementById("vehicleDescription").value.trim(),

            features: document.getElementById("vehicleFeatures").value
                .split(",")
                .map(feature => feature.trim())
                .filter(Boolean),

            available: document.getElementById("vehicleAvailable").checked,

            updated_at: new Date().toISOString()

        };

        let result;

        if (id) {

            result = await supabaseClient
                .from("vehicles")
                .update(vehicleData)
                .eq("id", id);

        } else {

            result = await supabaseClient
                .from("vehicles")
                .insert(vehicleData);

        }

        if (result.error) throw result.error;

        vehicleModal.classList.add("hidden");

        await loadDashboardData();

        showToast(id ? "Vehicle updated successfully!" : "Vehicle added successfully!");

    } catch (error) {

        showError(error, "Unable to save vehicle");

    } finally {

        setButtonLoading(submitButton, false);

    }

});

/* =========================================
   PACKAGE MANAGEMENT
========================================= */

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

                <p>Rs. ${Number(item.price || 0).toLocaleString("en-LK")}</p>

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

    document.getElementById("packageId").value =
        item?.id || "";

    document.getElementById("packageName").value =
        item?.name || "";

    document.getElementById("packageDestination").value =
        item?.destination || "";

    document.getElementById("packageDuration").value =
        item?.duration || "";

    document.getElementById("packagePrice").value =
        item?.price ?? "";

    document.getElementById("packageDescription").value =
        item?.description || "";

    document.getElementById("packageActive").checked =
        item ? item.active === true : true;

    if (item?.image) {

        document.getElementById("packageImagePreview").innerHTML =
            `<img src="${escapeHTML(item.image)}" alt="Current package photo">`;

    }

    packageModal.classList.remove("hidden");
}

document.getElementById("addPackageBtn").addEventListener("click", () => {
    openPackageModal();
});

document.getElementById("packageList").addEventListener("click", async function(event) {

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

        if (!confirm(`Are you sure you want to delete ${item.name}?`)) {
            return;
        }

        try {

            const { error } = await supabaseClient
                .from("packages")
                .delete()
                .eq("id", id);

            if (error) throw error;

            await loadDashboardData();

            showToast("Package deleted successfully.");

        } catch (error) {

            showError(error, "Unable to delete package");

        }

    }

});

packageForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const submitButton = packageForm.querySelector('[type="submit"]');

    setButtonLoading(submitButton, true, "Saving...");

    try {

        const id = document.getElementById("packageId").value;

        const existing = packages.find(item => item.id === id);

        const image = await uploadSelectedImage(
            "packageImage",
            existing?.image,
            "packages"
        );

        const packageData = {

            name: document.getElementById("packageName").value.trim(),

            destination: document.getElementById("packageDestination").value.trim(),

            duration: document.getElementById("packageDuration").value.trim(),

            price: Number(document.getElementById("packagePrice").value),

            description: document.getElementById("packageDescription").value.trim(),

            image,

            active: document.getElementById("packageActive").checked

        };

        let result;

        if (id) {

            result = await supabaseClient
                .from("packages")
                .update(packageData)
                .eq("id", id);

        } else {

            result = await supabaseClient
                .from("packages")
                .insert(packageData);

        }

        if (result.error) throw result.error;

        packageModal.classList.add("hidden");

        await loadDashboardData();

        showToast(id ? "Package updated successfully!" : "Package added successfully!");

    } catch (error) {

        showError(error, "Unable to save package");

    } finally {

        setButtonLoading(submitButton, false);

    }

});

/* =========================================
   MODAL CONTROLS
========================================= */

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

/* =========================================
   START ADMIN DASHBOARD
========================================= */

verifyAdminSession();
