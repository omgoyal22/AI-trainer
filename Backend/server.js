const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
require('dotenv').config();

const connectDB = require('./config/database');
const geminiRoutes = require('./routes/gemini');
const pptRoutes = require('./routes/ppt');
const authRoutes = require('./routes/auth');
const resultsRoutes = require('./routes/results');
const quizzesRoutes = require('./routes/quizzes');
const assignmentsRoutes = require('./routes/assignments');

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

// Create required directories
const uploadsDir = path.join(__dirname, 'uploads');
fs.mkdir(uploadsDir, { recursive: true }).catch(console.error);

// Check for required environment variables
if (!process.env.GEMINI_API_KEY) {
    console.error('⚠️ GEMINI_API_KEY is not set in environment variables');
    process.exit(1);
}

// Middleware - CORS configuration
const corsOptions = {
    origin: function (origin, callback) {
        // Allow requests with no origin (like mobile apps, Postman, or curl requests)
        if (!origin) return callback(null, true);
        
        // Always allowed origins (development and production)
        const alwaysAllowed = [
            'http://localhost:3000',
            'http://localhost:3001',
            'http://127.0.0.1:3000',
            'http://127.0.0.1:3001'
        ];
        
        // Production allowed origins (from environment or common hosting platforms)
        const productionAllowed = [
            process.env.FRONTEND_URL,
            // Allow all Vercel deployments
            /^https:\/\/.*\.vercel\.app$/,
            // Allow custom domains if needed
            process.env.CUSTOM_FRONTEND_URL
        ].filter(Boolean);
        
        // Check if origin is in always allowed list
        if (alwaysAllowed.indexOf(origin) !== -1) {
            return callback(null, true);
        }
        
        // In development, allow all origins
        if (process.env.NODE_ENV !== 'production') {
            return callback(null, true);
        }
        
        // In production, check against allowed origins
        // Check exact matches first
        if (productionAllowed.some(allowed => {
            if (typeof allowed === 'string') {
                return allowed === origin;
            }
            // Check regex patterns (like Vercel URLs)
            if (allowed instanceof RegExp) {
                return allowed.test(origin);
            }
            return false;
        })) {
            return callback(null, true);
        }
        
        // Log blocked origin for debugging
        console.warn(`CORS blocked origin: ${origin}`);
        callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    exposedHeaders: ['Content-Range', 'X-Content-Range']
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/gemini', geminiRoutes);
app.use('/api/ppt', pptRoutes);
app.use('/api/results', resultsRoutes);
app.use('/api/quizzes', quizzesRoutes);
app.use('/api/assignments', assignmentsRoutes);

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'Server is running!', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((error, req, res, next) => {
    console.error('Error:', error);
    res.status(500).json({
        error: 'Internal server error',
        message: error.message
    });
});

app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`🔧 Environment: ${process.env.NODE_ENV}`);
});