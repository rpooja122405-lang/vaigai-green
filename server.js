// ========================================
// VAIGAI GREEN - NODE.JS SERVER
// ========================================

const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();

const PORT = process.env.PORT || 5000;

// Booking storage file
const bookingFile = path.join(__dirname, "bookings.json");

// Middleware
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: true }));

// Prevent public access to booking data
app.use("/bookings.json", (req, res) => {
    res.status(403).json({
        message: "Access denied"
    });
});

// Serve website files
app.use(express.static(__dirname));

// Create booking file if not available
async function initializeBookings() {

    try {

        await fs.promises.access(bookingFile);

    } catch {

        await fs.promises.writeFile(
            bookingFile,
            JSON.stringify([], null, 2)
        );

    }

}

// HOME PAGE
app.get("/", (req, res) => {

    res.sendFile(path.join(__dirname, "index.html"));

});

// CREATE BOOKING
app.post("/api/bookings", async (req, res) => {

    try {

        const {
            name,
            phone,
            email,
            service,
            place,
            institutionName,
            address,
            destination,
            date,
            shift,
            waste,
            quantity,
            notes
        } = req.body;

        // Required field validation
        if (
            !name ||
            !phone ||
            !service ||
            !place ||
            !address ||
            !date ||
            !shift ||
            !waste
        ) {

            return res.status(400).json({
                message: "Please fill all required fields."
            });

        }

        // Phone validation
        if (!/^[6-9]\d{9}$/.test(phone)) {

            return res.status(400).json({
                message: "Enter a valid 10-digit mobile number."
            });

        }

        // Date validation
        const pickupDate = new Date(date + "T00:00:00");
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (
            Number.isNaN(pickupDate.getTime()) ||
            pickupDate < today
        ) {

            return res.status(400).json({
                message: "Please select a valid future pickup date."
            });

        }

        const allowedServices = [
            "Daily Waste Pickup",
            "Shift Clear Pickup",
            "Institution Pickup"
        ];

        if (!allowedServices.includes(service)) {

            return res.status(400).json({
                message: "Invalid pickup service."
            });

        }

        if (
            service === "Shift Clear Pickup" &&
            !destination
        ) {

            return res.status(400).json({
                message: "Destination address is required for shifting."
            });

        }

        if (
            service === "Institution Pickup" &&
            !institutionName
        ) {

            return res.status(400).json({
                message: "Institution name is required."
            });

        }

        // Read existing bookings
        const fileData = await fs.promises.readFile(
            bookingFile,
            "utf8"
        );

        const bookings = JSON.parse(fileData);

        // Create booking
        const booking = {

            bookingId:
                "VG" +
                Date.now().toString() +
                Math.floor(Math.random() * 1000),

            name: String(name).trim(),

            phone: String(phone).trim(),

            email: String(email || "").trim(),

            service,

            place,

            institutionName: String(institutionName || "").trim(),

            address: String(address).trim(),

            destination: String(destination || "").trim(),

            date,

            shift,

            waste,

            quantity: quantity || "",

            notes: String(notes || "").trim(),

            status: "Pending",

            createdAt: new Date().toISOString()

        };

        // Save booking
        bookings.push(booking);

        await fs.promises.writeFile(
            bookingFile,
            JSON.stringify(bookings, null, 2)
        );

        // Send confirmation
        res.status(201).json({

            success: true,

            message: "Booking successfully submitted.",

            booking: {
                bookingId: booking.bookingId,
                service: booking.service,
                date: booking.date,
                status: booking.status
            }

        });

    } catch (error) {

        console.error("Booking error:", error);

        res.status(500).json({
            message: "Server error. Please try again."
        });

    }

});

// START SERVER
async function startServer() {

    await initializeBookings();

    app.listen(PORT, () => {

        console.log("--------------------------------");
        console.log("VAIGAI GREEN SERVER STARTED");
        console.log("--------------------------------");
        console.log(`Website: http://localhost:${PORT}`);
        console.log("Booking API: /api/bookings");
        console.log("Booking storage: bookings.json");
        console.log("--------------------------------");

    });

}

startServer().catch(error => {

    console.error("Unable to start server:", error);

});