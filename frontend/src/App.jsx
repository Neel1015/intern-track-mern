import { useEffect, useState } from "react";

const API = "https://intern-track-backend-wkdt.onrender.com/api/applications";
const STATUSES = ["Applied", "Interview", "Offer", "Rejected"];

export default function App() {
  const [items, setItems] = useState([]);
  const [statusFilter, setStatusFilter] = useState("All");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const loadItems = async (filter = statusFilter) => {
    setLoading(true);
    setError("");
    try {
      const url = filter === "All" ? API : `${API}?status=${encodeURIComponent(filter)}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to load applications");
      setItems(await res.json());
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItems(statusFilter);
  }, [statusFilter]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    const res = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ company: company.trim(), role: role.trim() }),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.error || "Could not save application");
    setCompany("");
    setRole("");
    loadItems(statusFilter);
  };

  const handleStatusChange = async (id, status) => {
    await fetch(`${API}/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    loadItems(statusFilter);
  };

  const handleDelete = async (id) => {
    await fetch(`${API}/${id}`, { method: "DELETE" });
    loadItems(statusFilter);
  };

  const appliedCount = items.filter((i) => i.status === "Applied").length;
  const interviewCount = items.filter((i) => i.status === "Interview").length;
  const offerCount = items.filter((i) => i.status === "Offer").length;

  return (
    <main className="app-shell">
      <header className="header">
        <h1>InternTrack MERN</h1>
        <p className="subtitle">Track your internship pipeline from application to offer.</p>
      </header>

      <section className="stats-grid" aria-label="Application summary">
        <div className="stat-card">
          <div className="stat-label">Total Shown</div>
          <div className="stat-value">{items.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Applied</div>
          <div className="stat-value">{appliedCount}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Interviews</div>
          <div className="stat-value">{interviewCount}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Offers</div>
          <div className="stat-value">{offerCount}</div>
        </div>
      </section>

      <form className="add-form" onSubmit={handleCreate}>
        <input
          placeholder="Company (e.g. Frigga Cloud)"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          required
        />
        <input
          placeholder="Role (e.g. Software Developer Intern)"
          value={role}
          onChange={(e) => setRole(e.target.value)}
          required
        />
        <button type="submit" className="btn-primary">+ Add</button>
      </form>

      <div className="filter-bar">
        {["All", ...STATUSES].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStatusFilter(s)}
            className={`filter-pill ${statusFilter === s ? "active" : ""}`}
          >
            {s}
          </button>
        ))}
      </div>

      {error && (
        <div className="error-banner" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="empty-state">Loading applications...</div>
      ) : items.length === 0 ? (
        <div className="empty-state">
          No applications in <strong>{statusFilter}</strong> yet. Add one above!
        </div>
      ) : (
        <ul className="app-list">
          {items.map((item) => (
            <li key={item._id} className="app-card">
              <div className="app-info">
                <div className="app-company">{item.company}</div>
                <div className="app-role">{item.role}</div>
              </div>
              <div className="app-actions">
                <select
                  className={`status-select status-${item.status}`}
                  value={item.status}
                  onChange={(e) => handleStatusChange(item._id, e.target.value)}
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="btn-delete"
                  onClick={() => handleDelete(item._id)}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}