import { memo } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import styles from "./RoomCard.module.css";
import { formatINR } from "../utils/helpers";

// Props: room data, wishlist status and handler from parent
const RoomCard = ({ room, isWishlisted, onToggleWishlist }) => {
  // parent updates the wishlist, the card shows the message (exactly once per click)
  const handleSave = () => {
    onToggleWishlist(room.id);
    if (isWishlisted) toast.info("Removed from wishlist");
    else toast.success("Added to wishlist");
  };

  return (
    <article className={`${styles.tile} ${!room.available ? styles.soldOut : ""}`}>
      <div className={styles.media}>
        <img src={room.image} alt={room.name} className={styles.image} />
        <span className={styles.typeBadge}>{room.type}</span>
        {onToggleWishlist && (
          <button
            type="button"
            className={`${styles.saveBtn} ${isWishlisted ? styles.saved : ""}`}
            onClick={handleSave}
            aria-pressed={isWishlisted}
            title="Wishlist"
          >
            {isWishlisted ? "Saved" : "Save"}
          </button>
        )}
      </div>

      <div className={styles.body}>
        <div className={styles.nameRow}>
          <h2 className={styles.name}>{room.name}</h2>
          <span className={styles.rating}>
            <span className={styles.star}>★</span> {Number(room.rating).toFixed(1)}
          </span>
        </div>
        <p className={styles.location}>
          {room.location} · Up to {room.maxGuests} guests
        </p>

        <div className={styles.bottom}>
          <p className={styles.price}>
            {formatINR(room.price)} <span className={styles.perNight}>/ night</span>
          </p>
          {room.available ? (
            <Link to={`/rooms/${room.id}`} className="pill-btn compact">View stay</Link>
          ) : (
            <span className="pill">Sold out</span>
          )}
        </div>
      </div>
    </article>
  );
};

// memo: re-render only when props change (works with useCallback in parent)
export default memo(RoomCard);
