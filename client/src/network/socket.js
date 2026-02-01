import { io } from "socket.io-client";

export const socket = io("http://localhost:5001");

// single user identity for this browser/tab
export const USER_ID = crypto.randomUUID();
export const getRoomId = () => {
  const params = new URLSearchParams(window.location.search);
  return params.get("room") || "default-room";
};
