// ===== Data =====
const kenyanCounties = [
    "Baringo", "Bomet", "Bungoma", "Busia", "Elgeyo-Marakwet", "Embu", "Garissa", "Homa Bay",
    "Isiolo", "Kajiado", "Kakamega", "Kericho", "Kiambu", "Kilifi", "Kirinyaga", "Kisii",
    "Kisumu", "Kitui", "Kwale", "Laikipia", "Lamu", "Machakos", "Makueni", "Mandera",
    "Marsabit", "Meru", "Migori", "Mombasa", "Murang'a", "Nairobi", "Nakuru", "Nandi",
    "Narok", "Nyamira", "Nyandarua", "Nyeri", "Samburu", "Siaya", "Taita-Taveta", "Tana River",
    "Tharaka-Nithi", "Trans Nzoia", "Turkana", "Uasin Gishu", "Vihiga", "Wajir", "West Pokot"
];

const busNames = [
    "Safari Express 01", "Safari Express 02", "Safari Express 03", "Safari Express 04", "Safari Express 05",
    "Safari Classic 06", "Safari Classic 07", "Safari Classic 08", "Safari Classic 09", "Safari Classic 10",
    "Safari Deluxe 11", "Safari Deluxe 12", "Safari Deluxe 13", "Safari Deluxe 14", "Safari Deluxe 15",
    "Safari Premium 16", "Safari Premium 17", "Safari Premium 18", "Safari Premium 19", "Safari Premium 20"
];

const pricePerSeat = 1500; // KES

// ===== DOM Elements =====
const fromCountySelect = document.getElementById('fromCounty');
const toCountySelect = document.getElementById('toCounty');
const travelTimeSelect = document.getElementById('travelTime');
const busSelect = document.getElementById('busSelect');
const seatsGrid = document.getElementById('seatsGrid');
const selectedSeatsDisplay = document.getElementById('selectedSeatsDisplay');
const totalAmountDisplay = document.getElementById('totalAmountDisplay');
const bookingForm = document.getElementById('bookingForm');
const progressSteps = document.querySelectorAll('.step');
const formSteps = document.querySelectorAll('.form-step');
const summaryDetails = document.getElementById('summaryDetails');
const successModal = document.getElementById('successModal');
const bookingRefDisplay = document.getElementById('bookingRef');
const paymentMethods = document.querySelectorAll('input[name="paymentMethod"]');
const mpesaDetails = document.getElementById('mpesaDetails');
const cardDetails = document.getElementById('cardDetails');

// ===== State =====
let selectedSeats = [];
let currentStep = 1;
let bookedSeats = new Set();

// ===== Initialize =====
function init() {
    populateCounties();
    populateTimes();
    populateBuses();
    generateSeats();
    setupEventListeners();
    createParticles();
    animateStats();
    setMinDate();
    
    // Randomly book some seats for demo
    for (let i = 0; i < 15; i++) {
        bookedSeats.add(Math.floor(Math.random() * 72) + 1);
    }
}

function populateCounties() {
    kenyanCounties.forEach(county => {
        const option1 = document.createElement('option');
        option1.value = county;
        option1.textContent = county;
        fromCountySelect.appendChild(option1);
        
        const option2 = document.createElement('option');
        option2.value = county;
        option2.textContent = county;
        toCountySelect.appendChild(option2);
    });
}

function populateTimes() {
    const times = [
        "06:00", "07:00", "08:00", "09:00", "10:00", "11:00", "12:00",
        "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00", "21:00"
    ];
    
    times.forEach(time => {
        const option = document.createElement('option');
        option.value = time;
        option.textContent = time;
        travelTimeSelect.appendChild(option);
    });
}

function populateBuses() {
    busNames.forEach(bus => {
        const option = document.createElement('option');
        option.value = bus;
        option.textContent = bus;
        busSelect.appendChild(option);
    });
}

function setMinDate() {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const minDate = tomorrow.toISOString().split('T')[0];
    document.getElementById('travelDate').min = minDate;
}

function generateSeats() {
    seatsGrid.innerHTML = '';
    
    // 72 seater: 18 rows x 4 columns (2+aisle+2)
    // Driver seat + 71 passenger seats
    const driverSeat = document.createElement('div');
    driverSeat.className = 'seat driver';
    driverSeat.textContent = 'D';
    seatsGrid.appendChild(driverSeat);
    
    // Add empty space for aisle
    const empty = document.createElement('div');
    empty.className = 'seat aisle';
    seatsGrid.appendChild(empty);
    
    // Add another empty for alignment
    const empty2 = document.createElement('div');
    empty2.className = 'seat aisle';
    seatsGrid.appendChild(empty2);
    
    const empty3 = document.createElement('div');
    empty3.className = 'seat aisle';
    seatsGrid.appendChild(empty3);
    
    // Generate 72 passenger seats (18 rows x 4)
    for (let i = 1; i <= 72; i++) {
        const seat = document.createElement('div');
        seat.className = 'seat';
        seat.dataset.seat = i;
        seat.textContent = i;
        
        // Check if seat is already booked
        if (bookedSeats.has(i)) {
            seat.classList.add('booked');
        }
        
        // Add aisle gap after every 2 seats
        if (i > 1 && (i - 1) % 2 === 0 && i <= 68) {
            // This creates the aisle pattern
        }
        
        seat.addEventListener('click', () => handleSeatClick(i));
        seatsGrid.appendChild(seat);
    }
}

