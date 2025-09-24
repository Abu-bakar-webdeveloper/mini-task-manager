import app from './src/app.js';
import http from 'http';
import { init as initSocket } from './src/utils/socket.js';
import connectDB from './src/config/database.js';
import dotenv from 'dotenv';

dotenv.config();

const server = http.createServer(app);
const PORT = process.env.PORT || 5000;

// Connect to database
connectDB();

// Initialize Socket.IO
initSocket(server);

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});