import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getBookingsAPI, getUserBookingsAPI, addBookingAPI, updateBookingAPI } from "../services/apiService";

export const fetchAllBookings = createAsyncThunk("bookings/fetchAll", async () => await getBookingsAPI());
export const fetchUserBookings = createAsyncThunk("bookings/fetchUser", async (userId) => await getUserBookingsAPI(userId));
export const createBooking = createAsyncThunk("bookings/create", async (booking) => await addBookingAPI(booking));
export const changeBookingStatus = createAsyncThunk(
  "bookings/changeStatus",
  async ({ id, status }) => await updateBookingAPI(id, { status })
);

const bookingSlice = createSlice({
  name: "bookings",
  initialState: { bookings: [], loading: false, error: "" },
  reducers: {
    clearBookings: (state) => {
      state.bookings = [];
    },
  },
  extraReducers: (builder) => {
    const pending = (state) => {
      state.loading = true;
      state.error = "";
    };
    const fulfilledList = (state, action) => {
      state.loading = false;
      state.bookings = action.payload;
    };
    const rejected = (state, action) => {
      state.loading = false;
      state.error = action.error.message;
    };

    builder
      .addCase(fetchAllBookings.pending, pending)
      .addCase(fetchAllBookings.fulfilled, fulfilledList)
      .addCase(fetchAllBookings.rejected, rejected)
      .addCase(fetchUserBookings.pending, pending)
      .addCase(fetchUserBookings.fulfilled, fulfilledList)
      .addCase(fetchUserBookings.rejected, rejected)
      .addCase(createBooking.fulfilled, (state, action) => {
        state.bookings.unshift(action.payload);
      })
      .addCase(changeBookingStatus.fulfilled, (state, action) => {
        state.bookings = state.bookings.map((b) => (b.id === action.payload.id ? action.payload : b));
      });
  },
});

export const { clearBookings } = bookingSlice.actions;
export default bookingSlice.reducer;
