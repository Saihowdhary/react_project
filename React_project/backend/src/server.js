import express from "express";
import cors from "cors";
import { createServer } from "http";
import { Server } from "socket.io";
import routes from "./routes/routes.js";
import productRoutes from "./routes/productRoutes.js";
import ptmRoutes from "./routes/ptmRoutes.js";
import { getPtmEntriesForBroadcast } from "./controller/ptmController.js";
import { connectDB } from "./db/db.js";

const app = express();
const PORT = 3000;
const PTM_POLL_INTERVAL_MS = 10000;

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: "*" },
});

app.set("io", io);

app.use(cors());
app.use(express.json());
app.use("/api/users",routes);
app.use("/api/products",productRoutes);
app.use("/api/ptm",ptmRoutes);

io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);
  io.emit("onlineUsers", io.engine.clientsCount);

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
    io.emit("onlineUsers", io.engine.clientsCount);
  });
});

// Poll AS400 for PTM entries and push updates to every connected client so
// the "PTM Entry Inquiry" screen refreshes in real time without the user
// having to reload the page.
let lastPtmSnapshot = "";
async function pollPtmEntries() {
  try {
    const rows = await getPtmEntriesForBroadcast();
    const snapshot = JSON.stringify(rows);
    if (snapshot !== lastPtmSnapshot) {
      lastPtmSnapshot = snapshot;
      io.emit("ptmUpdate", rows);
    }
  } catch (error) {
    console.log("PTM poll error:", error.message);
  }
}
setInterval(pollPtmEntries, PTM_POLL_INTERVAL_MS);

connectDB()
  .then(() => {
    httpServer.listen(PORT, () => {
      console.log(`Express server running at http://localhost:${PORT}/`);
    });
  })
  .catch(() => {
    console.log("Starting server without a MongoDB connection. Database-backed routes will fail until MongoDB is reachable.");
    httpServer.listen(PORT, () => {
      console.log(`Express server running at http://localhost:${PORT}/`);
    });
  });