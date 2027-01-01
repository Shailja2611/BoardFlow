
import "dotenv/config";
import http from "http";
import connectDB from "./database/connectdb.js";
import app from "./app.js";
import { startSocket } from "./socket.js";

const PORT = process.env.PORT || 5000;

// Create HTTP server using Express app
const server = http.createServer(app);

// Initialize Socket.IO
startSocket(server);

// Connect database and start server
connectDB()
    .then(() => {
        server.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
            console.log("Socket.IO is initialized");
        });
    })
    .catch((error) => {
        console.error("Database connection failed:", error);
        process.exit(1);
    });
