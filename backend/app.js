

const express = require('express');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');
const cors = require('cors');



// Load environment variables
dotenv.config({
    path: path.join(__dirname, 'config', 'config.env')
});

const connectDatabase = require('./config/connectDatabase');

const products = require('./routes/product');
const orders = require('./routes/order');
const auth = require('./routes/auth');

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS configuration
const allowedOrigins = [
    'http://localhost:5173',
    'http://localhost:5174',
    'http://localhost:3000',
    'http://127.0.0.1:5173',
    'http://127.0.0.1:5174',
    process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
    origin: (origin, callback) => {
        // Allow requests without an Origin header (Postman, etc.)
        if (!origin) {
            return callback(null, true);
        }

        // Allow local development ports
        const isLocalhost = /^https?:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin);

        if (isLocalhost || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        console.log('Blocked CORS origin:', origin);

        return callback(
            Object.assign(new Error('Not allowed by CORS'), {
                status: 403
            })
        );
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    credentials: true
}));

// Health check
app.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Dcart Backend is running'
    });
});

// Database middleware
app.use('/api/v1', async (req, res, next) => {
    try {
        await connectDatabase();
        next();
    } catch (error) {
        console.error('Database connection error:', error.message);

        res.status(503).json({
            success: false,
            message: 'Database unavailable'
        });
    }
});

// API Routes
app.use('/api/v1', products);
app.use('/api/v1', auth);
app.use('/api/v1', orders);

// Unknown API routes
app.use('/api', (req, res) => {
    res.status(404).json({
        success: false,
        message: 'API route not found'
    });
});

// Serve frontend build (single-server deployment)
const dist = path.join(__dirname, '..', 'frontend', 'dist');

if (
    process.env.NODE_ENV === 'production' &&
    fs.existsSync(path.join(dist, 'index.html'))
) {
    app.use(express.static(dist));

    app.get('*', (req, res) => {
        res.sendFile(path.join(dist, 'index.html'));
    });
}

// Central error handler
app.use((err, req, res, next) => {
    console.error('Server Error:', err.message);

    res.status(err.status || 500).json({
        success: false,
        message: err.message || 'Internal Server Error'
    });
});

// Start local server
if (require.main === module) {
    const PORT = process.env.PORT || 8000;

    connectDatabase()
        .then(() => {
            app.listen(PORT, () => {
                console.log(`Dcart server running on port ${PORT}`);
            });
        })
        .catch((error) => {
            console.error('Failed to connect to MongoDB:', error.message);
            process.exit(1);
        });
}

module.exports = app;
