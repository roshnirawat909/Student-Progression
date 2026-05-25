

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

require('dotenv').config({ path: __dirname + '/.env' });

console.log("ENV CHECK:", process.env.MONGODB_URI);

const app = express();

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API routes
const authRoutes = require('./routes/auth');
const semesterRoutes = require('./routes/semesters');
const subjectRoutes = require('./routes/subjects');
const marksheetRoutes = require('./routes/marksheets');

app.use('/api/auth', authRoutes);
app.use('/api/semesters', semesterRoutes);
app.use('/api/subjects', subjectRoutes);
app.use('/api/marksheets', marksheetRoutes);

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.log('MongoDB connection error:', err));

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});