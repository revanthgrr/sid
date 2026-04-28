// ============================================================
//  MedQueue — Clinic Appointment Booking System
//  Tech: Vue.js 2 + jQuery + Bootstrap 5 + JSON (in-memory)
// ============================================================

// ---------- Sample Doctor Data (JSON) ----------
var doctorsData = [
    {
        id: 1,
        name: "Dr. Ananya Sharma",
        specialization: "General Physician",
        timing: "9:00 AM – 1:00 PM",
        room: "101",
        experience: 12,
        available: true,
        color: "#3a7a4f",
        initials: "AS"
    },
    {
        id: 2,
        name: "Dr. Rajesh Patel",
        specialization: "Cardiologist",
        timing: "10:00 AM – 3:00 PM",
        room: "205",
        experience: 18,
        available: true,
        color: "#2a7b9b",
        initials: "RP"
    },
    {
        id: 3,
        name: "Dr. Priya Nair",
        specialization: "Dermatologist",
        timing: "11:00 AM – 4:00 PM",
        room: "302",
        experience: 8,
        available: true,
        color: "#c4862a",
        initials: "PN"
    },
    {
        id: 4,
        name: "Dr. Mohammed Khan",
        specialization: "Orthopedic",
        timing: "9:00 AM – 12:00 PM",
        room: "108",
        experience: 15,
        available: false,
        color: "#b04a3a",
        initials: "MK"
    },
    {
        id: 5,
        name: "Dr. Sneha Reddy",
        specialization: "Pediatrician",
        timing: "2:00 PM – 6:00 PM",
        room: "110",
        experience: 10,
        available: true,
        color: "#2d8a4e",
        initials: "SR"
    },
    {
        id: 6,
        name: "Dr. Vikram Singh",
        specialization: "ENT Specialist",
        timing: "10:00 AM – 2:00 PM",
        room: "204",
        experience: 14,
        available: true,
        color: "#6b4e9b",
        initials: "VS"
    },
    {
        id: 7,
        name: "Dr. Kavitha Menon",
        specialization: "Gynecologist",
        timing: "9:30 AM – 1:30 PM",
        room: "310",
        experience: 16,
        available: true,
        color: "#a3456b",
        initials: "KM"
    },
    {
        id: 8,
        name: "Dr. Arun Joshi",
        specialization: "Neurologist",
        timing: "11:00 AM – 3:00 PM",
        room: "405",
        experience: 20,
        available: true,
        color: "#3d6b8e",
        initials: "AJ"
    },
    {
        id: 9,
        name: "Dr. Fatima Sheikh",
        specialization: "Ophthalmologist",
        timing: "10:00 AM – 2:00 PM",
        room: "112",
        experience: 11,
        available: false,
        color: "#5a8a5e",
        initials: "FS"
    },
    {
        id: 10,
        name: "Dr. Sanjay Gupta",
        specialization: "General Physician",
        timing: "2:00 PM – 6:00 PM",
        room: "103",
        experience: 9,
        available: true,
        color: "#4a7a6b",
        initials: "SG"
    },
    {
        id: 11,
        name: "Dr. Meera Iyer",
        specialization: "Psychiatrist",
        timing: "10:00 AM – 1:00 PM",
        room: "501",
        experience: 13,
        available: true,
        color: "#7b5ea0",
        initials: "MI"
    },
    {
        id: 12,
        name: "Dr. Ravi Deshmukh",
        specialization: "Urologist",
        timing: "9:00 AM – 12:30 PM",
        room: "208",
        experience: 17,
        available: true,
        color: "#2a6b6b",
        initials: "RD"
    }
];

// ---------- Time Slot Helpers ----------
// Parse a doctor's timing string like "9:00 AM – 1:00 PM" into minute offsets
// from midnight. Returns null if the format isn't recognized.
function parseDoctorTiming(timing) {
    if (!timing) return null;
    var parts = timing.split(/[–\-]/);
    if (parts.length !== 2) return null;
    var start = parseTimeToMinutes(parts[0]);
    var end = parseTimeToMinutes(parts[1]);
    if (start === null || end === null || end <= start) return null;
    return { start: start, end: end };
}

function parseTimeToMinutes(str) {
    var m = str.trim().match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)?$/i);
    if (!m) return null;
    var h = parseInt(m[1], 10);
    var min = m[2] ? parseInt(m[2], 10) : 0;
    var period = m[3] ? m[3].toUpperCase() : null;
    if (period === "PM" && h < 12) h += 12;
    if (period === "AM" && h === 12) h = 0;
    return h * 60 + min;
}

