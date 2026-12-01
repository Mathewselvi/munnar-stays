import { configureStore } from "@reduxjs/toolkit";
import roomReducer from "./roomSlice";
import bookingReducer from "./bookingSlice";

// Store: single source of truth
const store = configureStore({
  reducer: {
    rooms: roomReducer,
    bookings: bookingReducer,
  },
});

export default store;
