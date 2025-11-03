import React, { useState } from "react";
import api from "../api/api";
import { saveUser } from "../utils/storage";
import { useNavigate, Link } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState(null);
  const navigate = useNavigate();

  function submit(e) {
    e.preventDefault();
    setErr(null);
    api.post("/auth/login", { email, password })
      .then(res => {
        const user = res.data;
        saveUser(user);
        navigate("/");
        window.location.reload(); // quick refresh to update navbar
      })
      .catch(err => {
        setErr(err?.response?.data?.error || "Login failed");
      });
  }

  return (
    <div className="page container auth-page">
      <div className="auth-card">
        <h2>Login</h2>
        {err && <div className="flash error">{err}</div>}
        <form onSubmit={submit}>
          <label>Email<input value={email} onChange={(e)=>setEmail(e.target.value)} required/></label>
          <label>Password<input type="password" value={password} onChange={(e)=>setPassword(e.target.value)} required/></label>
          <div className="form-actions">
            <button className="btn">Login</button>
            <Link to="/register" className="btn btn-ghost">Register</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
