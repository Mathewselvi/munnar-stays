import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getRoomsAPI, addRoomAPI, updateRoomAPI, deleteRoomAPI } from "../services/apiService";

// Async actions (createAsyncThunk -> pending / fulfilled / rejected)
export const fetchRooms = createAsyncThunk("rooms/fetchRooms", async () => await getRoomsAPI());
export const addRoom = createAsyncThunk("rooms/addRoom", async (room) => await addRoomAPI(room));
export const updateRoom = createAsyncThunk("rooms/updateRoom", async (room) => await updateRoomAPI(room.id, room));
export const deleteRoom = createAsyncThunk("rooms/deleteRoom", async (id) => {
  await deleteRoomAPI(id);
  return id;
});

const roomSlice = createSlice({
  name: "rooms",
  initialState: { rooms: [], loading: false, error: "" },
  reducers: {},
  // extraReducers: handle actions created outside the slice (the thunks)
  extraReducers: (builder) => {
    builder
      .addCase(fetchRooms.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(fetchRooms.fulfilled, (state, action) => {
        state.loading = false;
        state.rooms = action.payload;
      })
      .addCase(fetchRooms.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(addRoom.fulfilled, (state, action) => {
        state.rooms.push(action.payload);
      })
      .addCase(updateRoom.fulfilled, (state, action) => {
        state.rooms = state.rooms.map((r) => (r.id === action.payload.id ? action.payload : r));
      })
      .addCase(deleteRoom.fulfilled, (state, action) => {
        state.rooms = state.rooms.filter((r) => r.id !== action.payload);
      });
  },
});

export default roomSlice.reducer;
