import { useEffect, useState } from "react";
import { API_URL } from "../config";

const emptyForm = {
  id: null,
  title: "",
  location: "",
  target_amount: "",
  collected_amount: "",
  status: "Active",
};

export default function TrackerDashboard({ account, onLogout }) {
  const [drives, setDrives] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [filter, setFilter] = useState("All");
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(true);

  const canEdit = account.role === "admin" || account.role === "staff";
  const canDelete = account.role === "admin";

  const loadDrives = async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch(`${API_URL}/drives.php`);
      if (!res.ok) throw new Error("Failed to fetch drives");
      const data = await res.json();
      setDrives(Array.isArray(data) ? data : []);
    } catch {
      setErrorMsg("Unable to load donation drives from the server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDrives();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setStatusMsg("");

    const isEditing = Boolean(form.id);
    const payload = {
      ...form,
      target_amount: Number(form.target_amount),
      collected_amount: Number(form.collected_amount || 0),
    };

    try {
      const res = await fetch(`${API_URL}/drives.php`, {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || "Could not save drive.");
        return;
      }

      setForm(emptyForm);
      setStatusMsg(isEditing ? "Donation drive updated." : "New donation drive added.");
      loadDrives();
    } catch {
      setErrorMsg("Network error while saving drive.");
    }
  };

  const handleStartEdit = (drive) => {
    setErrorMsg("");
    setStatusMsg("");
    setForm({
      id: drive.id,
      title: drive.title,
      location: drive.location,
      target_amount: drive.target_amount,
      collected_amount: drive.collected_amount,
      status: drive.status,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Remove this donation drive?")) return;
    setErrorMsg("");
    setStatusMsg("");

    try {
      const res = await fetch(`${API_URL}/drives.php?id=${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || "Failed to delete drive.");
        return;
      }
      setStatusMsg("Donation drive deleted.");
      loadDrives();
    } catch {
      setErrorMsg("Network error while deleting drive.");
    }
  };

  const visibleDrives =
    filter === "All" ? drives : drives.filter((d) => d.status === filter);

  const totalCollected = drives.reduce((sum, d) => sum + Number(d.collected_amount), 0);
  const totalTarget = drives.reduce((sum, d) => sum + Number(d.target_amount), 0);

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <h1>AmbagLumina
            🤝</h1>
          <p className="muted">
            Signed in as <strong>{account.display_name}</strong>{" "}
            <span className="role-badge">{account.role.toUpperCase()}</span>
          </p>
        </div>
        <button type="button" className="btn danger" onClick={onLogout}>
          Logout
        </button>
      </header>

      {errorMsg && <div className="alert error">{errorMsg}</div>}
      {statusMsg && <div className="alert success">{statusMsg}</div>}

      <section className="kpi-grid">
        <div className="kpi-box">
          <span>Active & Total Drives</span>
          <strong>{drives.length}</strong>
        </div>
        <div className="kpi-box">
          <span>Total Collected</span>
          <strong>₱{totalCollected.toLocaleString()}</strong>
        </div>
        <div className="kpi-box">
          <span>Combined Target</span>
          <strong>₱{totalTarget.toLocaleString()}</strong>
        </div>
      </section>

      <section className="panel">
        <h2>{form.id ? "Edit Donation Drive" : "Add Donation Drive"}</h2>
        <form onSubmit={handleSave} className="drive-form">
          <input
            type="text"
            name="title"
            placeholder="Drive Title (e.g., Relief Goods Drive)"
            value={form.title}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="location"
            placeholder="Target Area / Barangay"
            value={form.location}
            onChange={handleChange}
            required
          />
          <input
            type="number"
            name="target_amount"
            placeholder="Goal Amount (₱)"
            min="1"
            step="0.01"
            value={form.target_amount}
            onChange={handleChange}
            required
          />
          <input
            type="number"
            name="collected_amount"
            placeholder="Collected So Far (₱)"
            min="0"
            step="0.01"
            value={form.collected_amount}
            onChange={handleChange}
          />
          {canEdit && (
            <select name="status" value={form.status} onChange={handleChange}>
              <option value="Active">Active</option>
              <option value="Completed">Completed</option>
            </select>
          )}
          <div className="form-buttons">
            <button type="submit" className="btn primary">
              {form.id ? "Save Changes" : "Add This Donations"}
            </button>
            {form.id && (
              <button
                type="button"
                className="btn ghost"
                onClick={() => setForm(emptyForm)}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="panel">
        <div className="list-head">
          <h2> Donation Drives</h2>
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="All">All Drives</option>
            <option value="Active">Active Only</option>
            <option value="Completed">Completed Only</option>
          </select>
        </div>

        {loading ? (
          <p className="muted">Loading drives...</p>
        ) : visibleDrives.length === 0 ? (
          <p className="muted">No donation drives match this filter.</p>
        ) : (
          <div className="drive-list">
            {visibleDrives.map((drive) => {
              const pct = Math.min(
                100,
                Math.round((drive.collected_amount / Math.max(1, drive.target_amount)) * 100)
              );

              return (
                <article key={drive.id} className="drive-item">
                  <div className="drive-top">
                    <div>
                      <h3>{drive.title}</h3>
                      <p className="muted">{drive.location}</p>
                    </div>
                    <span className={`status-pill ${drive.status.toLowerCase()}`}>
                      {drive.status}
                    </span>
                  </div>

                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${pct}%` }} />
                  </div>

                  <div className="drive-meta">
                    <span>
                      <strong>₱{drive.collected_amount.toLocaleString()}</strong> / ₱
                      {drive.target_amount.toLocaleString()} ({pct}%)
                    </span>

                    <div className="row-actions">
                      {canEdit && (
                        <button
                          type="button"
                          className="btn small"
                          onClick={() => handleStartEdit(drive)}
                        >
                          Edit
                        </button>
                      )}
                      {canDelete && (
                        <button
                          type="button"
                          className="btn small danger"
                          onClick={() => handleDelete(drive.id)}
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}