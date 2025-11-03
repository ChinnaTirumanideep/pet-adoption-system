import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/api";
import Modal from "../components/Modal";
import { getUser } from "../utils/storage";

export default function PetDetails() {
  const { id } = useParams();
  const [pet, setPet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applyOpen, setApplyOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [submitMsg, setSubmitMsg] = useState(null);

  useEffect(() => {
    setLoading(true);
    api.get(`/pets/${id}`)
      .then(r => setPet(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  function openApply() {
    const user = getUser();
    if (!user) {
      window.location.href = "/login";
      return;
    }
    setApplyOpen(true);
  }

  function submitRequest(e) {
    e.preventDefault();
    const user = getUser();
    if (!user) { window.location.href = "/login"; return; }
    const body = { userId: user.id, petId: pet.id, message };
    api.post("/adoptions/request", body)
      .then(res => {
        setSubmitMsg({ type: "success", text: "Request submitted. Admin will review it."});
        setApplyOpen(false);
      })
      .catch(err => {
        const errMsg = err?.response?.data?.error || "Error submitting request";
        setSubmitMsg({ type: "error", text: errMsg });
      });
  }

  if (loading) return <p>Loading...</p>;
  if (!pet) return <p>Pet not found.</p>;

  return (
    <div className="page container pet-details">
      <div className="detail-grid">
        <div className="detail-image" style={{backgroundImage:`url(${pet.imageUrl || '/placeholder-pet.jpg'})`}} />
        <div className="detail-body">
          <h2>{pet.name}</h2>
          <p className="meta">{pet.type} • {pet.breed || 'Unknown'} • Age: {pet.age ?? "Unknown"}</p>
          <p className="desc">{pet.description || "No description."}</p>
          <div className="detail-actions">
            <button className="btn btn-cta" onClick={openApply} disabled={pet.status !== 'AVAILABLE'}>
              {pet.status === 'AVAILABLE' ? 'Apply to Adopt' : 'Not available'}
            </button>
          </div>
          {submitMsg && <div className={`flash ${submitMsg.type}`}>{submitMsg.text}</div>}
        </div>
      </div>

      <Modal visible={applyOpen} onClose={() => setApplyOpen(false)} title={`Apply to adopt ${pet.name}`}>
        <form onSubmit={submitRequest}>
          <label>
            Message (introduce yourself)
            <textarea required value={message} onChange={e => setMessage(e.target.value)} />
          </label>
          <div className="form-actions">
            <button className="btn" type="submit">Submit Request</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