function minutesToHHMM(mins) {
    var h = Math.floor(mins / 60);
    var m = mins % 60;
    return (h < 10 ? "0" + h : h) + ":" + (m < 10 ? "0" + m : m);
}

function minutesToLabel(mins) {
    var h = Math.floor(mins / 60);
    var m = mins % 60;
    var period = h >= 12 ? "PM" : "AM";
    var hour12 = h % 12 === 0 ? 12 : h % 12;
    return hour12 + ":" + (m < 10 ? "0" + m : m) + " " + period;
}

// ---------- Priority Calculation Function ----------
function calculatePriority(age, severity, returning) {
    var score = 0;

    // Age factor (max 30 points)
    if (age >= 70) {
        score += 30;
    } else if (age >= 60) {
        score += 22;
    } else if (age >= 50) {
        score += 15;
    } else if (age <= 5) {
        score += 25;
    } else if (age <= 12) {
        score += 18;
    } else {
        score += 5;
    }

    // Severity factor (max 50 points)
    var severityScores = {
        critical: 50,
        high: 35,
        moderate: 18,
        low: 5
    };
    score += severityScores[severity] || 0;

    // Returning patient factor (max 20 points)
    if (returning === "yes") {
        score += 20;
    }

    // Cap at 100
    return Math.min(score, 100);
}

