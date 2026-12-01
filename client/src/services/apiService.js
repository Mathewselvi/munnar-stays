import commonAPI from "../api/axiosService";

// ---------- Rooms ----------
export const getRoomsAPI = () => commonAPI("GET", "/rooms");
export const getRoomAPI = (id) => commonAPI("GET", `/rooms/${id}`);
export const addRoomAPI = (room) => commonAPI("POST", "/rooms", room);
export const updateRoomAPI = (id, room) => commonAPI("PUT", `/rooms/${id}`, room);
export const deleteRoomAPI = (id) => commonAPI("DELETE", `/rooms/${id}`);

// ---------- Bookings ----------
export const getBookingsAPI = () => commonAPI("GET", "/bookings", null, { _sort: "createdAt", _order: "desc" });
export const getRoomBookingsAPI = (roomId) => commonAPI("GET", "/bookings", null, { roomId });
export const getUserBookingsAPI = (userId) =>
  commonAPI("GET", "/bookings", null, { userId, _sort: "createdAt", _order: "desc" });
export const addBookingAPI = (booking) => commonAPI("POST", "/bookings", booking);
export const updateBookingAPI = (id, changes) => commonAPI("PATCH", `/bookings/${id}`, changes);

// ---------- Reviews ----------
export const getReviewsAPI = (roomId) => commonAPI("GET", "/reviews", null, { roomId, _sort: "id", _order: "desc" });
export const addReviewAPI = (review) => commonAPI("POST", "/reviews", review);

// ---------- Users (demo auth with JSON Server) ----------
export const loginAPI = (email, password) => commonAPI("GET", "/users", null, { email, password });
export const findUserByEmailAPI = (email) => commonAPI("GET", "/users", null, { email });
export const registerAPI = (user) => commonAPI("POST", "/users", user);
