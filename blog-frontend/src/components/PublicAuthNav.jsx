import { useState } from "react";
import { Link } from "react-router-dom";

function PublicAuthNav({ className = "public-nav" }) {
  const [account, setAccount] = useState(() => {
    if (localStorage.getItem("token")) {
      return {
        role: "Admin",
        username: localStorage.getItem("adminUsername") || "admin",
      };
    }

    const username = localStorage.getItem("username");

    if (username) {
      return {
        role: "Name",
        username,
      };
    }

    return null;
  });

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("adminUsername");
    localStorage.removeItem("userToken");
    localStorage.removeItem("username");
    setAccount(null);
  };

  return (
    <nav className={className}>
      {account ? (
        <>
          <span className="user-chip">
            {account.role}: {account.username}
          </span>
          {account.role === "Admin" && (
            <Link className="button button-primary" to="/admin/blogs">
              Admin Panel
            </Link>
          )}
          <button className="button button-ghost" type="button" onClick={logout}>
            Logout
          </button>
        </>
      ) : (
        <>
          <Link className="button button-ghost" to="/login">
            Login
          </Link>
          <Link className="button button-primary" to="/register">
            Register
          </Link>
        </>
      )}
    </nav>
  );
}

export default PublicAuthNav;
