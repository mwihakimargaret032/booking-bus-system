require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('Connected to MongoDB'))
    .catch(err => console.error('MongoDB connection error:', err));

// Booking Schema
const bookingSchema = new mongoose.Schema({
    bookingRef: { type: String, required: true, unique: true },
    passengerName: { type: String, required: true },
    phoneNumber: { type: String, required: true },
    fromCounty: { type: String, required: true },
    toCounty: { type: String, required: true },
    travelDate: { type: Date, required: true },
    travelTime: { type: String, required: true },
    bus: { type: String, required: true },
    numberOfSeats: { type: Number, required: true },
    seatNumbers: [{ type: Number }],
    paymentMethod: { type: String, required: true },
    totalAmount: { type: Number, required: true },
    status: { type: String, default: 'confirmed' },
    createdAt: { type: Date, default: Date.now }
});

const Booking = mongoose.model('Booking', bookingSchema);

// Generate booking reference
function generateBookingRef() {
    const timestamp = Date.now().toString().slice(-8);
    return `SR-${timestamp}`;
}

// Routes
// Create new booking
app.post('/api/bookings', async (req, res) => {
    try {
        const bookingData = {
            ...req.body,
            bookingRef: generateBookingRef()
        };
        
        const booking = new Booking(bookingData);
        await booking.save();
        
        res.status(201).json({
            success: true,
            message: 'Booking created successfully',
            bookingRef: booking.bookingRef,
            booking: booking
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

// Get all bookings
app.get('/api/bookings', async (req, res) => {
    try {
        const bookings = await Booking.find().sort({ createdAt: -1 });
        res.json(bookings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get booking by reference
app.get('/api/bookings/:ref', async (req, res) => {
    try {
        const booking = await Booking.findOne({ bookingRef: req.params.ref });
        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }
        res.json(booking);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get bookings by phone number
app.get('/api/bookings/phone/:phone', async (req, res) => {
    try {
        const bookings = await Booking.find({ phoneNumber: req.params.phone })
            .sort({ createdAt: -1 });
        res.json(bookings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Update booking status
app.patch('/api/bookings/:ref', async (req, res) => {
    try {
        const booking = await Booking.findOneAndUpdate(
            { bookingRef: req.params.ref },
            { status: req.body.status },
            { new: true }
        );
        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }
        res.json(booking);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Delete booking
app.delete('/api/bookings/:ref', async (req, res) => {
    try {
        const booking = await Booking.findOneAndDelete({ bookingRef: req.params.ref });
        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }
        res.json({ message: 'Booking cancelled successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Serve frontend for all other routes
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});