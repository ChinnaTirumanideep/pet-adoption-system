import React, { useEffect, useState } from "react";
import api from "../api/api";
import { getUser } from "../utils/storage";
import { Link } from "react-router-dom";

export default function Profile() {
  const [user] = useState(() => getUser()); // ✅ ensures stable value
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let isMounted = true;

    setLoading(true);
    api
      .get(`/adoptions/user/${user.id}`)
      .then((res) => {
        if (isMounted) setRequests(res.data);
      })
      .catch(() => {})
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []); // ✅ run ONCE only

  if (!user) return <p>Please login to view your requests.</p>;

  return (
    <div className="page container profile-page">
      <h2>My Adoption Requests</h2>
      <p>
        Logged in as <strong>{user.name}</strong> ({user.email})
      </p>

      {loading ? (
        <p>Loading...</p>
      ) : requests.length === 0 ? (
        <p>You have no adoption requests yet.</p>
      ) : (
        <div className="list">
          {requests.map((r) => (
            <div key={r.id} className="card">
              <div className="card-left">
                <h4>{r.pet?.name || "Unknown pet"}</h4>
                <p className="meta">
                  {r.pet?.type} • {r.pet?.breed}
                </p>
                <p>{r.message}</p>
              </div>
              <div className="card-right">
                <span className={`status ${r.status.toLowerCase()}`}>
                  {r.status}
                </span>
                <small>{new Date(r.createdAt).toLocaleString()}</small>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="center">
        <Link to="/pets" className="btn">
          Browse More Pets
        </Link>
      </div>
    </div>
  );
}
