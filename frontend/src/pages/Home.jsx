import React, { useEffect, useMemo, useState } from "react";
import api from "../api/api";
import PetCard from "../components/PetCard";
import { Link } from "react-router-dom";
import "../styles/Home.css";

const DEBOUNCE_MS = 250;
const PAGE_STEP = 6; // number of cards to show per "Load more"

export default function Home() {
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // UI state
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("AVAILABLE"); // show available by default
  const [sortBy, setSortBy] = useState("newest");
  const [view, setView] = useState("grid"); // 'grid' or 'list'
  const [visibleCount, setVisibleCount] = useState(PAGE_STEP);

  // Spotlight carousel
  const [spotIndex, setSpotIndex] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);

  useEffect(() => {
    setLoading(true);
    setError(null);
    api
      .get("/pets/available")
      .then((res) => {
        setPets(res.data || []);
      })
      .catch((err) => {
        console.error("Failed to load pets", err);
        setError("Could not load pets. Try refreshing.");
      })
      .finally(() => setLoading(false));
  }, []);

  // debounce query for nicer UX
  useEffect(() => {
    const t = setTimeout(
      () => setDebouncedQuery(query.trim().toLowerCase()),
      DEBOUNCE_MS
    );
    return () => clearTimeout(t);
  }, [query]);

  // dynamic lists
  const types = useMemo(() => {
    const s = new Set();
    pets.forEach((p) => p.type && s.add(p.type));
    return Array.from(s);
  }, [pets]);

  // filter & sort pipeline
  const filtered = useMemo(() => {
    let arr = pets.slice();

    // status filter (we keep backend call to /pets/available but still allow switching)
    if (statusFilter && statusFilter !== "ALL") {
      arr = arr.filter((p) => (p.status || "").toUpperCase() === statusFilter);
    }

    // type filter
    if (typeFilter) {
      arr = arr.filter(
        (p) => (p.type || "").toLowerCase() === typeFilter.toLowerCase()
      );
    }

    // search filter
    if (debouncedQuery) {
      arr = arr.filter((p) => {
        const q = debouncedQuery;
        return (
          (p.name || "").toLowerCase().includes(q) ||
          (p.breed || "").toLowerCase().includes(q) ||
          (p.description || "").toLowerCase().includes(q)
        );
      });
    }

    // sorting
    arr.sort((a, b) => {
      if (sortBy === "newest") {
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      }
      if (sortBy === "oldest") {
        return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
      }
      if (sortBy === "age-asc") {
        return (a.age || 0) - (b.age || 0);
      }
      if (sortBy === "age-desc") {
        return (b.age || 0) - (a.age || 0);
      }
      return 0;
    });

    return arr;
  }, [pets, debouncedQuery, typeFilter, statusFilter, sortBy]);

  // spotlight: show first N of filtered as featured (rotate through them)
  const spotlightItems = filtered.length ? filtered : pets;
  useEffect(() => {
    if (!autoRotate || spotlightItems.length <= 1) return;
    const id = setInterval(() => {
      setSpotIndex((s) => (s + 1) % spotlightItems.length);
    }, 5000); // rotate every 5s
    return () => clearInterval(id);
  }, [autoRotate, spotlightItems.length]);

  useEffect(() => {
    // when filters change, reset visibleCount and spotIndex
    setVisibleCount(PAGE_STEP);
    setSpotIndex(0);
  }, [debouncedQuery, typeFilter, statusFilter, sortBy]);

  function prevSpot() {
    setSpotIndex(
      (s) =>
        (s - 1 + spotlightItems.length) % Math.max(1, spotlightItems.length)
    );
    setAutoRotate(false);
  }
  function nextSpot() {
    setSpotIndex((s) => (s + 1) % Math.max(1, spotlightItems.length));
    setAutoRotate(false);
  }
  function shuffleSpot() {
    setSpotIndex(
      Math.floor(Math.random() * Math.max(1, spotlightItems.length))
    );
    setAutoRotate(false);
  }

  // paging: show visibleCount items; load more increases it
  const visiblePets = filtered.slice(0, visibleCount);
  const canLoadMore = filtered.length > visibleCount;

  return (
    <div className="home-page">
      {/* HERO + CONTROL BAR */}
      <section className="hero-section">
        <div className="hero-container">
          <div className="hero-text">
            <h1>Find Your New Best Friend 🐾</h1>
            <p className="hero-sub">
              Adopt a loving pet and make a lifelong companion. Search, filter,
              and apply — it's quick and caring.
            </p>

            <div className="controls-row">
              <div className="search-box">
                <input
                  placeholder="Search by name, breed or description..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label="Search pets"
                />
                <button
                  className="btn-icon"
                  title="Clear"
                  onClick={() => setQuery("")}
                >
                  ✕
                </button>
              </div>

              <div className="filters">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="AVAILABLE">Available</option>
                  <option value="ALL">All</option>
                  <option value="ADOPTED">Adopted</option>
                </select>

                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                >
                  <option value="">All types</option>
                  {types.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="newest">Newest</option>
                  <option value="oldest">Oldest</option>
                  <option value="age-asc">Age ↑</option>
                  <option value="age-desc">Age ↓</option>
                </select>

                <div className="view-toggle">
                  <button
                    className={`icon-toggle ${view === "grid" ? "active" : ""}`}
                    onClick={() => setView("grid")}
                    title="Grid view"
                  >
                    ▦
                  </button>
                  <button
                    className={`icon-toggle ${view === "list" ? "active" : ""}`}
                    onClick={() => setView("list")}
                    title="List view"
                  >
                    ≡
                  </button>
                </div>
              </div>
            </div>

            <div className="hero-cta">
              <Link to="/pets" className="btn-cta">
                Browse All Pets
              </Link>
              <Link to="/register" className="btn-ghost">
                Create Account
              </Link>
            </div>
          </div>

          {/* Spotlight card */}
          <aside className="spotlight">
            <div className="spot-card">
              {spotlightItems.length === 0 ? (
                <div className="empty-spot">No featured pets</div>
              ) : (
                <>
                  <div
                    className="spot-image"
                    style={{
                      backgroundImage: `url(${
                        spotlightItems[spotIndex]?.imageUrl ||
                        "/placeholder-pet.jpg"
                      })`,
                    }}
                  />
                  <div className="spot-body">
                    <div className="spot-head">
                      <h3>{spotlightItems[spotIndex]?.name || "—"}</h3>
                      <span
                        className={`status ${
                          spotlightItems[spotIndex]?.status === "AVAILABLE"
                            ? "available"
                            : "adopted"
                        }`}
                      >
                        {spotlightItems[spotIndex]?.status}
                      </span>
                    </div>
                    <p className="spot-meta">
                      {spotlightItems[spotIndex]?.type} •{" "}
                      {spotlightItems[spotIndex]?.breed || "Mixed"}
                    </p>
                    <p className="spot-desc">
                      {(spotlightItems[spotIndex]?.description || "").slice(
                        0,
                        140
                      )}
                    </p>

                    <div className="spot-actions">
                      <button
                        className="btn small"
                        onClick={() =>
                          (window.location.href = `/pets/${spotlightItems[spotIndex]?.id}`)
                        }
                      >
                        View
                      </button>
                      <button
                        className="btn ghost"
                        onClick={() =>
                          (window.location.href = `/pets/${spotlightItems[spotIndex]?.id}`)
                        }
                      >
                        Apply
                      </button>
                    </div>

                    <div className="spot-controls">
                      <button
                        className="icon-small"
                        onClick={prevSpot}
                        aria-label="Previous"
                      >
                        ‹
                      </button>
                      <button
                        className="icon-small"
                        onClick={() => setAutoRotate((v) => !v)}
                        title={autoRotate ? "Pause" : "Auto-rotate"}
                      >
                        {autoRotate ? "⏸" : "⏵"}
                      </button>
                      <button
                        className="icon-small"
                        onClick={nextSpot}
                        aria-label="Next"
                      >
                        ›
                      </button>
                      <button
                        className="icon-small"
                        onClick={shuffleSpot}
                        title="Shuffle"
                      >
                        🔀
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="spot-stats">
              <div>
                <strong>{pets.length}</strong>
                <span> Pets total</span>
              </div>
              <div>
                <strong>{filteredCount(pets)}</strong>
                <span> Featured</span>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* FEATURED / GRID */}
      <section className="featured-section">
        <div className="featured-header">
          <h2>Featured Pets</h2>
          <div className="results-count">
            {filtered.length} result{filtered.length !== 1 ? "s" : ""}
          </div>
        </div>

        {loading ? (
          <div className={`skeleton-grid ${view === "list" ? "list" : "grid"}`}>
            {Array.from({ length: PAGE_STEP }).map((_, i) => (
              <div className="skeleton-card" key={i}>
                <div className="skele-img" />
                <div className="skele-body">
                  <div className="skele-line short" />
                  <div className="skele-line" />
                  <div className="skele-line" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="empty-state">
            <p>{error}</p>
            <button className="btn" onClick={() => window.location.reload()}>
              Retry
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <p>No pets match your search or filters.</p>
            <Link to="/pets" className="btn-outline">
              See all pets
            </Link>
          </div>
        ) : (
          <>
            <div className={`pet-grid ${view === "list" ? "list" : "grid"}`}>
              {visiblePets.map((p) => (
                <PetCard key={p.id} pet={p} />
              ))}
            </div>

            <div className="pager">
              {canLoadMore ? (
                <button
                  className="btn"
                  onClick={() => setVisibleCount((c) => c + PAGE_STEP)}
                >
                  Load more
                </button>
              ) : (
                <div className="end-note">
                  You've reached the end — try different filters.
                </div>
              )}
            </div>
          </>
        )}

        <div className="see-all center">
          <Link to="/pets" className="btn-outline">
            Open full pets page
          </Link>
        </div>
      </section>
    </div>
  );
}

/* small helper to compute featured count (available ones) */
function filteredCount(pets) {
  if (!pets || !pets.length) return 0;
  return pets.filter((p) => (p.status || "").toUpperCase() === "AVAILABLE")
    .length;
}
