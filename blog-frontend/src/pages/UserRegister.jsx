import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

function UserRegister() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const register = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      alert("Password และ Confirm Password ไม่ตรงกัน");
      return;
    }

    try {
      await api.post("/api/users/register", {
        username,
        password,
      });

      alert("สมัคร User สำเร็จ กรุณา Login");
      navigate("/login");
    } catch (error) {
      alert(error.response?.data?.message || "สมัคร User ไม่สำเร็จ");
    }
  };

  return (
    <div className="login-page auth-page auth-page-register">
      <Link className="auth-back-link" to="/">
        Back to Gallery
      </Link>

      <section className="auth-shell">
        <aside className="auth-showcase" aria-hidden="true">
          <div className="auth-showcase-topline">
            <span>New Pass</span>
            <b>Art Journal</b>
          </div>

          <div className="auth-art-board">
            <span className="auth-art-piece piece-cobalt" />
            <span className="auth-art-piece piece-coral" />
            <span className="auth-art-piece piece-mint" />
            <span className="auth-art-piece piece-gold" />
            <span className="auth-art-caption">Collector Entry</span>
          </div>

          <div className="auth-gallery-strip">
            <span />
            <span />
            <span />
          </div>
        </aside>

        <div className="login-card auth-card panel panel-pad">
          <div className="auth-card-header">
            <span className="auth-kicker">Create Access</span>
            <h1>Create User</h1>
            <p>สมัครบัญชีผู้ใช้ทั่วไปสำหรับเข้าชมและแสดงความคิดเห็น</p>
          </div>

          <form className="form-panel auth-form" onSubmit={register}>
            <div className="field">
              <label htmlFor="registerUsername">Username</label>
              <input
                id="registerUsername"
                type="text"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="registerPassword">Password</label>
              <input
                id="registerPassword"
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <input
                id="confirmPassword"
                type="password"
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>

            <button className="button button-primary auth-submit" type="submit">
              Register
            </button>

            <div className="auth-link-row">
              <Link className="button button-ghost" to="/login">
                Back to Login
              </Link>

              <Link className="button button-ghost" to="/">
                Back to Gallery
              </Link>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}

export default UserRegister;
