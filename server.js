require("dotenv").config();

const http = require("http");
const express = require("express");
const { Server } = require("socket.io");
const connectDB = require("./config/db");
const authRoutes = require("./routes/auth");
const noteRoutes = require("./routes/notes");
const { authenticateSocket } = require("./middleware/authMiddleware");
const { events } = require("./events");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.json());
app.use(express.static("public"));

app.get("/api", (req, res) => {
  res.json({ message: "Secure Connect API is running" });
});

app.use("/api/auth", authRoutes);
app.use("/api/notes", noteRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

io.use(authenticateSocket);

io.on("connection", (socket) => {
  const user = socket.user;
  console.log(`${user.name} connected to chat`);

  socket.emit("chat:message", {
    sender: "System",
    message: `Welcome ${user.name}! You are connected.`,
    time: new Date().toISOString()
  });

  socket.on("chat:message", (data) => {
    const message = String(data?.message || "").trim();

    if (!message || message.length > 500) {
      socket.emit("chat:error", { message: "Message must be 1–500 characters." });
      return;
    }

    const chatMessage = {
      sender: user.name,
      message,
      time: new Date().toISOString()
    };

    io.emit("chat:message", chatMessage);
    events.emit("chatMessage", chatMessage);
  });

  socket.on("disconnect", () => {
    console.log(`${user.name} disconnected from chat`);
  });
});

events.on("userRegistered", (user) => {
  console.log(`[EventEmitter] New user registered: ${user.email}`);
});

events.on("chatMessage", (data) => {
  console.log(`[EventEmitter] Chat message from ${data.sender}: ${data.message}`);
});

const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    await connectDB();
    server.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Server could not start:", error.message);
    process.exit(1);
  }
}

startServer();
