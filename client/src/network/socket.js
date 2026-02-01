import { io } from "socket.io-client";

export const socket = io("https://collaborative-canvas-lshj.onrender.com");
// single user identity for this browser/tab
export const USER_ID = crypto.randomUUID();
export const getRoomId = () => {
  const params = new URLSearchParams(window.location.search);
  return params.get("room") || "default-room";
};
