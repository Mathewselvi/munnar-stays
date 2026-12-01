import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { fetchRooms, addRoom, updateRoom, deleteRoom } from "../redux/roomSlice";
import { fetchAllBookings, changeBookingStatus } from "../redux/bookingSlice";
import Loader from "../components/Loader";
import { formatINR, formatDate } from "../utils/helpers";
import styles from "./Admin.module.css";

// status -> pill class from index.css (amber, green, grey)
const statusClass = { Pending: "pending", Confirmed: "confirmed", Cancelled: "cancelled" };

const emptyRoom = {
  name: "", type: "Room", location: "", price: "", maxGuests: 2, rating: 4.5,
  image: "", amenities: "", description: "", available: true,
};

const Admin = () => {
  const dispatch = useDispatch();
  const { rooms } = useSelector((state) => state.rooms);
  const { bookings, loading } = useSelector((state) => state.bookings);

  const [tab, setTab] = useState("dashboard");
  const [roomForm, setRoomForm] = useState(emptyRoom);
  const [editingId, setEditingId] = useState(null);
  const [statusFilter, setStatusFilter] = useState("All");

  useEffect(() => {
    document.title = "Munnar Stays | Admin";
    dispatch(fetchRooms());
    dispatch(fetchAllBookings());
  }, [dispatch]);

  // Dashboard numbers with reduce / filter
  const stats = useMemo(() => {
    const active = bookings.filter((b) => b.status !== "Cancelled");
    return {
      total: bookings.length,
      pending: bookings.filter((b) => b.status === "Pending").length,
      confirmed: bookings.filter((b) => b.status === "Confirmed").length,
      revenue: active.reduce((sum, b) => sum + Number(b.totalPrice), 0),
      nights: active.reduce((sum, b) => sum + Number(b.nights), 0),
    };
  }, [bookings]);

  // Bookings count per room (for "most booked")
  const roomPopularity = useMemo(() => {
    const counts = bookings.reduce((acc, b) => {
      if (b.status !== "Cancelled") acc[b.roomName] = (acc[b.roomName] || 0) + 1;
      return acc;
    }, {});
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [bookings]);

  const filteredBookings = useMemo(
    () => (statusFilter === "All" ? bookings : bookings.filter((b) => b.status === statusFilter)),
    [bookings, statusFilter]
  );

  const handleStatus = async (id, status) => {
    try {
      await dispatch(changeBookingStatus({ id, status })).unwrap();
      toast.success(`Booking #${id} marked ${status}`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  // ----- Room form -----
  const handleRoomChange = (e) => {
    const { name, value, type, checked } = e.target;
    setRoomForm({ ...roomForm, [name]: type === "checkbox" ? checked : value });
  };

  const startEdit = (room) => {
    setEditingId(room.id);
    setRoomForm({ ...room, amenities: room.amenities.join(", ") });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetRoomForm = () => {
    setEditingId(null);
    setRoomForm(emptyRoom);
  };

  const handleRoomSubmit = async (e) => {
    e.preventDefault();
    if (!roomForm.name || !roomForm.location || !roomForm.price) {
      toast.warn("Name, location and price are required");
      return;
    }
    const roomData = {
      ...roomForm,
      price: Number(roomForm.price),
      maxGuests: Number(roomForm.maxGuests),
      rating: Number(roomForm.rating),
      image: roomForm.image || `https://picsum.photos/seed/${Date.now()}/800/500`,
      amenities: roomForm.amenities.split(",").map((a) => a.trim()).filter(Boolean),
    };
    try {
      if (editingId) {
        await dispatch(updateRoom({ ...roomData, id: editingId })).unwrap();
        toast.success("Room updated");
      } else {
        await dispatch(addRoom(roomData)).unwrap();
        toast.success("Room added");
      }
      resetRoomForm();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this room?")) return;
    try {
      await dispatch(deleteRoom(id)).unwrap();
      toast.info("Room deleted");
    } catch (err) {
      toast.error(err.message);
    }
  };

  // [label, value, colour class in Admin.module.css]
  const statCards = [
    ["Total Bookings", stats.total, ""],
    ["Pending", stats.pending, "pending"],
    ["Confirmed", stats.confirmed, "confirmed"],
    ["Revenue", formatINR(stats.revenue), ""],
    ["Room Nights", stats.nights, ""],
    ["Total Rooms", rooms.length, ""],
  ];

  return (
    <div className="container page">
      <header className={`page-head ${styles.head}`}>
        <div>
          <h1 className="page-title">Admin panel</h1>
          <p className="subhead">Bookings, rooms and how the season is going.</p>
        </div>

        {/* Tabs styled like a segmented control */}
        <div className={styles.segmented} role="tablist" aria-label="Admin sections">
          {["dashboard", "bookings", "rooms"].map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              className={`${styles.segment} ${tab === t ? styles.segmentActive : ""}`}
              onClick={() => setTab(t)}
            >
              {t}
            </button>
          ))}
        </div>
      </header>

      {loading && <Loader />}

      {/* ---------- DASHBOARD ---------- */}
      {tab === "dashboard" && (
        <section aria-label="Dashboard" className="fade-up">
          <div className={styles.statGrid}>
            {statCards.map(([label, value, tone]) => (
              <article className={styles.stat} key={label}>
                <p className={styles.statLabel}>{label}</p>
                <p className={`${styles.statValue} ${tone ? styles[tone] : ""}`}>{value}</p>
              </article>
            ))}
          </div>

          <div className={styles.panel}>
            <h2 className={styles.panelTitle}>Most booked stays</h2>
            {roomPopularity.length === 0 ? (
              <p className="muted">No bookings yet.</p>
            ) : (
              <ul className={styles.bars}>
                {roomPopularity.map(([name, count]) => {
                  const max = roomPopularity[0][1];
                  return (
                    <li key={name}>
                      <div className={styles.barLabel}>
                        <span>{name}</span>
                        <span>{count}</span>
                      </div>
                      <div className={styles.barTrack}>
                        {/* inline style: the width is a dynamic value */}
                        <div className={styles.barFill} style={{ width: `${(count / max) * 100}%` }}></div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>
      )}

      {/* ---------- BOOKINGS ---------- */}
      {tab === "bookings" && (
        <section aria-label="Bookings" className="fade-up">
          <div className={`${styles.segmented} ${styles.filter}`} role="group" aria-label="Filter by status">
            {["All", "Pending", "Confirmed", "Cancelled"].map((s) => (
              <button
                key={s}
                type="button"
                className={`${styles.segment} ${statusFilter === s ? styles.segmentActive : ""}`}
                onClick={() => setStatusFilter(s)}
              >
                {s}
              </button>
            ))}
          </div>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>#</th><th>Guest</th><th>Room</th><th>Dates</th><th>Amount</th><th>Status</th><th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredBookings.map((b) => (
                  <tr key={b.id}>
                    <td>{b.id}</td>
                    <td>
                      {b.guestName}
                      <span className={styles.subText}>{b.phone}</span>
                    </td>
                    <td>{b.roomName}</td>
                    <td className={styles.nowrap}>{formatDate(b.checkIn)} – {formatDate(b.checkOut)}</td>
                    <td>{formatINR(b.totalPrice)}</td>
                    <td><span className={`pill ${statusClass[b.status]}`}>{b.status}</span></td>
                    <td>
                      {/* visually-hidden: Bootstrap helper, label is read by screen readers only */}
                      <label htmlFor={`status-${b.id}`} className="visually-hidden">Status for booking {b.id}</label>
                      <select id={`status-${b.id}`} className="field-input compact" value={b.status} onChange={(e) => handleStatus(b.id, e.target.value)}>
                        <option>Pending</option>
                        <option>Confirmed</option>
                        <option>Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
                {filteredBookings.length === 0 && (
                  <tr><td colSpan="7" className={styles.emptyRow}>No bookings</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* ---------- ROOMS ---------- */}
      {tab === "rooms" && (
        <section aria-label="Rooms" className="fade-up">
          <form onSubmit={handleRoomSubmit} className={`${styles.panel} ${styles.roomForm}`}>
            <h2 className={styles.panelTitle}>{editingId ? `Edit Room #${editingId}` : "Add New Room"}</h2>
            <div className="row g-3">
              <div className="col-md-6">
                <label htmlFor="room-name" className="field-label">Room name *</label>
                <input id="room-name" name="name" autoComplete="off" className="field-input" placeholder="e.g. Misty Ridge Cottage" value={roomForm.name} onChange={handleRoomChange} />
              </div>
              <div className="col-md-6">
                <label htmlFor="room-location" className="field-label">Location *</label>
                <input id="room-location" name="location" autoComplete="off" className="field-input" placeholder="e.g. Pothamedu, Munnar" value={roomForm.location} onChange={handleRoomChange} />
              </div>
              <div className="col-6 col-md-3">
                <label htmlFor="room-type" className="field-label">Type</label>
                <select id="room-type" name="type" className="field-input" value={roomForm.type} onChange={handleRoomChange}>
                  {["Room", "Hut", "Cottage", "Suite", "Villa", "Homestay", "Tent"].map((t) => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div className="col-6 col-md-3">
                <label htmlFor="room-price" className="field-label">Price / night *</label>
                <input id="room-price" name="price" type="number" className="field-input" placeholder="4500" value={roomForm.price} onChange={handleRoomChange} />
              </div>
              <div className="col-6 col-md-3">
                <label htmlFor="room-guests" className="field-label">Max guests</label>
                <input id="room-guests" name="maxGuests" type="number" min="1" className="field-input" value={roomForm.maxGuests} onChange={handleRoomChange} />
              </div>
              <div className="col-6 col-md-3">
                <label htmlFor="room-rating" className="field-label">Rating</label>
                <input id="room-rating" name="rating" type="number" step="0.1" min="1" max="5" className="field-input" value={roomForm.rating} onChange={handleRoomChange} />
              </div>
              <div className="col-12">
                <label htmlFor="room-image" className="field-label">Image URL (optional)</label>
                <input id="room-image" name="image" className="field-input" placeholder="https://..." value={roomForm.image} onChange={handleRoomChange} />
              </div>
              <div className="col-12">
                <label htmlFor="room-amenities" className="field-label">Amenities, comma separated</label>
                <input id="room-amenities" name="amenities" className="field-input" placeholder="WiFi, Breakfast, Hot Water" value={roomForm.amenities} onChange={handleRoomChange} />
              </div>
              <div className="col-12">
                <label htmlFor="room-description" className="field-label">Description</label>
                <textarea id="room-description" name="description" rows="2" className="field-input" value={roomForm.description} onChange={handleRoomChange}></textarea>
              </div>
              <div className="col-12">
                <div className="check-row">
                  <input id="available" type="checkbox" name="available" className="check-input" checked={roomForm.available} onChange={handleRoomChange} />
                  <label htmlFor="available" className="check-label">Available for booking</label>
                </div>
              </div>
            </div>
            <div className={styles.formActions}>
              <button type="submit" className="pill-btn">{editingId ? "Update Room" : "Add Room"}</button>
              {editingId && <button type="button" className="pill-btn light" onClick={resetRoomForm}>Cancel</button>}
            </div>
          </form>

          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr><th>Room</th><th>Type</th><th>Price</th><th>Guests</th><th>Status</th><th></th></tr>
              </thead>
              <tbody>
                {rooms.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <div className={styles.roomCell}>
                        <img src={r.image} alt="" className={styles.thumb} />
                        {r.name}
                      </div>
                    </td>
                    <td>{r.type}</td>
                    <td>{formatINR(r.price)}</td>
                    <td>{r.maxGuests}</td>
                    <td>{r.available ? <span className="pill confirmed">Available</span> : <span className="pill">Hidden</span>}</td>
                    <td>
                      <div className={styles.rowActions}>
                        <button type="button" className="text-btn" onClick={() => startEdit(r)}>Edit</button>
                        <button type="button" className="text-btn danger" onClick={() => handleDelete(r.id)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};

export default Admin;
