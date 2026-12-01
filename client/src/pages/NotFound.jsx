import { Link } from "react-router-dom";

const NotFound = () => (
  <section className="container page not-found fade-up">
    <h1 className="not-found-code">404</h1>
    <p className="subhead">We looked through the mist. This page isn’t here.</p>
    <Link to="/" className="pill-btn mt-4">Back to home</Link>
  </section>
);

export default NotFound;
