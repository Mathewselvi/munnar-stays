import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { fetchUserBookings, changeBookingStatus } from "../redux/bookingSlice";
import { useAuth } from "../context/AuthContext";
import Loader from "../components/Loader";
import { formatINR, formatDate, todayString } from "../utils/helpers";
import styles from "./MyBookings.module.css";

// status -> pill class from index.css (amber, green, grey)
const statusClass = { Pending: "pending", Confirmed: "confirmed", Cancelled: "cancelled" };

const MyBookings = () => {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const { bookings, loading, error } = useSelector((state) => state.bookings);

  useEffect(() => {
    document.title = "Munnar Stays | My Bookings";
    dispatch(fetchUserBookings(user.id));
  }, [dispatch, user.id]);

  const handleCancel = async (id) => {
    if (!window.confirm("Cancel this booking?")) return;
    try {
      await dispatch(changeBookingStatus({ id, status: "Cancelled" })).unwrap();
      toast.info("Booking cancelled");
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) return <Loader text="Loading your bookings..." />;

  return (
    <div className="container page">
      <header className={`page-head ${styles.head}`}>
        <div>
          <h1 className="page-title">My bookings</h1>
          <p className="subhead">Your trips to the hills, newest first.</p>
        </div>
        <button type="button" className="pill-btn light compact no-print" onClick={() => window.print()}>Print</button>
      </header>

      {error && <p className="notice error mb-3">{error}</p>}

      {bookings.length === 0 ? (
        <div className={styles.empty}>
          <h2 className="section-title">No trips yet</h2>
          <p className="subhead">Pick a stay in the hills and your bookings will show up here.</p>
          <Link to="/rooms" className="pill-btn mt-4">Find a stay</Link>
        </div>
      ) : (
        <div className={styles.list}>
          {bookings.map((b) => (
            <article className={styles.card} key={b.id}>
              <header className={styles.cardHead}>
                <h2 className={styles.room}>{b.roomName}</h2>
                <span className={`pill ${statusClass[b.status]}`}>{b.status}</span>
              </header>

              <dl className={styles.details}>
                <div>
                  <dt>Dates</dt>
                  <dd>{formatDate(b.checkIn)} – {formatDate(b.checkOut)}</dd>
                </div>
                <div>
                  <dt>Nights</dt>
                  <dd>{b.nights} night/s</dd>
                </div>
                <div>
                  <dt>Guests</dt>
                  <dd>{b.guests} guest(s)</dd>
                </div>
                <div>
                  <dt>Booked by</dt>
                  <dd>{b.guestName} · {b.phone}</dd>
                </div>
              </dl>

              <footer className={styles.cardFoot}>
                <p className={styles.total}>
                  {formatINR(b.totalPrice)}
                  <span className="muted small-text"> · Booking #{b.id}</span>
                </p>
                {b.status !== "Cancelled" && b.checkIn > todayString() && (
                  <button type="button" className="text-btn danger no-print" onClick={() => handleCancel(b.id)}>Cancel booking</button>
                )}
              </footer>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyBookings;
