
const whatsappNumber = "94772933601";

const fallbackImage =
    "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1000";

const vehicles = {
    "Toyota Prius": {
        image: "https://imagecdn.zigwheels.ae/large/gallery/color/40/997/toyota-prius-color-802224.jpg?tr=w-930",
        passengers: 4,
        luggage: 2,
        type: "Hybrid Car",
        rate: 100,
        description: "A comfortable hybrid vehicle suitable for city travel and long journeys.",
        features: ["Air Conditioning", "Comfortable Seating", "Hybrid Engine"]
    },

    "Toyota KDH": {
        image: "https://i.pinimg.com/736x/05/c1/9d/05c19d9b7a42e055038db38b5a1d7bef.jpg",
        passengers: 9,
        luggage: 5,
        type: "Van",
        rate: 150,
        description: "A spacious van suitable for families and group journeys.",
        features: ["Air Conditioning", "Spacious Interior", "Large Luggage Space"]
    },

    "Toyota Noah": {
        image: "https://static.carfromjapan.com/car_810eda4f-1ce8-4b30-905b-26bacd13e9a3",
        passengers: 7,
        luggage: 3,
        type: "Family Van",
        rate: 130,
        description: "A practical family vehicle with comfortable seating.",
        features: ["Air Conditioning", "Family Friendly", "Comfortable Interior"]
    },

    "Toyota Fortuner": {
        image: "https://img.autotrader.co.za/12648764",
        passengers: 7,
        luggage: 3,
        type: "SUV",
        rate: 180,
        description: "A premium SUV suitable for comfortable long-distance journeys.",
        features: ["Air Conditioning", "Premium Interior", "Spacious Cabin"]
    },

    "Toyota Axio": {
        image: "https://image.news.livedoor.com/newsimage/stf/8/0/8048a_1568_f088a548a2edc024d5939358ef66613d.jpg",
        passengers: 4,
        luggage: 2,
        type: "Sedan",
        rate: 110,
        description: "A comfortable sedan for everyday and business travel.",
        features: ["Air Conditioning", "Comfortable Seating", "Fuel Efficient"]
    },

    "Toyota Aqua": {
        image: "https://img.goo-net.com/sss/magazine/2022/04/21/1650527592.jpg",
        passengers: 4,
        luggage: 2,
        type: "Hybrid Car",
        rate: 90,
        description: "A compact and economical hybrid vehicle.",
        features: ["Hybrid Engine", "Air Conditioning", "Compact Design"]
    },

    "Toyota Vitz": {
        image: "images/toyota-vitz.jpg",
        passengers: 4,
        luggage: 2,
        type: "Hatchback",
        rate: 90,
        description: "A compact hatchback suitable for city travel and everyday journeys.",
        features: ["Air Conditioning", "Compact Design", "Fuel Efficient"]
    },

    "Toyota Corolla": {
        image: "https://media.toyota-gib.com/web/models/corolla/zre182r-gefnkn/zre182r-gefnkn-g1.jpg",
        passengers: 4,
        luggage: 2,
        type: "Sedan",
        rate: 120,
        description: "A reliable sedan offering comfortable passenger space.",
        features: ["Air Conditioning", "Comfortable Interior", "Spacious Boot"]
    },

    "Honda Vezel": {
        image: "https://img.goo-net.com/sss/magazine/2022/09/30/1664539197.jpg",
        passengers: 5,
        luggage: 2,
        type: "SUV",
        rate: 160,
        description: "A stylish SUV with a comfortable interior.",
        features: ["Air Conditioning", "Premium Design", "Spacious Cabin"]
    },

    "Toyota Hiace": {
        image: "https://n.sinaimg.cn/tj/crawl/163/w550h413/20221028/96c7-6ab336d63dc74a74826cccf9c2f9e73d.jpg",
        passengers: 10,
        luggage: 5,
        type: "Passenger Van",
        rate: 180,
        description: "A spacious passenger van for group transportation.",
        features: ["Air Conditioning", "Group Travel", "Large Interior"]
    }
};

