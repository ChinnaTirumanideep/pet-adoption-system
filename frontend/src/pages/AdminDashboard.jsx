import React, { useEffect, useRef, useState } from "react";
import api from "../api/api";
import PetForm from "../components/PetForm";
import Modal from "../components/Modal";
import { getUser } from "../utils/storage";
import "../styles/AdminDashboard.css";

export default function AdminDashboard() {
  const user = getUser();
  const [pets, setPets] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [petModalOpen, setPetModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectTargetId, setRejectTargetId] = useState(null);
  const [rejectReason, setRejectReason] = useState("");

  // Refs for defensive fetch control & diagnostics
  const fetchingRef = useRef(false);
  const lastFetchRef = useRef(0);
  const abortControllerRef = useRef(null);

  useEffect(() => {
    // Install debug hook (optional) to log all axios requests in console
    if (!window.__admin_api_logged) {
      const oldGet = api.get;
      api.get = async (...args) => {
        console.debug(
          "[api.get] called",
          args,
          new Error().stack.split("\n")[2]
        );
        return oldGet.apply(api, args);
      };
      window.__admin_api_logged = true;
    }

    // initial fetch once
    fetchAll();

    // cleanup on unmount: cancel inflight requests
    return () => {
      if (abortControllerRef.current) {
        try {
          abortControllerRef.current.abort();
        } catch (e) {}
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // run once

  /**
   * Defensive fetchAll:
   * - if a fetch is already running, skip
   * - if last fetch was within 2s, skip
   * - uses AbortController to cancel requests on unmount
   */
  async function fetchAll() {
    const now = Date.now();
    const MIN_INTERVAL = 2000; // ms

    if (fetchingRef.current) {
      console.warn("fetchAll: already fetching — skipping");
      return;
    }
    if (now - lastFetchRef.current < MIN_INTERVAL) {
      console.warn("fetchAll: called too soon after last fetch — skipping");
      return;
    }

    fetchingRef.current = true;
    lastFetchRef.current = now;
    setLoading(true);

    // cancel previous controller if present
    if (abortControllerRef.current) {
      try {
        abortControllerRef.current.abort();
      } catch (e) {}
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    // diagnostic stack
    const stackLine = new Error().stack.split("\n")[2] || "no-stack";
    console.info(`fetchAll invoked — stack: ${stackLine}`);

    try {
      // use axios with signal support
      const [pRes, rRes] = await Promise.all([
        api.get("/pets", { signal: controller.signal }),
        api.get("/adoptions/all", { signal: controller.signal }),
      ]);
      setPets(pRes.data || []);
      setRequests(rRes.data || []);
    } catch (err) {
      if (err?.name === "CanceledError" || err?.message === "canceled") {
        console.info("fetchAll aborted");
      } else {
        console.error("fetchAll error:", err);
      }
    } finally {
      fetchingRef.current = false;
      setLoading(false);
    }
  }

  function openCreate() {
    setEditing(null);
    setPetModalOpen(true);
  }

  function openEdit(pet) {
    setEditing(pet);
    setPetModalOpen(true);
  }

  async function handlePetSubmit(formData) {
    try {
      setActionLoading(true);

      let imageUrl = formData.imageUrl || null;

      if (formData.imageFile) {
        const uploadData = new FormData();
        uploadData.append("file", formData.imageFile);
        const uploadRes = await api.post("/pets/upload", uploadData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        imageUrl = uploadRes.data;
      }

      const body = {
        name: formData.name,
        type: formData.type,
        breed: formData.breed,
        age: formData.age,
        description: formData.description,
        status: formData.status || "AVAILABLE",
        imageUrl,
      };

      if (editing) await api.put(`/pets/${editing.id}`, body);
      else await api.post(`/pets`, body);

      setPetModalOpen(false);
      // short delay then refresh once
      setTimeout(fetchAll, 250);
    } catch (err) {
      alert(err?.response?.data?.error || "Save failed");
    } finally {
      setActionLoading(false);
    }
  }

  function deletePet(id) {
    if (!confirm("Delete this pet?")) return;
    setActionLoading(true);
    api
      .delete(`/pets/${id}`)
      .then(() => setTimeout(fetchAll, 250))
      .catch((e) => console.error(e))
      .finally(() => setActionLoading(false));
  }

  async function approveRequest(id) {
    setActionLoading(true);
    try {
      await api.post(`/adoptions/${id}/approve`);
      setTimeout(fetchAll, 250);
    } catch (e) {
      console.error(e);
    } finally {
      setActionLoading(false);
    }
  }

  async function confirmReject() {
    try {
      await api.post(`/adoptions/${rejectTargetId}/reject`, {
        reason: rejectReason,
      });
      setRejectModalOpen(false);
      setRejectTargetId(null);
      fetchAll();
    } catch (err) {
      alert(err?.response?.data?.error || "Failed to reject");
    }
  }

  function rejectRequest(id) {
    setRejectTargetId(id);
    setRejectReason("");
    setRejectModalOpen(true);
  }

  if (!user || user.role !== "ADMIN") return <p>You must be an admin.</p>;

  return (
    <div className="admin-container">
      {actionLoading && (
        <div className="global-loader">
          <div className="spinner" />
        </div>
      )}

      <header className="admin-header">
        <h2>Admin Dashboard</h2>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <button className="btn-primary" onClick={openCreate}>
            + Add Pet
          </button>
          <button
            className="btn-ghost"
            onClick={() => {
              console.debug("Manual refresh clicked");
              fetchAll();
            }}
          >
            Refresh
          </button>
        </div>
      </header>

      {loading ? (
        <div className="center-loader">
          <div className="spinner" />
        </div>
      ) : (
        <div className="admin-content">
          <section className="admin-section">
            <h3>Pets</h3>
            <div className="pet-list">
              {pets.map((p) => (
                <div className="pet-row" key={p.id}>
                  <img
                    src={p.imageUrl || "/placeholder-pet.jpg"}
                    alt={p.name}
                    className="pet-thumb"
                  />
                  <div className="pet-info">
                    <strong>{p.name}</strong>
                    <small>
                      {p.type} • {p.breed}
                    </small>
                  </div>
                  <div className="pet-actions">
                    <button onClick={() => openEdit(p)} className="btn-small">
                      Edit
                    </button>
                    <button
                      onClick={() => deletePet(p.id)}
                      className="btn-small danger"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="admin-section">
            <div className="section-header">
              <h3>Adoption Requests</h3>
              <small>{requests.length} total</small>
            </div>

            {requests.length === 0 ? (
              <p className="empty-state">No adoption requests yet 🙁</p>
            ) : (
              <div className="request-grid">
                {requests.map((r) => (
                  <div className="request-card" key={r.id}>
                    <div className="request-pet">
                      <img
                        src={r.petImageUrl || "/placeholder-pet.jpg"}
                        alt="pet"
                        className="pet-photo"
                      />
                      <div>
                        <h4>{r.petName}</h4>
                        <small>Requested by {r.userName}</small>
                      </div>
                    </div>

                    <p className="message">
                      {r.message || "No message provided."}
                    </p>

                    <div className="request-footer">
                      <span
                        className={`status-badge status-${String(
                          r.status
                        ).toLowerCase()}`}
                      >
                        {r.status}
                      </span>

                      {String(r.status).toUpperCase() === "PENDING" && (
                        <div className="actions">
                          <button
                            className="approve-btn"
                            onClick={() => approveRequest(r.id)}
                          >
                            ✓ Approve
                          </button>
                          <button
                            className="reject-btn"
                            onClick={() => rejectRequest(r.id)}
                          >
                            ✕ Reject
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      <Modal
        visible={petModalOpen}
        onClose={() => setPetModalOpen(false)}
        title={editing ? "Edit Pet" : "Create Pet"}
      >
        <PetForm
          initial={editing || {}}
          onSubmit={handlePetSubmit}
          submitLabel={editing ? "Update" : "Create"}
        />
      </Modal>
      {rejectModalOpen && (
        <div className="modal-overlay">
          <div className="modal-box">
            <h3>Reject Request</h3>
            <p>Please enter a reason (optional):</p>

            <textarea
              className="input"
              rows="3"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Reason for rejection..."
            />

            <div className="modal-actions">
              <button
                className="btn-secondary"
                onClick={() => setRejectModalOpen(false)}
              >
                Cancel
              </button>
              <button className="btn-danger" onClick={confirmReject}>
                Reject Request
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
