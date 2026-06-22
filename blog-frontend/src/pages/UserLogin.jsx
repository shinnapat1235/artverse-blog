import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

function UserLogin() {
  const navigate = useNavigate();
  const navigateTimerRef = useRef(null);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    return () => {
      if (navigateTimerRef.current) {
        window.clearTimeout(navigateTimerRef.current);
      }
    };
  }, []);

  const showSuccessAndRedirect = (message, path) => {
    setNotice({
      type: "success",
      title: "Login สำเร็จ",
      message,
    });

    navigateTimerRef.current = window.setTimeout(() => {
      navigate(path);
    }, 950);
  };

  const login = async (e) => {
    e.preventDefault();

    if (!username.trim() || !password.trim()) {
      setNotice({
        type: "error",
        title: "กรอกข้อมูลไม่ครบ",
        message: "กรุณากรอก Username และ Password",
      });
      return;
    }

    setIsSubmitting(true);
    setNotice(null);

    try {
      const adminRes = await api.post("/api/admin/login", {
        username,
        password,
      });

      localStorage.setItem("token", adminRes.data.token);
      localStorage.setItem("adminUsername", username);
      localStorage.removeItem("userToken");
      localStorage.removeItem("username");

      showSuccessAndRedirect("เข้าสู่ระบบ Admin แล้ว กำลังพาไปหน้า Admin Panel", "/admin/blogs");
    } catch (adminError) {
      try {
        const userRes = await api.post("/api/users/login", {
          username,
          password,
        });

        localStorage.setItem("userToken", userRes.data.token);
        localStorage.setItem("username", userRes.data.username);
        localStorage.removeItem("token");
        localStorage.removeItem("adminUsername");

        showSuccessAndRedirect("เข้าสู่ระบบเรียบร้อย กำลังพาไปหน้า Gallery", "/");
      } catch (userError) {
        setNotice({
          type: "error",
          title: "Login ไม่สำเร็จ",
          message:
            userError.response?.data?.message ||
            adminError.response?.data?.message ||
            "Username หรือ Password ไม่ถูกต้อง",
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="login-page auth-page">
      <Link className="auth-back-link" to="/">
        Back to Gallery
      </Link>

      <section className="auth-shell">
        <aside className="auth-showcase" aria-hidden="true">
          <div className="auth-showcase-topline">
            <span>Open Studio</span>
            <b>Art Journal</b>
          </div>

          <div className="auth-art-board">
            <span className="auth-art-piece piece-cobalt" />
            <span className="auth-art-piece piece-coral" />
            <span className="auth-art-piece piece-mint" />
            <span className="auth-art-piece piece-gold" />
            <span className="auth-art-caption">Curated Access</span>
          </div>

          <div className="auth-gallery-strip">
            <span />
            <span />
            <span />
          </div>
        </aside>

        <div className="login-card auth-card panel panel-pad">
          <div className="auth-card-header">
            <span className="auth-kicker">Member Portal</span>
            <h1>Login</h1>
          </div>

          <form className="form-panel auth-form" onSubmit={login}>
            <div className="field">
              <label htmlFor="userLoginUsername">Username</label>
              <input
                id="userLoginUsername"
                type="text"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="userLoginPassword">Password</label>
              <input
                id="userLoginPassword"
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button
              className="button button-primary auth-submit"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Checking..." : "Login"}
            </button>

            <div className="auth-link-row">
              <Link className="button button-ghost" to="/register">
                Create Account
              </Link>

              <Link className="button button-ghost" to="/">
                Back to Gallery
              </Link>
            </div>
          </form>
        </div>
      </section>

      {notice && (
        <div
          className={`auth-popup auth-popup-${notice.type}`}
          role="dialog"
          aria-modal="true"
          aria-live="assertive"
        >
          <div className="auth-popup-card">
            <span className="auth-popup-mark">
              {notice.type === "success" ? "OK" : "!"}
            </span>
            <div>
              <h2>{notice.title}</h2>
              <p>{notice.message}</p>
            </div>

            {notice.type === "success" ? (
              <span className="auth-popup-progress" aria-hidden="true" />
            ) : (
              <button
                className="button button-ghost"
                type="button"
                onClick={() => setNotice(null)}
              >
                ลองอีกครั้ง
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default UserLogin;