// Handle failed vehicle images
function setupImageFallbacks() {
    document.querySelectorAll("img").forEach((img) => {
        img.addEventListener("error", function () {
            if (this.dataset.fallbackUsed === "true") {
                return;
            }

            this.dataset.fallbackUsed = "true";
            this.src = this.dataset.fallback || fallbackImage;
        });
    });
}

// Show vehicle details
function showVehicleDetails(vehicleName) {
    const vehicle = vehicles[vehicleName];

    if (!vehicle) return;

    const modal = document.getElementById("vehicleModal");
    const modalImage = document.getElementById("modalVehicleImage");

    modalImage.dataset.fallback = fallbackImage;
    modalImage.dataset.fallbackUsed = "false";
    modalImage.src = vehicle.image;

    document.getElementById("modalVehicleName").textContent = vehicleName;
    document.getElementById("modalVehicleDescription").textContent = vehicle.description;
    document.getElementById("modalPassengers").textContent = vehicle.passengers;
    document.getElementById("modalLuggage").textContent = vehicle.luggage + " bags";
    document.getElementById("modalType").textContent = vehicle.type;
    document.getElementById("modalRate").textContent = "Rs. " + vehicle.rate + " / km";

    const featuresList = document.getElementById("modalFeatures");
    featuresList.innerHTML = "";

    vehicle.features.forEach((feature) => {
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

// Select a vehicle
function selectVehicle(vehicleName) {
    const vehicleSelect = document.getElementById("vehicle");

    vehicleSelect.value = vehicleName;
    calculatePrice();

    closeVehicleDetails();

    document.getElementById("booking").scrollIntoView({
        behavior: "smooth"
    });
}

// Calculate estimated trip price
function calculatePrice() {
    const vehicleName = document.getElementById("vehicle").value;
    const distance = Number(document.getElementById("distance").value);
    const priceElement = document.getElementById("estimatedPrice");

    if (!vehicleName || !distance || distance <= 0) {
        priceElement.textContent = "Rs. 0";
        return;
    }

    const vehicle = vehicles[vehicleName];
    const total = vehicle.rate * distance;

    priceElement.textContent = "Rs. " + total.toLocaleString("en-LK");
}

// Booking form
document.getElementById("bookingForm").addEventListener("submit", function (event) {
    event.preventDefault();

    const name = document.getElementById("customerName").value.trim();
    const phone = document.getElementById("customerPhone").value.trim();
    const vehicleName = document.getElementById("vehicle").value;
    const date = document.getElementById("travelDate").value;
    const pickup = document.getElementById("pickup").value.trim();
    const destination = document.getElementById("destination").value.trim();
    const distance = Number(document.getElementById("distance").value);

    if (!vehicles[vehicleName] || distance <= 0) {
        alert("Please select a vehicle and enter a valid distance.");
        return;
    }

    const estimatedPrice = vehicles[vehicleName].rate * distance;

    const message = `
Hello D Travels! I would like to make a booking inquiry.

Customer Name: ${name}
Phone Number: ${phone}
Vehicle: ${vehicleName}
Travel Date: ${date}
Pickup Location: ${pickup}
Destination: ${destination}
Estimated Distance: ${distance} KM
Estimated Price: Rs. ${estimatedPrice.toLocaleString("en-LK")}

Please confirm the availability and final price. Thank you!
    `;

    const whatsappURL =
        "https://wa.me/" + whatsappNumber + "?text=" + encodeURIComponent(message);

    window.open(whatsappURL, "_blank");
});

// Update price when vehicle or distance changes
document.getElementById("vehicle").addEventListener("change", calculatePrice);
document.getElementById("distance").addEventListener("input", calculatePrice);

// Set minimum travel date to today
const today = new Date();
const localToday = new Date(
    today.getTime() - today.getTimezoneOffset() * 60000
).toISOString().split("T")[0];

document.getElementById("travelDate").min = localToday;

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

setupImageFallbacks();
