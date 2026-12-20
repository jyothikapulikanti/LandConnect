import { io, Socket } from "socket.io-client";
import { SOCKET_URL } from "../api";
let socket: Socket | null = null;
export function connectSocket(token: string) {
  // Reuse the existing socket, even while its connection is still pending.
  if (socket) {
    if (!socket.connected) socket.connect();
    return socket;
  }

  socket = io(SOCKET_URL, {
    transports: ["websocket"],
    auth: { token },
    reconnection: true,
    reconnectionAttempts: 8,
  });
  return socket;
}
export function getSocket() { return socket; }
export function disconnectSocket() { socket?.disconnect(); socket = null; }
