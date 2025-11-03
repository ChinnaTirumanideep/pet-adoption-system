import React, { useState } from "react";
import api from "../api/api";
import { saveUser } from "../utils/storage";
import { useNavigate, Link } from "react-router-dom";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState(null);
  const navigate = useNavigate();

  function submit(e) {
    e.preventDefault();
    setErr(null);
    api.post("/auth/register", { name, email, password })
      .then(res => {
        const user = res.data;
        saveUser(user);
        navigate("/");
        window.location.reload();
      })
      .catch(err => {
        setErr(err?.response?.data?.error || "Registration failed");
      });
  }

  return (
    <div className="page container auth-page">
      <div className="auth-card">
        <h2>Create account</h2>
        {err && <div className="flash error">{err}</div>}
        <form onSubmit={submit}>
          <label>Name<input value={name} onChange={e=>setName(e.target.value)} required/></label>
          <label>Email<input value={email} onChange={e=>setEmail(e.target.value)} required/></label>
          <label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required/></label>
          <div className="form-actions">
            <button className="btn">Register</button>
            <Link to="/login" className="btn btn-ghost">Have an account?</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