// ---------- Vue Application ----------
new Vue({
    el: "#app",

    data: {
        currentPage: "home",

        // Navigation items
        navItems: [
            { id: "home", label: "Home", icon: "bi bi-house" },
            { id: "doctors", label: "Doctors", icon: "bi bi-people" },
            { id: "book", label: "Book", icon: "bi bi-calendar-plus" },
            { id: "queue", label: "Queue", icon: "bi bi-list-ol" }
        ],

        // Doctor data
        doctors: doctorsData,
        doctorSearch: "",
        specFilter: "",

        // Booking form
        form: {
            name: "",
            age: "",
            gender: "",
            phone: "",
            doctorId: "",
            severity: "",
            symptoms: "",
            date: "",
            timeSlot: "",
            returning: "no"
        },

        // Appointments list (JSON array in memory)
        appointments: [],
        nextId: 1,

        // Queue sort mode
        queueSort: "priority",

        // Modal
        showModal: false,
        lastBooked: {}
    },

    computed: {
        // Today's date in YYYY-MM-DD for the date input min attribute
        todayDate: function () {
            var d = new Date();
            return d.toISOString().split("T")[0];
        },

        // Formatted today's date for dashboard
        todayFormatted: function () {
            var days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
            var months = ["January", "February", "March", "April", "May", "June",
                          "July", "August", "September", "October", "November", "December"];
            var d = new Date();
            return days[d.getDay()] + ", " + months[d.getMonth()] + " " + d.getDate() + ", " + d.getFullYear();
        },

        // Greeting based on time of day
        greetingMessage: function () {
            var hour = new Date().getHours();
            if (hour < 12) return "Good Morning ☀️";
            if (hour < 17) return "Good Afternoon";
            return "Good Evening";
        },

        // Unique specializations for filter dropdown
        specializations: function () {
            var specs = [];
            this.doctors.forEach(function (d) {
                if (specs.indexOf(d.specialization) === -1) {
                    specs.push(d.specialization);
                }
            });
            return specs.sort();
        },

        // Filtered doctors list
        filteredDoctors: function () {
            var search = this.doctorSearch.toLowerCase();
            var spec = this.specFilter;
            return this.doctors.filter(function (d) {
                var matchSearch = d.name.toLowerCase().indexOf(search) !== -1 ||
                    d.specialization.toLowerCase().indexOf(search) !== -1;
                var matchSpec = !spec || d.specialization === spec;
                return matchSearch && matchSpec;
            });
        },

        // Only available doctors for booking
        availableDoctors: function () {
            return this.doctors.filter(function (d) { return d.available; });
        },

        // Appointments sorted by the selected queue sort mode.
        // Falls back to priority when timeSlot/date are missing so legacy
        // entries don't get scrambled in chronological mode.
        sortedAppointments: function () {
            var mode = this.queueSort;
            var list = this.appointments.slice();

            var chronoKey = function (a) {
                var date = a.date || "9999-12-31";
                var slot = a.timeSlot || "23:59";
                return date + "T" + slot;
            };

            list.sort(function (a, b) {
                if (mode === "chronological" || mode === "chronological-desc") {
                    var ka = chronoKey(a);
                    var kb = chronoKey(b);
                    if (ka === kb) return b.priority - a.priority;
                    if (mode === "chronological-desc") return ka < kb ? 1 : -1;
                    return ka < kb ? -1 : 1;
                }
                if (mode === "priority-asc") return a.priority - b.priority;
                return b.priority - a.priority;
            });

            return list;
        },

        // Live priority score from form inputs
        livePriorityScore: function () {
            if (!this.form.severity) return 0;
            return calculatePriority(
                this.form.age || 0,
                this.form.severity,
                this.form.returning
            );
        },

        priorityPercent: function () {
            return this.livePriorityScore;
        },

        priorityColor: function () {
            var s = this.livePriorityScore;
            if (s >= 70) return "#c0392b";
            if (s >= 50) return "#d47a2a";
            if (s >= 30) return "#c4a820";
            return "#2d8a4e";
        },

        priorityLevel: function () {
            var s = this.livePriorityScore;
            if (s >= 70) return "critical";
            if (s >= 50) return "high";
            if (s >= 30) return "moderate";
            return "low";
        },

        priorityLevelText: function () {
            var levels = { critical: "Critical Priority", high: "High Priority", moderate: "Moderate Priority", low: "Low Priority" };
            return levels[this.priorityLevel];
        },

        priorityLevelIcon: function () {
            var icons = {
                critical: "bi bi-exclamation-triangle-fill",
                high: "bi bi-exclamation-circle-fill",
                moderate: "bi bi-info-circle-fill",
                low: "bi bi-check-circle-fill"
            };
            return icons[this.priorityLevel];
        },

        // Breakdown for preview panel
        priorityBreakdown: function () {
            var age = this.form.age || 0;
            var agePoints = 0;
            if (age >= 70) agePoints = 30;
            else if (age >= 60) agePoints = 22;
            else if (age >= 50) agePoints = 15;
            else if (age <= 5) agePoints = 25;
            else if (age <= 12) agePoints = 18;
            else agePoints = 5;

            var sevMap = { critical: 50, high: 35, moderate: 18, low: 5 };
            var sevPoints = sevMap[this.form.severity] || 0;

            var retPoints = this.form.returning === "yes" ? 20 : 0;

            return [
                { label: "Age Factor", points: agePoints, max: 30 },
                { label: "Severity", points: sevPoints, max: 50 },
                { label: "Returning Patient", points: retPoints, max: 20 }
            ];
        },

        // Generate 30-minute time slots within the selected doctor's timing window.
        // Slots already booked for the same doctor on the same date are flagged.
        availableTimeSlots: function () {
            if (!this.form.doctorId) return [];
            var doc = this.doctors.find(function (d) { return d.id === this.form.doctorId; }.bind(this));
            if (!doc) return [];

            var range = parseDoctorTiming(doc.timing);
            if (!range) return [];

            var selectedDate = this.form.date;
            var takenForDoctor = {};
            this.appointments.forEach(function (a) {
                if (a.doctorId === doc.id && a.date === selectedDate && a.timeSlot) {
                    takenForDoctor[a.timeSlot] = true;
                }
            });

            var slots = [];
            for (var mins = range.start; mins + 30 <= range.end; mins += 30) {
                var value = minutesToHHMM(mins);
                slots.push({
                    value: value,
                    label: minutesToLabel(mins),
                    taken: !!takenForDoctor[value]
                });
            }
            return slots;
        }
    },

    watch: {
        // Clear a previously-picked slot when the doctor or date changes,
        // so the user is never left with a slot that no longer applies.
        "form.doctorId": function () { this.form.timeSlot = ""; },
        "form.date": function () { this.form.timeSlot = ""; }
    },

    methods: {
        // Navigate to booking page with doctor pre-selected
        selectDoctor: function (doctor) {
            this.form.doctorId = doctor.id;
            this.currentPage = "book";
            // jQuery: scroll to top smoothly
            $("html, body").animate({ scrollTop: 0 }, 400);
        },

        // Count future appointments for a specific doctor
        futureAppointmentCount: function (doctorId) {
            var today = this.todayDate;
            return this.appointments.filter(function (a) {
                return a.doctorId === doctorId && a.date >= today;
            }).length;
        },

        // Submit the appointment form
        submitAppointment: function () {
            // Validate using regex for name and phone
            var nameRegex = /^[A-Za-z\s]{2,50}$/;
            var phoneRegex = /^[0-9]{10}$/;

            if (!nameRegex.test(this.form.name)) {
                alert("Please enter a valid name (letters only, 2-50 characters).");
                return;
            }
            if (!phoneRegex.test(this.form.phone)) {
                alert("Please enter a valid 10-digit phone number.");
                return;
            }
            if (!this.form.timeSlot) {
                alert("Please select a time slot.");
                return;
            }
            // Guard against picking a slot that was just taken by another booking.
            var conflict = this.appointments.some(function (a) {
                return a.doctorId === this.form.doctorId &&
                    a.date === this.form.date &&
                    a.timeSlot === this.form.timeSlot;
            }.bind(this));
            if (conflict) {
                alert("That time slot was just booked. Please choose another.");
                this.form.timeSlot = "";
                return;
            }

            var priority = calculatePriority(this.form.age, this.form.severity, this.form.returning);

            var appointment = {
                id: this.nextId++,
                name: this.form.name,
                age: this.form.age,
                gender: this.form.gender,
                phone: this.form.phone,
                doctorId: this.form.doctorId,
                severity: this.form.severity,
                symptoms: this.form.symptoms,
                date: this.form.date,
                timeSlot: this.form.timeSlot,
                returning: this.form.returning,
                priority: priority,
                bookedAt: new Date().toISOString()
            };

            this.appointments.push(appointment);
            this.lastBooked = appointment;
            this.showModal = true;

            // Save to localStorage (JSON)
            this.saveToStorage();

            // Reset form
            this.form = {
                name: "",
                age: "",
                gender: "",
                phone: "",
                doctorId: "",
                severity: "",
                symptoms: "",
                date: "",
                timeSlot: "",
                returning: "no"
            };

            // jQuery: flash effect on submit button
            $("#submitBookingBtn").addClass("btn-success").text("✓ Booked!");
            setTimeout(function () {
                $("#submitBookingBtn").removeClass("btn-success")
                    .html('<i class="bi bi-check-circle me-2"></i>Confirm Booking');
            }, 1500);
        },

        // Remove appointment
        removeAppointment: function (id) {
            if (!confirm("Cancel this appointment?")) return;
            this.appointments = this.appointments.filter(function (a) { return a.id !== id; });
            this.saveToStorage();

            // jQuery: briefly flash the table
            $(".queue-table-wrap").css("border-color", "#c0392b");
            setTimeout(function () {
                $(".queue-table-wrap").css("border-color", "");
            }, 600);
        },

        // Get doctor name by ID
        getDoctorName: function (id) {
            var doc = this.doctors.find(function (d) { return d.id === id; });
            return doc ? doc.name : "Unknown";
        },

        // Format a stored "HH:MM" slot back into a human-friendly label.
        formatTimeSlot: function (slot) {
            if (!slot) return "—";
            var parts = slot.split(":");
            if (parts.length !== 2) return slot;
            var mins = parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
            if (isNaN(mins)) return slot;
            return minutesToLabel(mins);
        },

        // Count by severity
        countBySeverity: function (sev) {
            return this.appointments.filter(function (a) { return a.severity === sev; }).length;
        },

        // Severity badge class
        severityBadge: function (sev) {
            var map = {
                critical: "bg-danger",
                high: "bg-warning text-dark",
                moderate: "bg-info text-dark",
                low: "bg-success"
            };
            return map[sev] || "bg-secondary";
        },

        // Score color
        getScoreColor: function (score) {
            if (score >= 70) return "#c0392b";
            if (score >= 50) return "#d47a2a";
            if (score >= 30) return "#c4a820";
            return "#2d8a4e";
        },

        // LocalStorage helpers
        saveToStorage: function () {
            try {
                var data = JSON.stringify(this.appointments);
                localStorage.setItem("medqueue_appointments", data);
                localStorage.setItem("medqueue_nextId", this.nextId);
            } catch (e) {
                // localStorage not available
            }
        },

        loadFromStorage: function () {
            try {
                var data = localStorage.getItem("medqueue_appointments");
                if (data) {
                    this.appointments = JSON.parse(data);
                }
                var nid = localStorage.getItem("medqueue_nextId");
                if (nid) {
                    this.nextId = parseInt(nid, 10);
                }
            } catch (e) {
                // localStorage not available
            }
        }
    },

    // Lifecycle: load saved data
    created: function () {
        this.loadFromStorage();
    },

    // jQuery: navbar scroll effect & page transitions
    mounted: function () {
        // Navbar shadow on scroll using jQuery
        $(window).on("scroll", function () {
            if ($(window).scrollTop() > 50) {
                $("#mainNavbar").css("box-shadow", "0 4px 20px rgba(41, 81, 53, 0.2)");
            } else {
                $("#mainNavbar").css("box-shadow", "0 2px 16px rgba(41, 81, 53, 0.15)");
            }
        });

        // Collapse navbar on mobile after clicking a link using jQuery
        $(".nav-link").on("click", function () {
            if ($(window).width() < 992) {
                $("#navContent").collapse("hide");
            }
        });
    }
});
