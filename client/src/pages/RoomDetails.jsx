import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import { getRoomAPI, getRoomBookingsAPI, getReviewsAPI, addReviewAPI } from "../services/apiService";
import { createBooking } from "../redux/bookingSlice";
import { useAuth } from "../context/AuthContext";
import Loader from "../components/Loader";
import StarRating from "../components/StarRating";
import { getNights, isDateClash, todayString, formatINR, formatDate, WHATSAPP_NUMBER } from "../utils/helpers";
import styles from "./RoomDetails.module.css";

const COUPONS = { MUNNAR10: 10, WINTER15: 15 };

const RoomDetails = () => {
  const { id } = useParams(); // dynamic value from URL /rooms/:id
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useAuth();

  const [room, setRoom] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Controlled booking form
  const [form, setForm] = useState({ checkIn: "", checkOut: "", guests: 1, guestName: "", phone: "" });
  const [formErrors, setFormErrors] = useState({});
  const [discount, setDiscount] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  // Review form
  const [review, setReview] = useState({ rating: 5, comment: "" });

  const couponRef = useRef(); // uncontrolled input
  const bookingRef = useRef(); // to scroll to booking form

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [roomData, reviewData] = await Promise.all([getRoomAPI(id), getReviewsAPI(id)]);
        setRoom(roomData);
        setReviews(reviewData);
        document.title = `Munnar Stays | ${roomData.name}`;
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [id]);

  // Fill name/phone from the logged-in user
  useEffect(() => {
    if (user) setForm((f) => ({ ...f, guestName: f.guestName || user.name, phone: f.phone || user.phone || "" }));
  }, [user]);

  const nights = useMemo(() => getNights(form.checkIn, form.checkOut), [form.checkIn, form.checkOut]);
  const subtotal = room ? nights * room.price : 0;
  const total = Math.round(subtotal - (subtotal * discount) / 100);

  const avgRating = useMemo(
    () => (reviews.length ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : room?.rating || 0),
    [reviews, room]
  );

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const applyCoupon = () => {
    const code = couponRef.current.value.trim().toUpperCase();
    if (COUPONS[code]) {
      setDiscount(COUPONS[code]);
      toast.success(`Coupon applied: ${COUPONS[code]}% off`);
    } else {
      setDiscount(0);
      toast.error("Invalid coupon code");
    }
  };

  const validate = () => {
    const errs = {};
    if (!form.checkIn) errs.checkIn = "Select check-in date";
    else if (form.checkIn < todayString()) errs.checkIn = "Check-in cannot be in the past";
    if (!form.checkOut) errs.checkOut = "Select check-out date";
    else if (nights <= 0) errs.checkOut = "Check-out must be after check-in";
    if (form.guests < 1 || form.guests > room.maxGuests) errs.guests = `Guests must be 1 to ${room.maxGuests}`;
    if (form.guestName.trim().length < 3) errs.guestName = "Enter full name";
    if (!/^[6-9]\d{9}$/.test(form.phone)) errs.phone = "Enter a valid 10-digit mobile number";
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleBooking = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.warn("Please login to book");
      navigate("/login", { state: { from: `/rooms/${id}` } });
      return;
    }
    if (!validate()) return;

    try {
      setSubmitting(true);
      // Availability check: does any booking for this room overlap?
      const existing = await getRoomBookingsAPI(room.id);
      if (isDateClash(existing, form.checkIn, form.checkOut)) {
        toast.error("Sorry, these dates are already booked. Try other dates.");
        return;
      }

      await dispatch(
        createBooking({
          roomId: room.id,
          roomName: room.name,
          userId: user.id,
          guestName: form.guestName,
          phone: form.phone,
          checkIn: form.checkIn,
          checkOut: form.checkOut,
          guests: Number(form.guests),
          nights,
          discount,
          totalPrice: total,
          status: "Pending",
          createdAt: new Date().toISOString(),
        })
      ).unwrap();

      toast.success("Booking request sent. We will confirm it soon.");
      navigate("/my-bookings");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReview = async (e) => {
    e.preventDefault();
    if (review.comment.trim().length < 5) {
      toast.warn("Review should be at least 5 characters");
      return;
    }
    try {
      const saved = await addReviewAPI({
        roomId: room.id,
        userId: user.id,
        userName: user.name,
        rating: review.rating,
        comment: review.comment.trim(),
        date: todayString(),
      });
      setReviews([saved, ...reviews]);
      setReview({ rating: 5, comment: "" });
      toast.success("Thanks for your review!");
    } catch (err) {
      toast.error(err.message);
    }
  };

  const whatsappLink = room
    ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
        `Hi, I want to book "${room.name}"` +
          (form.checkIn && form.checkOut ? ` from ${form.checkIn} to ${form.checkOut}` : "") +
          ` for ${form.guests} guest(s).`
      )}`
    : "#";

  if (loading) return <Loader text="Loading room..." />;
  if (error)
    return (
      <div className="container page">
        <p className="notice error mb-3">{error}</p>
        <Link to="/rooms" className="back-link">‹ Back to stays</Link>
      </div>
    );

  return (
    <div className="container page fade-up">
      <Link to="/rooms" className="back-link">‹ All stays</Link>

      {/* Title first, then the big photo */}
      <header className={styles.titleBlock}>
        <div>
          <h1 className={styles.name}>{room.name}</h1>
          <p className={styles.location}>
            {room.type} · {room.location} · Up to {room.maxGuests} guests
          </p>
        </div>
        <p className={styles.rating}>
          <StarRating value={avgRating} />
          <span className="muted small-text">
            {avgRating.toFixed(1)} from {reviews.length} reviews
          </span>
        </p>
      </header>

      <img src={room.image} alt={room.name} className={styles.photo} />

      {/* Grid: room info on the left (7fr), booking form on the right (5fr) */}
      <div className={styles.layout}>
        <article className={styles.info}>
          <h2 className={styles.subTitle}>About this stay</h2>
          <p className={styles.description}>{room.description}</p>

          <h2 className={styles.subTitle}>What you get</h2>
          <ul className={styles.amenities}>
            {room.amenities.map((a) => (
              <li key={a} className={`pill ${styles.amenity}`}>{a}</li>
            ))}
          </ul>

          <p className={styles.note}>
            The price is for the whole room per night, for up to {room.maxGuests} guests. Coupon codes can be
            added on the booking form.
          </p>

          {/* only shown when the form is below, not beside (see media query) */}
          <button
            type="button"
            className={`pill-btn ${styles.mobileBook}`}
            onClick={() => bookingRef.current.scrollIntoView({ behavior: "smooth" })}
          >
            Check dates and book
          </button>
        </article>

        {/* Booking form */}
        <aside id="booking-panel" className={styles.aside} ref={bookingRef}>
          <div className={styles.bookingCard}>
            <h2 className={styles.price}>
              {formatINR(room.price)} <span className={styles.perNight}>/ night</span>
            </h2>
            {!room.available ? (
              <p className="notice">This stay is currently not available.</p>
            ) : (
              <form onSubmit={handleBooking} noValidate>
                <div className="row g-3">
                  <div className="col-6">
                    <label htmlFor="checkIn" className="field-label">Check-in</label>
                    <input id="checkIn" type="date" name="checkIn" autoComplete="off" min={todayString()} className={`field-input ${formErrors.checkIn ? "is-invalid" : ""}`} value={form.checkIn} onChange={handleChange} />
                    <div className="field-error">{formErrors.checkIn}</div>
                  </div>
                  <div className="col-6">
                    <label htmlFor="checkOut" className="field-label">Check-out</label>
                    <input id="checkOut" type="date" name="checkOut" autoComplete="off" min={form.checkIn || todayString()} className={`field-input ${formErrors.checkOut ? "is-invalid" : ""}`} value={form.checkOut} onChange={handleChange} />
                    <div className="field-error">{formErrors.checkOut}</div>
                  </div>
                  <div className="col-4">
                    <label htmlFor="guests" className="field-label">Guests</label>
                    <input id="guests" type="number" name="guests" autoComplete="off" min="1" max={room.maxGuests} className={`field-input ${formErrors.guests ? "is-invalid" : ""}`} value={form.guests} onChange={handleChange} />
                    <div className="field-error">{formErrors.guests}</div>
                  </div>
                  <div className="col-8">
                    <label htmlFor="guestName" className="field-label">Full name</label>
                    <input id="guestName" name="guestName" autoComplete="name" className={`field-input ${formErrors.guestName ? "is-invalid" : ""}`} value={form.guestName} onChange={handleChange} />
                    <div className="field-error">{formErrors.guestName}</div>
                  </div>
                  <div className="col-12">
                    <label htmlFor="phone" className="field-label">Mobile number</label>
                    <input id="phone" type="tel" name="phone" autoComplete="tel" maxLength="10" className={`field-input ${formErrors.phone ? "is-invalid" : ""}`} value={form.phone} onChange={handleChange} />
                    <div className="field-error">{formErrors.phone}</div>
                  </div>
                  <div className="col-12">
                    <label htmlFor="coupon" className="field-label">Coupon (try MUNNAR10)</label>
                    <div className={styles.couponRow}>
                      <input id="coupon" ref={couponRef} autoComplete="off" className="field-input" placeholder="Enter code" />
                      <button type="button" className="pill-btn light compact" onClick={applyCoupon}>Apply</button>
                    </div>
                  </div>
                </div>

                {/* Price breakdown: rows split by a thin line (adjacent sibling selector) */}
                {nights > 0 && (
                  <ul className={styles.priceList}>
                    <li className={styles.priceRow}>
                      <span>{formatINR(room.price)} × {nights} night(s)</span>
                      <span>{formatINR(subtotal)}</span>
                    </li>
                    {discount > 0 && (
                      <li className={`${styles.priceRow} ${styles.discount}`}>
                        <span>Discount ({discount}%)</span>
                        <span>− {formatINR(subtotal - total)}</span>
                      </li>
                    )}
                    <li className={`${styles.priceRow} ${styles.total}`}>
                      <span>Total</span>
                      <span>{formatINR(total)}</span>
                    </li>
                  </ul>
                )}

                <div className={styles.actions}>
                  <button type="submit" className="pill-btn full" disabled={submitting}>
                    {submitting ? "Checking availability..." : user ? "Request Booking" : "Login to Book"}
                  </button>
                  <a href={whatsappLink} target="_blank" rel="noreferrer" className="pill-btn light full">
                    Book on WhatsApp
                  </a>
                </div>
              </form>
            )}
          </div>
        </aside>
      </div>

      {/* Reviews */}
      <section className={styles.reviews}>
        <h2 className={styles.reviewsTitle}>Guest reviews</h2>
        <div className={styles.reviewsLayout}>
          <div>
            {user ? (
              <form onSubmit={handleReview} className={styles.reviewForm}>
                <p className="field-label">Your rating</p>
                <StarRating value={review.rating} onChange={(n) => setReview({ ...review, rating: n })} />
                <label htmlFor="reviewComment" className="field-label mt-3">Your review</label>
                <textarea
                  id="reviewComment"
                  className="field-input"
                  rows="3"
                  placeholder="How was the view? How were the hosts?"
                  value={review.comment}
                  onChange={(e) => setReview({ ...review, comment: e.target.value })}
                ></textarea>
                <button type="submit" className="pill-btn compact mt-3">Post review</button>
              </form>
            ) : (
              <p className="muted">
                <Link to="/login">Login</Link> to write a review.
              </p>
            )}
          </div>

          <div>
            {reviews.length === 0 ? (
              <p className="muted">No reviews yet. Be the first!</p>
            ) : (
              reviews.map((r) => (
                <article key={r.id} className={styles.review}>
                  <header className={styles.reviewHead}>
                    <h3 className={styles.reviewer}>{r.userName}</h3>
                    <time className="muted small-text" dateTime={r.date}>{formatDate(r.date)}</time>
                  </header>
                  <StarRating value={r.rating} />
                  <p className={styles.comment}>{r.comment}</p>
                </article>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default RoomDetails;
