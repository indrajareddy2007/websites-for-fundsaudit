
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose'); // Included, but connected to mock URI
const app = express();
const PORT = 3000;


const NAVHistorySchema = new mongoose.Schema({
    date: { type: Date, required: true },
    nav: { type: Number, required: true }
});

const FundSchema = new mongoose.Schema({
    fundId: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    history: [NAVHistorySchema]
});
const Fund = mongoose.model('Fund', FundSchema); 

const InvestmentSchema = new mongoose.Schema({
    fundId: { type: String, required: true },
    unitsHeld: { type: Number, required: true, default: 0 },
    currentNav: { type: Number, required: true }, 
    totalInvested: { type: Number, default: 0 }
});

const UserSchema = new mongoose.Schema({
    userId: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true }, 
    portfolio: [InvestmentSchema]
});
const User = mongoose.model('User', UserSchema); // Your User Model


const mockFunds = [
    { 
        fundId: 'EQ001', 
        name: 'Equity Growth Fund', 
        history: [
            { date: '2024-09-01', nav: 100.00 },
            { date: '2025-01-01', nav: 110.50 },
            { date: '2025-09-20', nav: 125.75 }
        ]
    },
    { 
        fundId: 'DB002', 
        name: 'Debt Income Fund', 
        history: [
            { date: '2025-01-01', nav: 50.00 },
            { date: '2025-09-20', nav: 52.25 }
        ]
    }
];

// Mock Data for User Dashboard API
const MOCK_USER = {
    userId: 'U1234',
    email: 'test@funds.in',
    portfolio: [
        { fundId: 'EQ001', unitsHeld: 500, currentNav: 125.75, totalInvested: 50000 },
        { fundId: 'DB002', unitsHeld: 1000, currentNav: 52.25, totalInvested: 50000 }
    ]
};
const MOCK_VALID_TOKEN = 'secure_user_token_12345'; // Token required for dashboard access




app.use(cors());
app.use(express.json());

// --- Security Middleware (MOCK) ---
function protectRoute(req, res, next) {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token || token !== MOCK_VALID_TOKEN) {
        return res.status(401).json({ 
            message: 'Authentication failed. Please use the valid token: ' + MOCK_VALID_TOKEN 
        });
    }
    
    // Attach user info to the request (if token was valid)
    req.user = { id: MOCK_USER.userId, email: MOCK_USER.email }; 
    next(); 
}



app.get('/api/funds/NAV-history/:fundId', async (req, res) => {
    const fundId = req.params.fundId;
    
    // *** REAL DB LINE (Commented out): const data = await Fund.findOne({ fundId });
    const data = mockFunds.find(f => f.fundId === fundId); 
    
    if (!data) {
        return res.status(404).json({ message: `Fund ${fundId} not found.` });
    }

    res.json(data); 
});


app.get('/api/user/dashboard', protectRoute, async (req, res) => {
    const userId = req.user.id;
    
    
    const user = MOCK_USER; 
    
    
    const totalValue = user.portfolio.reduce((sum, inv) => 
        sum + (inv.unitsHeld * inv.currentNav), 0
    );

    res.json({
        user: { id: user.userId, email: user.email },
        totalValue: totalValue.toFixed(2),
        portfolio: user.portfolio,
        lastUpdate: new Date().toLocaleString()
    });
});



const connectDB = async () => {
   
    try {
        
        console.log('MongoDB connection simulated successfully. ✅');
    } catch (err) {
        console.error('MongoDB connection failed (simulated):', err.message);
        process.exit(1); 
    }
};

connectDB();

app.listen(PORT, () => {
    console.log(`\nBackend Server running on http://localhost:${PORT}`);
    console.log('Use FUND_FRONTEND.html to test the API endpoints.');
});