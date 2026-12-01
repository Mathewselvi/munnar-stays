// Shows stars; if onChange is passed, user can click to rate
const StarRating = ({ value, onChange }) => (
  <span>
    {[1, 2, 3, 4, 5].map((n) => (
      <span
        key={n}
        className="star"
        style={{ cursor: onChange ? "pointer" : "default" }}
        onClick={() => onChange && onChange(n)}
      >
        {n <= Math.round(value) ? "★" : "☆"}
      </span>
    ))}
  </span>
);

export default StarRating;
