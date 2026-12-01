import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { registerAPI, findUserByEmailAPI } from "../services/apiService";
import { useAuth } from "../context/AuthContext";
import styles from "./Auth.module.css";

const Register = () => {
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validate = () => {
    const errs = {};
    if (form.name.trim().length < 3) errs.name = "Name must be at least 3 characters";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = "Enter a valid email";
    if (!/^[6-9]\d{9}$/.test(form.phone)) errs.phone = "Enter a valid 10-digit mobile number";
    if (form.password.length < 6) errs.password = "Password must be at least 6 characters";
    if (form.password !== form.confirm) errs.confirm = "Passwords do not match";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      setLoading(true);
      const email = form.email.trim().toLowerCase();
      const existing = await findUserByEmailAPI(email);
      if (existing.length > 0) {
        setErrors({ email: "This email is already registered" });
        return;
      }
      const newUser = await registerAPI({
        name: form.name.trim(),
        email,
        phone: form.phone,
        password: form.password,
        role: "user",
      });
      login(newUser);
      toast.success("Account created. Welcome to Munnar Stays.");
      navigate("/rooms");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  // autoComplete tells the browser what to fill in (name, email, new password...)
  const field = (name, label, type = "text", autoComplete = "off") => (
    <div className="mb-3">
      <label htmlFor={name} className="field-label">{label}</label>
      <input id={name} type={type} name={name} autoComplete={autoComplete} className={`field-input ${errors[name] ? "is-invalid" : ""}`} value={form[name]} onChange={handleChange} />
      <div className="field-error">{errors[name]}</div>
    </div>
  );

  return (
    <div className={`container page ${styles.wrap}`}>
      <section className={`${styles.card} fade-up`}>
        {/* photo side, hidden on phones */}
        <div className={styles.photo}>
          <img src="/hero-web.jpg" alt="Rows of tea bushes on a hillside with mist in the valley" />
        </div>

        <div className={styles.formSide}>
          <h1 className={styles.title}>Create your account</h1>
          <p className={styles.lead}>You need one to book a stay. It takes a minute.</p>
          <form onSubmit={handleSubmit} noValidate>
            {field("name", "Full name", "text", "name")}
            {field("email", "Email", "email", "email")}
            {field("phone", "Mobile number", "tel", "tel")}
            {field("password", "Password", "password", "new-password")}
            {field("confirm", "Confirm password", "password", "new-password")}
            <button type="submit" className="pill-btn full mt-2" disabled={loading}>{loading ? "Creating..." : "Register"}</button>
          </form>
          <p className={styles.switch}>
            Already have an account? <Link to="/login">Login ›</Link>
          </p>
          <p className={styles.demo}>
            This is a college demo project. Please don&apos;t use a real password or phone number.
          </p>
        </div>
      </section>
    </div>
  );
};

export default Register;
