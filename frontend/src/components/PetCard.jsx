import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaHeart, FaRegHeart, FaInfoCircle, FaPaw } from "react-icons/fa";
import "../styles/PetCard.css";

export default function PetCard({ pet }) {
  const navigate = useNavigate();
  const [fav, setFav] = useState(false);

  const FAV_KEY = "pet_favs_v1";

  useEffect(() => {
    try {
      const raw = localStorage.getItem(FAV_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      setFav(arr.includes(pet.id));
    } catch (e) {
      setFav(false);
    }
  }, [pet.id]);

  function toggleFav(e) {
    e.preventDefault(); // prevent parent link
    e.stopPropagation();
    try {
      const raw = localStorage.getItem(FAV_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      let next;
      if (arr.includes(pet.id)) {
        next = arr.filter((i) => i !== pet.id);
        setFav(false);
      } else {
        next = [...arr, pet.id];
        setFav(true);
      }
      localStorage.setItem(FAV_KEY, JSON.stringify(next));
    } catch (err) {
      console.error("fav save failed", err);
    }
  }

  function quickAdopt(e) {
    e.preventDefault();
    // navigate to details and open apply UI — details page should handle query/hash if you want
    navigate(`/pets/${pet.id}`);
    // optionally you could append a hash or query to trigger modal: /pets/:id?apply=true
  }

  const ageLabel =
    pet.age == null
      ? "—"
      : pet.age === 0
      ? "Puppy/Kitten"
      : `${pet.age} yr${pet.age > 1 ? "s" : ""}`;

  return (
    <Link
      to={`/pets/${pet.id}`}
      className="pet-card-link"
      title={`View ${pet.name}`}
    >
      <article className="pet-card">
        <div
          className="pet-image"
          style={{
            backgroundImage: `url(${pet.imageUrl || "/placeholder-pet.jpg"})`,
          }}
          aria-hidden
        >
          <button
            className="fav-btn"
            onClick={toggleFav}
            aria-label={fav ? "Remove favorite" : "Add to favorites"}
            title={fav ? "Remove favorite" : "Add favorite"}
          >
            {fav ? <FaHeart /> : <FaRegHeart />}
          </button>

          <div className="image-overlay">
            <button
              className="overlay-btn"
              onClick={(e) => {
                e.preventDefault();
                quickAdopt(e);
              }}
            >
              <FaPaw /> Adopt
            </button>
            <Link
              className="overlay-link"
              to={`/pets/${pet.id}`}
              onClick={(e) => e.stopPropagation()}
            >
              <FaInfoCircle /> Details
            </Link>
          </div>
        </div>

        <div className="pet-body">
          <div className="pet-head">
            <h3 className="pet-name">{pet.name}</h3>
            <div
              className={`status-badge ${
                pet.status === "AVAILABLE" ? "available" : "adopted"
              }`}
            >
              {pet.status}
            </div>
          </div>

          <div className="pet-meta">
            <span className="meta-pill">{pet.type || "Unknown"}</span>
            <span className="meta-pill">{pet.breed || "Mixed"}</span>
            <span className="meta-pill">{ageLabel}</span>
          </div>

          <p className="desc">
            {pet.description
              ? pet.description.length > 120
                ? pet.description.slice(0, 120) + "…"
                : pet.description
              : "No description available."}
          </p>

          <div className="pet-footer">
            <span className="footer-left">
              Added{" "}
              {pet.createdAt
                ? new Date(pet.createdAt).toLocaleDateString()
                : "—"}
            </span>
            <div className="footer-actions">
              <Link className="btn small" to={`/pets/${pet.id}`}>
                View
              </Link>
              <button
                className="btn small ghost"
                onClick={(e) => {
                  e.preventDefault();
                  quickAdopt(e);
                }}
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      </article>
    </Link>
  );
}
