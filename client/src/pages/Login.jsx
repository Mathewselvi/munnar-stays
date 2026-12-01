import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import { loginAPI } from "../services/apiService";
import { useAuth } from "../context/AuthContext";
import styles from "./Auth.module.css";

const Login = () => {
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      toast.warn("Please fill all fields");
      return;
    }
    try {
      setLoading(true);
      const result = await loginAPI(form.email.trim().toLowerCase(), form.password);
      if (result.length === 0) {
        toast.error("Invalid email or password");
        return;
      }
      login(result[0]);
      toast.success(`Welcome back, ${result[0].name}!`);
      const redirectTo = location.state?.from || (result[0].role === "admin" ? "/admin" : "/rooms");
      navigate(redirectTo);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`container page ${styles.wrap}`}>
      <section className={`${styles.card} fade-up`}>
        {/* photo side, hidden on phones */}
        <div className={styles.photo}>
          <img src="/hero-web.jpg" alt="Rows of tea bushes on a hillside with mist in the valley" />
        </div>

        <div className={styles.formSide}>
          <h1 className={styles.title}>Welcome back</h1>
          <p className={styles.lead}>Log in to book a stay and see your trips.</p>
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label htmlFor="email" className="field-label">Email</label>
              <input id="email" type="email" name="email" autoComplete="email" className="field-input" value={form.email} onChange={handleChange} />
            </div>
            <div className="mb-4">
              <label htmlFor="password" className="field-label">Password</label>
              <input id="password" type="password" name="password" autoComplete="current-password" className="field-input" value={form.password} onChange={handleChange} />
            </div>
            <button type="submit" className="pill-btn full" disabled={loading}>{loading ? "Logging in..." : "Login"}</button>
          </form>
          <p className={styles.switch}>
            New here? <Link to="/register">Create an account ›</Link>
          </p>
          <p className={styles.demo}>
            Demo: user@test.com / user123 · admin@munnarstays.com / admin123
          </p>
        </div>
      </section>
    </div>
  );
};

export default Login;