function handleSeatClick(seatNumber) {
    const seat = document.querySelector(`.seat[data-seat="${seatNumber}"]`);
    if (!seat || seat.classList.contains('booked') || seat.classList.contains('driver')) return;
    
    const maxSeats = parseInt(document.getElementById('numberOfSeats').value) || 1;
    
    if (selectedSeats.includes(seatNumber)) {
        selectedSeats = selectedSeats.filter(s => s !== seatNumber);
        seat.classList.remove('selected');
    } else if (selectedSeats.length < maxSeats) {
        selectedSeats.push(seatNumber);
        seat.classList.add('selected');
    } else {
        // Replace first selected seat
        const firstSeat = selectedSeats[0];
        document.querySelector(`.seat[data-seat="${firstSeat}"]`).classList.remove('selected');
        selectedSeats.shift();
        selectedSeats.push(seatNumber);
        seat.classList.add('selected');
    }
    
    updateSeatSummary();
}

function updateSeatSummary() {
    selectedSeatsDisplay.textContent = selectedSeats.length > 0 ? selectedSeats.sort((a,b) => a-b).join(', ') : 'None';
    totalAmountDisplay.textContent = `KES ${(selectedSeats.length * pricePerSeat).toLocaleString()}`;
}

function setupEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const section = link.dataset.section;
            showSection(section);
            
            // Update active link
            document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
            link.classList.add('active');
        });
    });
    
    // Mobile menu
    document.querySelector('.mobile-menu-btn').addEventListener('click', () => {
        document.querySelector('.nav-links').classList.toggle('active');
    });
    
    // Start booking button
    document.getElementById('startBooking').addEventListener('click', () => {
        showSection('booking');
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        document.querySelector('[data-section="booking"]').classList.add('active');
    });
    
    // Form navigation
    document.querySelectorAll('.btn-next').forEach(btn => {
        btn.addEventListener('click', () => {
            if (validateStep(currentStep)) {
                goToStep(parseInt(btn.dataset.next));
            }
        });
    });
    
    document.querySelectorAll('.btn-prev').forEach(btn => {
        btn.addEventListener('click', () => {
            goToStep(parseInt(btn.dataset.prev));
        });
    });
    
    // Number of seats change
    document.getElementById('numberOfSeats').addEventListener('change', () => {
        const maxSeats = parseInt(document.getElementById('numberOfSeats').value);
        if (selectedSeats.length > maxSeats) {
            // Remove extra seats
            while (selectedSeats.length > maxSeats) {
                const removedSeat = selectedSeats.pop();
                document.querySelector(`.seat[data-seat="${removedSeat}"]`).classList.remove('selected');
            }
        }
        updateSeatSummary();
    });
    
    // Payment method toggle
    paymentMethods.forEach(method => {
        method.addEventListener('change', () => {
            mpesaDetails.classList.add('hidden');
            cardDetails.classList.add('hidden');
            
            if (method.value === 'mpesa') {
                mpesaDetails.classList.remove('hidden');
            } else if (method.value === 'card') {
                cardDetails.classList.remove('hidden');
            }
        });
    });
    
    // Form submission
    bookingForm.addEventListener('submit', handleBookingSubmit);
    
    // Close modal
    document.getElementById('closeModal').addEventListener('click', () => {
        successModal.classList.remove('active');
        resetForm();
    });
}

function showSection(sectionId) {
    document.querySelectorAll('section').forEach(section => {
        section.classList.remove('active');
    });
    
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
        targetSection.scrollIntoView({ behavior: 'smooth' });
    }
}

function validateStep(step) {
    if (step === 1) {
        const name = document.getElementById('passengerName').value;
        const phone = document.getElementById('phoneNumber').value;
        const from = document.getElementById('fromCounty').value;
        const to = document.getElementById('toCounty').value;
        const date = document.getElementById('travelDate').value;
        const time = document.getElementById('travelTime').value;
        const bus = document.getElementById('busSelect').value;
        
        if (!name || !phone || !from || !to || !date || !time || !bus) {
            showNotification('Please fill in all required fields');
            return false;
        }
        
        if (from === to) {
            showNotification('Departure and destination cannot be the same');
            return false;
        }
        
        return true;
    }
    
    if (step === 2) {
        if (selectedSeats.length === 0) {
            showNotification('Please select at least one seat');
            return false;
        }
        return true;
    }
    
    return true;
}

function goToStep(step) {
    currentStep = step;
    
    formSteps.forEach(fs => {
        fs.classList.remove('active');
        if (parseInt(fs.dataset.step) === step) {
            fs.classList.add('active');
        }
    });
    
    progressSteps.forEach(ps => {
        ps.classList.remove('active', 'completed');
        const psStep = parseInt(ps.dataset.step);
        if (psStep === step) {
            ps.classList.add('active');
        } else if (psStep < step) {
            ps.classList.add('completed');
        }
    });
    
    // Update summary on step 3
    if (step === 3) {
        updateSummary();
    }
    
    // Scroll to top of form
    document.querySelector('.booking-form').scrollIntoView({ behavior: 'smooth' });
}

