const express = require("express");
const loadEnvFile = require('./utils/envUtil.js');
const appController = require('./appController.js');
const cors = require('cors');

const envVariables = loadEnvFile('./.env');
const corsOptions = {
    origin: ['http://localhost:5173'],
};

/**
 * React setup with Express is written with reference to:
 * 
 * https://www.youtube.com/watch?v=w3vs4a03y3I,
 * "How to Create a Express/Node + React Project | Node Backend + React Frontend"
 * - Arpan Neupane
 */
const app = express();
app.use(cors(corsOptions));
app.use(express.json());
const PORT = envVariables.PORT;  // Adjust the PORT if needed (e.g., if you encounter a "port already occupied" error)

app.use("/api", appController);

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}/`);
});
