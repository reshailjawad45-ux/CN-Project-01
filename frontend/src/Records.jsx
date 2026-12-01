
import { useEffect, useState } from "react";

export default function Records() {
  const [records, setRecords] = useState([]);
  const [form, setForm] = useState({
    name: "",
    course: "",
    phone: "",
  });

  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingRecords, setLoadingRecords] = useState(true);

  async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
      ...options,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    const result = await response.json();

    if (response.status === 401) {
      setRecords([]);
      setEditingId(null);
      setForm({
        name: "",
        course: "",
        phone: "",
      });

      throw new Error(
        "Session expired. Please log in again."
      );
    }

    if (!response.ok) {
      throw new Error(
        result.error || `HTTP ${response.status}`
      );
    }

    return result;
  }

  async function loadRecords() {
    setLoadingRecords(true);

    try {
      setError("");

      const result = await apiRequest("/api/v1/records");

      setRecords(
        Array.isArray(result.data) ? result.data : []
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingRecords(false);
    }
  }

  useEffect(() => {
    loadRecords();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setMessage("");
    setLoading(true);

    try {
      const url =
        editingId === null
          ? "/api/v1/records"
          : `/api/v1/records/${editingId}`;

      const method =
        editingId === null ? "POST" : "PUT";

      await apiRequest(url, {
        method,
        body: JSON.stringify(form),
      });

      setMessage(
        editingId === null
          ? "Record created successfully!"
          : "Record updated successfully!"
      );

      setForm({
        name: "",
        course: "",
        phone: "",
      });

      setEditingId(null);

      await loadRecords();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleEdit(record) {
    setEditingId(record.id);

    setForm({
      name: record.name,
      course: record.course,
      phone: record.phone,
    });

    setMessage("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this record?")) {
      return;
    }

    setError("");
    setMessage("");
    setLoading(true);

    try {
      await apiRequest(`/api/v1/records/${id}`, {
        method: "DELETE",
      });

      setMessage("Record deleted successfully!");

      if (editingId === id) {
        setEditingId(null);
        setForm({
          name: "",
          course: "",
          phone: "",
        });
      }

      await loadRecords();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function cancelEdit() {
    setEditingId(null);
    setForm({
      name: "",
      course: "",
      phone: "",
    });
  }

  return (
    <div className="records-page">
      <div className="records-heading">
        <div>
          <span className="records-eyebrow">
            STUDENT INFORMATION
          </span>
          <h2>Student Records</h2>
          <p>
            Add and manage your student information.
          </p>
        </div>
      </div>

      {error && (
        <div className="records-alert records-alert-error" role="alert">
          {error}
        </div>
      )}

      {message && !error && (
        <div className="records-alert records-alert-success" role="status">
          {message}
        </div>
      )}

      <section className="records-form-section">
        <h3>
          {editingId === null
            ? "Add New Record"
            : "Edit Student Record"}
        </h3>

        <form onSubmit={handleSubmit}>
          <div className="records-form-grid">
            <div className="records-field">
              <label htmlFor="record-name">
                Student Name
              </label>
              <input
                id="record-name"
                type="text"
                name="name"
                placeholder="Enter student name"
                value={form.name}
                onChange={handleChange}
                required
                maxLength={100}
              />
            </div>

            <div className="records-field">
              <label htmlFor="record-course">
                Course
              </label>
              <input
                id="record-course"
                type="text"
                name="course"
                placeholder="Enter course name"
                value={form.course}
                onChange={handleChange}
                required
                maxLength={100}
              />
            </div>

            <div className="records-field">
              <label htmlFor="record-phone">
                Phone Number
              </label>
              <input
                id="record-phone"
                type="tel"
                name="phone"
                placeholder="Enter phone number"
                value={form.phone}
                onChange={handleChange}
                required
                maxLength={30}
              />
            </div>
          </div>

          <div className="records-form-actions">
            <button type="submit" disabled={loading}>
              {loading
                ? "Saving..."
                : editingId === null
                ? "Create Record"
                : "Update Record"}
            </button>

            {editingId !== null && (
              <button
                type="button"
                className="records-cancel-btn"
                onClick={cancelEdit}
                disabled={loading}
              >
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="records-list-section">
        <div className="records-list-heading">
          <div>
            <h3>My Records</h3>
            <p>
              Student records linked to your account
            </p>
          </div>

          <span className="records-count">
            {records.length} {records.length === 1 ? "Record" : "Records"}
          </span>
        </div>

        {loadingRecords ? (
          <p className="records-empty">
            Loading records...
          </p>
        ) : !error && records.length === 0 ? (
          <p className="records-empty">
            No records found. Add your first student record above.
          </p>
        ) : records.length > 0 ? (
          <div className="records-table-wrap">
            <table className="records-table">

<thead>
  <tr>
    <th>Student Name</th>
    <th>Course</th>
    <th>Phone Number</th>
    <th>Actions</th>
  </tr>
</thead>


              <tbody>
                {records.map((record) => (
                  <tr key={record.id}>

                    <td className="records-name">
                      {record.name}
                    </td>

                    <td>{record.course}</td>

                    <td>{record.phone}</td>

                    <td>
                      <div className="records-row-actions">
                        <button
                          type="button"
                          className="records-edit-btn"
                          disabled={loading}
                          onClick={() => handleEdit(record)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="records-delete-btn"
                          disabled={loading}
                          onClick={() =>
                            handleDelete(record.id)
                          }
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>
    </div>
  );
}
