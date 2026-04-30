import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import {
  FiLock,
  FiMail,
  FiEye,
  FiEyeOff,
  FiShield,
  FiDatabase,
  FiCloud,
} from "react-icons/fi";

const LoginPage = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!formData.email || !formData.password) {
      alert("Email and password are required");
      return;
    }

    setLoading(true);

    const { data, error } = await supabase.auth.signInWithPassword({
      email: formData.email,
      password: formData.password,
    });

    if (error) {
      alert(error.message);
      setLoading(false);
      return;
    }

    const user = data.user;

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profileError || profile?.role !== "admin") {
      await supabase.auth.signOut();
      alert("You are not authorized as admin");
      setLoading(false);
      return;
    }

    navigate("/");
    setLoading(false);
  };

  return (
    <div className="login-shell">
      <div className="login-hero">
        <div className="login-hero-overlay" />
        <div className="login-hero-content">
          <div className="login-hero-badge">Agrisense Admin Portal</div>
          <h1>Manage agriculture data with confidence.</h1>
          <p>
            Securely control news, crops, diseases, contacts, and user profiles
            from one centralized dashboard connected to Supabase.
          </p>

          <div className="login-feature-list">
            <div className="login-feature-item">
              <span className="login-feature-icon">
                <FiShield />
              </span>
              <div>
                <h4>Protected Admin Access</h4>
                <p>Only authorized admins can access the system.</p>
              </div>
            </div>

            <div className="login-feature-item">
              <span className="login-feature-icon">
                <FiDatabase />
              </span>
              <div>
                <h4>Live Data Management</h4>
                <p>Update shared Supabase data used by the mobile app.</p>
              </div>
            </div>

            <div className="login-feature-item">
              <span className="login-feature-icon">
                <FiCloud />
              </span>
              <div>
                <h4>Cloud Connected</h4>
                <p>Manage images, guides, and records in real time.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="login-panel">
        <div className="login-card-pro">
          <div className="login-brand-pro">
            <div className="login-brand-icon-pro">A</div>
            <div>
              <h2>Agrisense Admin</h2>
              <p>Sign in to continue to the dashboard</p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="login-form-pro">
            <div className="form-group">
              <label>Email Address</label>
              <div className="login-input-pro">
                <span className="login-input-icon">
                  <FiMail />
                </span>
                <input
                  type="email"
                  name="email"
                  placeholder="Enter admin email"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Password</label>
              <div className="login-input-pro">
                <span className="login-input-icon">
                  <FiLock />
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Enter password"
                  value={formData.password}
                  onChange={handleChange}
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
            </div>

            <button type="submit" className="login-submit-btn" disabled={loading}>
              {loading ? "Signing in..." : "Login to Admin Panel"}
            </button>
          </form>

          <div className="login-footer-note">
            Use the admin account created in Supabase Authentication and linked
            to the <strong>profiles</strong> table with role set to{" "}
            <strong>admin</strong>.
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;