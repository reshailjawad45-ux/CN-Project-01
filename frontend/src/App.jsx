
import { useEffect, useState } from "react";
import Register from "./Register";
import Login from "./Login";
import Records from "./Records";
import ChangePassword from "./ChangePassword";
import AdminPanel from "./AdminPanel";

function App() {
  const [page, setPage] = useState("register");
  const [loginMode, setLoginMode] = useState("student");
  const [role, setRole] = useState(null);
  const [loggedIn, setLoggedIn] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);

  const isAdmin = loggedIn && role === "admin";

  useEffect(() => {
    let active = true;

    async function checkSession() {
      try {
        const response = await fetch("/api/v1/auth/me", {
          credentials: "include",
        });

        if (!response.ok) {
          throw new Error("Not logged in");
        }

        const data = await response.json();

        let serverRole =
          data.role ||
          data.user?.role ||
          data.data?.role ||
          data.current_user?.role;

        if (!serverRole) {
          const adminCheck = await fetch("/api/v1/admin/users", {
            credentials: "include",
          });

          serverRole = adminCheck.ok ? "admin" : "user";
        }

        if (active) {
          setLoggedIn(true);
          setRole(serverRole);
        }
      } catch {
        if (active) {
          setLoggedIn(false);
          setRole(null);
        }
      } finally {
        if (active) {
          setCheckingSession(false);
        }
      }
    }

    checkSession();

    return () => {
      active = false;
    };
  }, []);

  function handleLoginSuccess(serverRole) {
    setLoggedIn(true);
    setRole(serverRole);

    if (serverRole === "admin" && loginMode === "admin") {
      setPage("admin");
    } else {
      setPage("records");
    }
  }

  async function handleLogout() {
    try {
      const response = await fetch("/api/v1/auth/logout", {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Logout failed");
      }

      setLoggedIn(false);
      setRole(null);
      setLoginMode("student");
      setPage("login");
    } catch (error) {
      alert(error.message);
    }
  }

  return (
    <div className="portal-shell">
      <header className="portal-header">
        <div className="portal-brand">
          <div className="portal-logo">🎓</div>

          <div>
            <strong>Student Portal</strong>
            <span>Registration & Records Management</span>
          </div>
        </div>

        <nav className="portal-nav" aria-label="Main navigation">
          <button
            type="button"
            className={page === "register" ? "active" : ""}
            onClick={() => setPage("register")}
          >
            Register
          </button>

          <button
            type="button"
            className={page === "login" ? "active" : ""}
            onClick={() => setPage("login")}
          >
            Login
          </button>

          <button
            type="button"
            className={page === "records" ? "active" : ""}
            onClick={() => setPage("records")}
          >
            Records
          </button>

          <button
            type="button"
            className={
              page === "changePassword" ? "active" : ""
            }
            onClick={() => setPage("changePassword")}
          >
            Change Password
          </button>

          {isAdmin && (
            <button
              type="button"
              className={page === "admin" ? "active" : ""}
              onClick={() => setPage("admin")}
            >
              Admin Dashboard
            </button>
          )}

          {loggedIn && (
            <button
              type="button"
              className="logout-button"
              onClick={handleLogout}
            >
              Logout
            </button>
          )}
        </nav>
      </header>

      <main className="portal-main portal-main-single">
        <section className="portal-content portal-content-single">
          <div className="portal-page-intro">
            <span className="content-eyebrow">
              STUDENT MANAGEMENT SYSTEM
            </span>
            <p>
              Manage your account and student records securely.
            </p>
          </div>

          <div className="portal-page">
            {page === "register" && <Register />}

            {page === "login" && (
              <>
                <div className="login-mode-switch">
                  <button
                    type="button"
                    className={
                      loginMode === "student" ? "selected" : ""
                    }
                    onClick={() => setLoginMode("student")}
                  >
                    Student Login
                  </button>

                  <button
                    type="button"
                    className={
                      loginMode === "admin" ? "selected" : ""
                    }
                    onClick={() => setLoginMode("admin")}
                  >
                    Admin Login
                  </button>
                </div>

                <Login
                  key={loginMode}
                  mode={loginMode}
                  onSuccess={handleLoginSuccess}
                />
              </>
            )}

            {page === "records" && <Records />}

            {page === "changePassword" && (
              <ChangePassword />
            )}

            {page === "admin" && (
              isAdmin ? (
                <>
                  <button
                    type="button"
                    onClick={() => setPage("records")}
                  >
                    ← Back to Records
                  </button>

                  <AdminPanel />
                </>
              ) : (
                <div>
                  <h2>Admin Access Required</h2>
                  <p>
                    Please log in with a verified admin account.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setLoginMode("admin");
                      setPage("login");
                    }}
                  >
                    Back to Login
                  </button>
                </div>
              )
            )}

            {checkingSession && (
              <p>Checking account session...</p>
            )}
          </div>
        </section>
      </main>

      <footer className="portal-footer">
        <span>© 2026 Student Registration Portal</span>
        <span>Secure Student Records Management</span>
      </footer>
    </div>
  );
}

export default App;
