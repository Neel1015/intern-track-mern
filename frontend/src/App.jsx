import { useEffect, useState } from "react";

const BASE_URL = "https://intern-track-backend-wkdt.onrender.com";
const API = `${BASE_URL}/api/applications`;
const AUTH_API = `${BASE_URL}/api/auth`;
const STATUSES = ["Applied", "Interview", "Offer", "Rejected"];

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem("token") || "");
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const [items, setItems] = useState([]);
  const [statusFilter, setStatusFilter] = useState("All");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const authHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  });

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken("");
    setUser(null);
    setItems([]);
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);
    try {
      const endpoint = isRegister ? `${AUTH_API}/register` : `${AUTH_API}/login`;
      const payload = isRegister ? { name, email, password } : { email, password };
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Authentication failed");

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
      setName("");
      setEmail("");
      setPassword("");
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const loadItems = async (filter = statusFilter) => {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const url = filter === "All" ? API : `${API}?status=${encodeURIComponent(filter)}`;
      const res = await fetch(url, { headers: authHeaders() });
      if (res.status === 401) return handleLogout();
      if (!res.ok) throw new Error("Failed to load applications");
      setItems(await res.json());
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) loadItems(statusFilter);
  }, [token, statusFilter]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!company.trim() || !role.trim()) return;
    setError("");
    try {
      const res = await fetch(API, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ company: company.trim(), role: role.trim(), status: "Applied" }),
      });
      if (res.status === 401) return handleLogout();
      if (!res.ok) throw new Error("Failed to add application");
      setCompany("");
      setRole("");
      loadItems(statusFilter);
    } catch (e) {
      setError(e.message);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    setError("");
    try {
      const res = await fetch(`${API}/${id}`, {
        method: "PATCH",
        headers: authHeaders(),
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.status === 401) return handleLogout();
      if (!res.ok) throw new Error("Failed to update status");
      loadItems(statusFilter);
    } catch (e) {
      setError(e.message);
    }
  };

  const handleDelete = async (id) => {
    setError("");
    try {
      const res = await fetch(`${API}/${id}`, {
        method: "DELETE",
        headers: authHeaders(),
      });
      if (res.status === 401) return handleLogout();
      if (!res.ok) throw new Error("Failed to delete application");
      loadItems(statusFilter);
    } catch (e) {
      setError(e.message);
    }
  };

  if (!token) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <h1 className="auth-title">InternTrack MERN</h1>
          <p className="auth-subtitle">
            {isRegister
              ? "Create your account to start tracking applications"
              : "Sign in to manage your internship pipeline"}
          </p>

          {authError && <div className="error-box">{authError}</div>}

          <form onSubmit={handleAuthSubmit} className="auth-form">
            {isRegister && (
              <div className="field">
                <label>Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Neel Gokhale"
                  required
                />
              </div>
            )}
            <div className="field">
              <label>Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>
            <div className="field">
              <label>Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                minLength={6}
              />
            </div>
            <button type="submit" disabled={authLoading} className="btn-primary">
              {authLoading ? "Please wait..." : isRegister ? "Create Account" : "Sign In"}
            </button>
          </form>

          <p className="auth-switch">
            {isRegister ? "Already have an account?" : "Don't have an account?"}{" "}
            <button
              type="button"
              onClick={() => {
                setIsRegister(!isRegister);
                setAuthError("");
              }}
              className="link-btn"
            >
              {isRegister ? "Sign In" : "Sign Up"}
            </button>
          </p>
        </div>
      </div>
    );
  }

  const total = items.length;
  const applied = items.filter((i) => i.status === "Applied").length;
  const interview = items.filter((i) => i.status === "Interview").length;
  const offer = items.filter((i) => i.status === "Offer").length;

  return (
    <div className="dashboard-page">
      <div className="container">
        <header className="topbar">
          <div>
            <h1>InternTrack MERN</h1>
            <p className="muted">Welcome back{user?.name ? `, ${user.name}` : ""}</p>
          </div>
          <button onClick={handleLogout} className="btn-secondary">
            Logout
          </button>
        </header>

        <div className="stats-grid">
          <div className="stat-card"><span>Total Shown</span><strong>{total}</strong></div>
          <div className="stat-card"><span>Applied</span><strong className="blue">{applied}</strong></div>
          <div className="stat-card"><span>Interview</span><strong className="amber">{interview}</strong></div>
          <div className="stat-card"><span>Offer</span><strong className="green">{offer}</strong></div>
        </div>

        <form onSubmit={handleAdd} className="add-form">
          <input
            type="text"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Company (e.g., Frigga Cloud)"
          />
          <input
            type="text"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="Role (e.g., Software Developer Intern)"
          />
          <button type="submit" className="btn-primary add-btn">+ Add</button>
        </form>

        <div className="filters">
          {["All", ...STATUSES].map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`chip ${statusFilter === s ? "active" : ""}`}
            >
              {s}
            </button>
          ))}
        </div>

        {error && <div className="error-box">{error}</div>}

        {loading ? (
          <p className="muted">Loading applications...</p>
        ) : items.length === 0 ? (
          <p className="muted">No applications found.</p>
        ) : (
          <div className="list">
            {items.map((item) => (
              <div key={item._id} className="list-item">
                <div>
                  <div className="item-company">{item.company}</div>
                  <div className="item-role">{item.role}</div>
                </div>
                <div className="item-actions">
                  <select
                    value={item.status}
                    onChange={(e) => handleStatusChange(item._id, e.target.value)}
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  <button onClick={() => handleDelete(item._id)} className="btn-danger">
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}