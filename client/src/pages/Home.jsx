import { useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchRooms } from "../redux/roomSlice";
import Loader from "../components/Loader";
import useReveal from "../hooks/useReveal";
import { formatINR } from "../utils/helpers";
import styles from "./Home.module.css";

const Home = () => {
  const dispatch = useDispatch();
  const { rooms, loading, error } = useSelector((state) => state.rooms);

  // each section fades up the first time it scrolls into view
  const [staysRef, staysVisible] = useReveal();
  const [storyRef, storyVisible] = useReveal();
  const [whyRef, whyVisible] = useReveal();
  const [ctaRef, ctaVisible] = useReveal();

  useEffect(() => {
    document.title = "Munnar Stays | Home";
    if (rooms.length === 0) dispatch(fetchRooms());
  }, [dispatch, rooms.length]);

  // Top 3 rated, available rooms
  const featured = useMemo(
    () => [...rooms].filter((r) => r.available).sort((a, b) => b.rating - a.rating).slice(0, 3),
    [rooms]
  );

  return (
    <>
      {/* Hero: photo fills the section, text sits on top of it */}
      <section className={styles.hero}>
        <img
          className={styles.heroImage}
          src="/hero-web.jpg"
          alt="Tea estates on rolling hills with morning mist in the valley below"
        />
        <div className={styles.heroShade}></div>
        <div className={`container ${styles.heroContent} fade-up`}>
          <p className={styles.heroPlace}>Munnar, Kerala</p>
          <h1 className="hero-title">Wake up above the mist</h1>
          <p className={styles.heroText}>
            Rooms, huts and villas in the tea hills, booked straight with the people who run them.
          </p>
          <div className={styles.heroActions}>
            <Link to="/rooms" className="pill-btn">Book a stay</Link>
            <Link to="/rooms" className={styles.heroLink}>See all stays ›</Link>
          </div>
        </div>
        <p className={styles.heroCaption}>Morning mist over the tea estates</p>
      </section>

      {/* Featured stays: bento grid, photo first and text underneath */}
      <section ref={staysRef} className={`section reveal ${staysVisible ? "is-visible" : ""}`}>
        <div className="container">
          <div className="section-head">
            <h2 className="section-title">Stays guests love</h2>
            <p>
              Our three best-rated places right now. Each one has a view worth getting up early for.{" "}
              <Link to="/rooms">See all stays ›</Link>
            </p>
          </div>

          {loading && <Loader />}
          {error && <p className="notice error">{error}</p>}

          <div className={styles.bento}>
            {featured.map((room, index) => (
              <Link
                key={room.id}
                to={`/rooms/${room.id}`}
                className={`${styles.tile} ${index === 0 ? styles.bigTile : ""}`}
              >
                <div className={styles.tilePhoto}>
                  <img src={room.image} alt={room.name} />
                  <span className={styles.tileType}>{room.type}</span>
                </div>
                <div className={styles.tileText}>
                  <div>
                    <h3 className={styles.tileName}>{room.name}</h3>
                    <p className={styles.tileMeta}>
                      {room.location} · <span className={styles.star}>★</span> {Number(room.rating).toFixed(1)}
                    </p>
                  </div>
                  <p className={styles.tilePrice}>
                    {formatINR(room.price)}
                    <span> / night</span>
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Deep green section: photo on one side, story on the other */}
      <section ref={storyRef} className={`section section-night reveal ${storyVisible ? "is-visible" : ""}`}>
        <div className="container">
          <div className={styles.story}>
            <figure>
              <img
                className={styles.storyImage}
                src="/images/spiced-tea.jpg"
                alt="A cup of black tea with cardamom and cinnamon on a cloth"
              />
              <figcaption className={styles.storyCaption}>
                Kattan chaya with cardamom, the way it is made up here
              </figcaption>
            </figure>

            <div>
              <p className="eyebrow">High in the Western Ghats</p>
              <h2 className="section-title">Cold nights, slow mornings</h2>
              <p className={styles.storyText}>
                Nights are cool all year and properly cold in December. The mist comes in after lunch and the tea
                rows go quiet. Mornings in Pothamedu and Chinnakanal are clear and still, so set an alarm.
              </p>
              <dl className={styles.facts}>
                <div>
                  <dt>Best months</dt>
                  <dd>September to March</dd>
                </div>
                <div>
                  <dt>From Kochi airport</dt>
                  <dd>About 110 km, four hours by road</dd>
                </div>
                <div>
                  <dt>What to pack</dt>
                  <dd>A warm layer for the evenings</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* Why book with us: flexbox row of three short points */}
      <section ref={whyRef} className={`section section-alt reveal ${whyVisible ? "is-visible" : ""}`}>
        <div className="container">
          <h2 className="section-title">Why book with us</h2>
          <ul className={styles.whyList}>
            {[
              ["Book direct", "No agents and no extra commission. You talk to the people who run the place."],
              ["A view from every stay", "Every room looks out at the hills or a tea estate. You will want the balcony."],
              ["Help before you arrive", "Ask about roads, taxis or what to pack. Call or WhatsApp us any time."],
            ].map(([title, text]) => (
              <li className={styles.whyItem} key={title}>
                <h3 className={styles.whyTitle}>{title}</h3>
                <p className={styles.whyText}>{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Closing photo band, centred */}
      <section ref={ctaRef} className={`${styles.cta} reveal ${ctaVisible ? "is-visible" : ""}`}>
        <img className={styles.ctaImage} src="/images/misty-hills.jpg" alt="" />
        <div className={styles.ctaShade}></div>
        <div className={`container ${styles.ctaContent}`}>
          <h2 className="section-title">Planning a winter trip?</h2>
          <p className={styles.ctaText}>
            December and January bring the coldest nights and the clearest mornings. Use WINTER15 for 15% off any stay.
          </p>
          <Link to="/rooms" className="pill-btn white">Find a stay</Link>
        </div>
      </section>
    </>
  );
};

export default Home;
