import http from "http";
import { Server } from "socket.io";
import app from "./app.js";
import { env } from "./config/env.js";
import { connectDatabase } from "./config/db.js";
import { configureSockets } from "./sockets/index.js";

await connectDatabase();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: env.clientOrigins.includes("*") ? true : env.clientOrigins, credentials: true },
  transports: ["websocket", "polling"]
});
configureSockets(io);
app.set("io", io);
server.listen(env.port, "0.0.0.0", () => console.log(`LandConnect API listening on port ${env.port}`));

process.on("SIGTERM", () => server.close(() => process.exit(0)));
process.on("SIGINT", () => server.close(() => process.exit(0)));
