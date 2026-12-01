import { Link } from "react-router-dom";

const Footer = () => (
  <footer className="site-footer no-print">
    <div className="container">
      <div className="footer-top">
        <div className="footer-brand">
          <p className="brand">Munnar Stays</p>
          <p>
            Rooms, huts and villas in the tea hills of Idukki, Kerala. Prices are per night for the whole room.
          </p>
        </div>

        <div className="footer-grid">
          <div className="footer-col">
            <h2 className="footer-heading">Explore</h2>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/rooms">All stays</Link></li>
            </ul>
          </div>
          <div className="footer-col">
            <h2 className="footer-heading">Account</h2>
            <ul>
              <li><Link to="/login">Login</Link></li>
              <li><Link to="/register">Create an account</Link></li>
              <li><Link to="/my-bookings">My Bookings</Link></li>
            </ul>
          </div>
          <div className="footer-col">
            <h2 className="footer-heading">Getting here</h2>
            <p>Kochi airport is about 110 km away, roughly four hours by road through the ghats.</p>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} Munnar Stays · Pothamedu, Chithirapuram, Chinnakanal, Anachal</p>
        <ul className="footer-legal">
          <li><Link to="/rooms">Stays</Link></li>
          <li><Link to="/my-bookings">Bookings</Link></li>
          <li>College demo project, bookings are not real</li>
        </ul>
      </div>
    </div>
  </footer>
);

export default Footer;
