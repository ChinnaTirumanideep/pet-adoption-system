import React, { useEffect, useState } from "react";
import api from "../api/api";
import PetCard from "../components/PetCard";
import "../styles/Favourites.css";

const FAV_KEY = "pet_favs_v1";

export default function Favourites() {
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const raw = localStorage.getItem(FAV_KEY);
    const ids = raw ? JSON.parse(raw) : [];

    if (ids.length === 0) {
      setPets([]);
      setLoading(false);
      return;
    }

    api
      .get("/pets") // fetch all pets or create /pets/byIds endpoint later if needed
      .then((res) => {
        const all = res.data;
        const filtered = all.filter((p) => ids.includes(p.id));
        setPets(filtered);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="favourites-page container">
      <h1 className="fav-title">Your Favourite Pets ❤️</h1>

      {loading ? (
        <p className="fav-loading">Loading favourites...</p>
      ) : pets.length === 0 ? (
        <p className="fav-empty">
          No favourite pets yet. Go explore and add some! 🐾
        </p>
      ) : (
        <div className="fav-grid">
          {pets.map((p) => (
            <PetCard key={p.id} pet={p} />
          ))}
        </div>
      )}
    </div>
  );
}