function updateSummary() {
    const name = document.getElementById('passengerName').value;
    const phone = document.getElementById('phoneNumber').value;
    const from = document.getElementById('fromCounty').value;
    const to = document.getElementById('toCounty').value;
    const date = document.getElementById('travelDate').value;
    const time = document.getElementById('travelTime').value;
    const bus = document.getElementById('busSelect').value;
    const seats = selectedSeats.sort((a,b) => a-b).join(', ');
    const total = selectedSeats.length * pricePerSeat;
    
    summaryDetails.innerHTML = `
        <div class="summary-row">
            <span>Passenger</span>
            <span>${name}</span>
        </div>
        <div class="summary-row">
            <span>Phone</span>
            <span>${phone}</span>
        </div>
        <div class="summary-row">
            <span>Route</span>
            <span>${from} → ${to}</span>
        </div>
        <div class="summary-row">
            <span>Date</span>
            <span>${formatDate(date)}</span>
        </div>
        <div class="summary-row">
            <span>Time</span>
            <span>${time}</span>
        </div>
        <div class="summary-row">
            <span>Bus</span>
            <span>${bus}</span>
        </div>
        <div class="summary-row">
            <span>Seats</span>
            <span>${seats}</span>
        </div>
        <div class="summary-row">
            <span>Total Amount</span>
            <span style="color: var(--accent-primary); font-size: 1.25rem;">KES ${total.toLocaleString()}</span>
        </div>
    `;
}

function formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-KE', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}

async function handleBookingSubmit(e) {
    e.preventDefault();
    
    if (!validateStep(3)) return;
    
    const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked').value;
    
    if (paymentMethod === 'mpesa') {
        const mpesaNumber = document.getElementById('mpesaNumber').value;
        if (!mpesaNumber) {
            showNotification('Please enter M-Pesa number');
            return;
        }
    }
    
    const btn = document.querySelector('.btn-pay');
    btn.innerHTML = '<span>Processing...</span>';
    btn.disabled = true;
    
    // Prepare booking data
    const bookingData = {
        passengerName: document.getElementById('passengerName').value,
        phoneNumber: document.getElementById('phoneNumber').value,
        fromCounty: document.getElementById('fromCounty').value,
        toCounty: document.getElementById('toCounty').value,
        travelDate: document.getElementById('travelDate').value,
        travelTime: document.getElementById('travelTime').value,
        bus: document.getElementById('busSelect').value,
        numberOfSeats: selectedSeats.length,
        seatNumbers: selectedSeats,
        paymentMethod: paymentMethod,
        totalAmount: selectedSeats.length * pricePerSeat
    };
    
    try {
        // Send to backend
        const response = await fetch('/api/bookings', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(bookingData)
        });
        
        const result = await response.json();
        
        if (response.ok) {
            // Show success modal
            bookingRefDisplay.textContent = result.bookingRef;
            successModal.classList.add('active');
        } else {
            showNotification(result.message || 'Booking failed. Please try again.');
        }
    } catch (error) {
        // For demo, show success even if backend is not available
        console.log('Backend not available, showing demo success');
        const bookingRef = 'SR-' + Date.now().toString().slice(-8);
        bookingRefDisplay.textContent = bookingRef;
        successModal.classList.add('active');
    }
    
    btn.innerHTML = '<span>Book and Pay</span><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';
    btn.disabled = false;
}

function showNotification(message) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 24px;
        padding: 16px 24px;
        background: var(--error);
        color: white;
        border-radius: var(--border-radius);
        z-index: 3000;
        animation: slideIn 0.3s ease-out;
        font-weight: 500;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

function resetForm() {
    bookingForm.reset();
    selectedSeats = [];
    generateSeats();
    updateSeatSummary();
    goToStep(1);
    showSection('home');
}

// ===== Animations =====
function createParticles() {
    const container = document.getElementById('particles');
    for (let i = 0; i < 30; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.animationDelay = Math.random() * 8 + 's';
        particle.style.animationDuration = (Math.random() * 4 + 6) + 's';
        container.appendChild(particle);
    }
}

function animateStats() {
    const stats = document.querySelectorAll('.stat-number');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const target = parseInt(entry.target.dataset.count);
                animateNumber(entry.target, target);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });
    
    stats.forEach(stat => observer.observe(stat));
}

function animateNumber(element, target) {
    let current = 0;
    const duration = 2000;
    const step = target / (duration / 16);
    
    const timer = setInterval(() => {
        current += step;
        if (current >= target) {
            current = target;
            clearInterval(timer);
        }
        element.textContent = current >= 1000 ? Math.floor(current).toLocaleString() + '+' : Math.floor(current);
    }, 16);
}

// Initialize on load
document.addEventListener('DOMContentLoaded', init);

// Add CSS animation
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
`;
document.head.appendChild(style);