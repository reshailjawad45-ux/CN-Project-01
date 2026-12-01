
import { useState } from "react";

function Login({ mode = "student", onSuccess }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          username: username.trim(),
          password,
        }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));

        throw new Error(
          response.status === 401
            ? "Invalid username or password."
            : data.error || data.message || "Login failed."
        );
      }

      // Verify the identity and role using the backend.
      const meResponse = await fetch("/api/v1/auth/me", {
        credentials: "include",
      });

      if (!meResponse.ok) {
        throw new Error(
          "Login succeeded, but the session could not be verified."
        );
      }

      const me = await meResponse.json();

      let serverRole =
        me.role ||
        me.user?.role ||
        me.data?.role ||
        me.current_user?.role;

      // Fallback if /auth/me does not include a role.
      if (!serverRole) {
        const adminResponse = await fetch(
          "/api/v1/admin/users",
          { credentials: "include" }
        );

        serverRole = adminResponse.ok ? "admin" : "user";
      }

      if (mode === "admin" && serverRole !== "admin") {
        setError(
          "This account does not have admin privileges."
        );
        return;
      }

      if (onSuccess) {
        onSuccess(serverRole);
      }
    } catch (err) {
      setError(err.message || "Could not connect to server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <h2>
        {mode === "admin" ? "Admin Login" : "Student Login"}
      </h2>

      <p className="login-helper">
        {mode === "admin"
          ? "Sign in using your administrator account."
          : "Sign in to access your student records."}
      </p>

      <form onSubmit={handleSubmit}>
        <label htmlFor="login-username">
          Username
        </label>

        <input
          id="login-username"
          type="text"
          placeholder="Enter your username"
          autoComplete="username"
          value={username}
          onChange={(event) =>
            setUsername(event.target.value)
          }
          required
        />

        <label htmlFor="login-password">
          Password
        </label>

        <input
          id="login-password"
          type="password"
          placeholder="Enter your password"
          autoComplete="current-password"
          value={password}
          onChange={(event) =>
            setPassword(event.target.value)
          }
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "Signing in..." : "Login"}
        </button>
      </form>

      {error && (
        <p
          role="alert"
          style={{
            color: "#dc2626",
            marginTop: "16px",
          }}
        >
          {error}
        </p>
      )}
    </div>
  );
}

export default Login;
