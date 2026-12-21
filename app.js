// ========================================
// VAIGAI GREEN - COMPLETE APP FUNCTIONALITY
// ========================================

document.addEventListener("DOMContentLoaded", () => {

    const modal = document.getElementById("bookingModal");
    const form = document.getElementById("pickupForm");
    const formArea = document.getElementById("bookingFormArea");
    const successArea = document.getElementById("successArea");

    const serviceInput = document.getElementById("serviceType");
    const bookingTitle = document.getElementById("bookingTitle");

    const destinationField = document.getElementById("destinationField");
    const destinationInput = document.getElementById("destination");

    const institutionField = document.getElementById("institutionField");
    const institutionInput = document.getElementById("institutionName");

    const dateInput = document.getElementById("pickupDate");
    const navbar = document.querySelector(".navbar");

    // Set minimum pickup date to today
    const now = new Date();
    const today = [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, "0"),
        String(now.getDate()).padStart(2, "0")
    ].join("-");

    dateInput.min = today;

    // OPEN BOOKING FORM
    function openBooking(service) {

        form.reset();

        formArea.hidden = false;
        successArea.hidden = true;

        serviceInput.value = service;
        bookingTitle.textContent = service;

        // Show destination only for shifting
        const isShifting = service === "Shift Clear Pickup";

        destinationField.style.display = isShifting ? "block" : "none";
        destinationInput.required = isShifting;

        // Institution details
        const isInstitution = service === "Institution Pickup";

        institutionField.style.display = isInstitution ? "block" : "none";
        institutionInput.required = isInstitution;

        modal.classList.add("show");
        modal.setAttribute("aria-hidden", "false");

        document.body.style.overflow = "hidden";

        document.getElementById("customerName").focus();
    }

    // CLOSE BOOKING FORM
    function closeBooking() {

        modal.classList.remove("show");
        modal.setAttribute("aria-hidden", "true");

        document.body.style.overflow = "";

        form.reset();
        formArea.hidden = false;
        successArea.hidden = true;
    }

    // ALL BOOKING BUTTONS
    document.querySelectorAll("[data-book]").forEach(button => {

        button.addEventListener("click", () => {

            const service = button.getAttribute("data-book");

            openBooking(service);

            navbar.classList.remove("open");
        });

    });

    // CLOSE BUTTON
    document.getElementById("closeBooking")
        .addEventListener("click", closeBooking);

    // CLICK OUTSIDE TO CLOSE
    modal.addEventListener("click", event => {

        if (event.target === modal) {
            closeBooking();
        }

    });

    // ESCAPE KEY
    document.addEventListener("keydown", event => {

        if (event.key === "Escape" && modal.classList.contains("show")) {
            closeBooking();
        }

    });

    // WATCH HOW IT WORKS BUTTON
    document.getElementById("watchButton")
        .addEventListener("click", () => {

            document.getElementById("how-it-works")
                .scrollIntoView({ behavior: "smooth" });

        });

    // MOBILE MENU
    document.getElementById("menuToggle")
        .addEventListener("click", () => {

            navbar.classList.toggle("open");

        });

    // CLOSE MOBILE MENU AFTER NAVIGATION
    navbar.querySelectorAll("a").forEach(link => {

        link.addEventListener("click", () => {
            navbar.classList.remove("open");
        });

    });

    // BOOKING SUBMISSION
    form.addEventListener("submit", async event => {

        event.preventDefault();

        if (!form.reportValidity()) {
            return;
        }

        const submitButton = document.getElementById("submitBooking");

        submitButton.disabled = true;
        submitButton.textContent = "Submitting...";

        const bookingData = Object.fromEntries(
            new FormData(form).entries()
        );

        try {

            const response = await fetch("/api/bookings", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(bookingData)

            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Booking failed");
            }

            // Show confirmation
            formArea.hidden = true;
            successArea.hidden = false;

            document.getElementById("bookingIdDisplay")
                .textContent = result.booking.bookingId;

            document.getElementById("bookingDetailsDisplay")
                .textContent =
                "Service: " + result.booking.service +
                " | Date: " + result.booking.date;

        } catch (error) {

            alert(
                "Unable to submit booking.\n" +
                error.message +
                "\nPlease check your server and try again."
            );

        } finally {

            submitButton.disabled = false;
            submitButton.textContent = "Confirm Booking";

        }

    });

    // DONE BUTTON
    document.getElementById("doneButton")
        .addEventListener("click", closeBooking);

});