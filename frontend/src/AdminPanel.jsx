
import { useEffect, useState } from "react";

function AdminPanel() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadUsers() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/v1/admin/users", {
        credentials: "include",
      });

      const data = await response.json().catch(() => ({}));

      if (response.status === 401) {
        throw new Error("Please log in as an admin first.");
      }

      if (response.status === 403) {
        throw new Error(
          "Access denied. This account does not have admin privileges."
        );
      }

      if (!response.ok) {
        throw new Error(
          data.error || data.message || "Could not load users."
        );
      }

      const userList = Array.isArray(data)
        ? data
        : Array.isArray(data.users)
        ? data.users
        : Array.isArray(data.data)
        ? data.data
        : [];

      setUsers(userList);
    } catch (err) {
      setError(err.message);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUsers();
  }, []);

  return (
    <div className="admin-panel">
      <div className="admin-panel-heading">
        <div>
          <span className="admin-eyebrow">ADMINISTRATION</span>
          <h2>Admin Dashboard</h2>
          <p>View registered user accounts and their roles.</p>
        </div>

        <button type="button" onClick={loadUsers}>
          Refresh
        </button>
      </div>

      {loading && <p>Loading registered users...</p>}

      {error && (
        <p className="admin-error" role="alert">
          {error}
        </p>
      )}

      {!loading && !error && (
        <>
          <div className="admin-summary">
            <div className="admin-stat">
              <span>Total Accounts</span>
              <strong>{users.length}</strong>
            </div>

            <div className="admin-stat">
              <span>Admin Accounts</span>
              <strong>
                {users.filter((user) => user.role === "admin").length}
              </strong>
            </div>
          </div>

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>User ID</th>
                  <th>Username</th>
                  <th>Role</th>
                </tr>
              </thead>

              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>{user.id}</td>
                    <td>{user.username}</td>
                    <td>
                      <span
                        className={
                          user.role === "admin"
                            ? "role-badge admin-role"
                            : "role-badge"
                        }
                      >
                        {user.role}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {users.length === 0 && (
            <p>No user accounts were returned.</p>
          )}
        </>
      )}
    </div>
  );
}

export default AdminPanel;
