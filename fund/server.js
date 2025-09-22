const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
const port = 5000;


const REGISTERED_USERS = new Set();


app.use(cors());


app.use(bodyParser.json({ limit: '50mb' }));


app.post('/auth/register/face', (req, res) => {
    const { user_id, image } = req.body;

    if (!user_id) {
        return res.status(400).json({ message: "User ID is required.", status: "error" });
    }

  
   
    if (!image || image.length < 1000) {
        return res.status(400).json({ message: "Image data is invalid or missing a face.", status: "error" });
    }

    if (REGISTERED_USERS.has(user_id)) {
       
        console.log(`User ID '${user_id}' already exists. Overwriting face data.`);
    }

    REGISTERED_USERS.add(user_id);
    
    console.log(`Face registered for User ID: ${user_id}`);
    return res.status(200).json({ message: "Face successfully registered!", status: "success" });
});


app.post('/auth/face', (req, res) => {
    const { user_id, image } = req.body;

    if (!user_id) {
        return res.status(400).json({ message: "User ID is required.", status: "error" });
    }
    
   
    if (!image || image.length < 1000) {
        return res.status(400).json({ message: "Image data is invalid or missing a face.", status: "error" });
    }

    if (REGISTERED_USERS.has(user_id)) {
        
        console.log(`Authentication successful for User ID: ${user_id}`);
        return res.status(200).json({ message: "Authentication successful!", status: "success" });
    } else {
        
        console.log(`Authentication failed: User ID '${user_id}' not registered.`);
        return res.status(401).json({ message: "Authentication failed. User not registered.", status: "error" });
    }
});


app.listen(port, () => {
    console.log(`Node.js/Express server is running on http://localhost:${port}`);
    console.log("Ready to handle face registration and authentication requests.");
});
