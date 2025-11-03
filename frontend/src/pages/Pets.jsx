import React, { useEffect, useMemo, useState } from "react";
import api from "../api/api";
import PetCard from "../components/PetCard";
import "../styles/Pets.css";

const DEBOUNCE_MS = 250;
const PAGE_STEP = 12;

export default function Pets() {
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // UI state
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("newest");
  const [view, setView] = useState("grid"); // 'grid' | 'list'
  const [visibleCount, setVisibleCount] = useState(PAGE_STEP);

  useEffect(() => {
    setLoading(true);
    setError(null);
    api.get("/pets")
      .then((res) => setPets(res.data || []))
      .catch((err) => {
        console.error(err);
        setError("Failed to load pets");
      })
      .finally(() => setLoading(false));
  }, []);

  // debounce search
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query.trim().toLowerCase()), DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [query]);

  // compute types
  const types = useMemo(() => {
    const s = new Set();
    pets.forEach((p) => p.type && s.add(p.type));
    return Array.from(s).sort();
  }, [pets]);

  // filtering & sorting
  const filtered = useMemo(() => {
    let arr = pets.slice();

    if (statusFilter && statusFilter !== "ALL") {
      arr = arr.filter((p) => ((p.status || "").toUpperCase() === statusFilter));
    }

    if (typeFilter) {
      arr = arr.filter((p) => (p.type || "").toLowerCase() === typeFilter.toLowerCase());
    }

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

    // sort
    arr.sort((a, b) => {
      if (sortBy === "newest") return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      if (sortBy === "oldest") return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
      if (sortBy === "age-asc") return (a.age || 0) - (b.age || 0);
      if (sortBy === "age-desc") return (b.age || 0) - (a.age || 0);
      return 0;
    });

    return arr;
  }, [pets, debouncedQuery, typeFilter, statusFilter, sortBy]);

  // paging
  const visiblePets = filtered.slice(0, visibleCount);
  const canLoadMore = filtered.length > visibleCount;

  useEffect(() => {
    // reset visible count when filters change
    setVisibleCount(PAGE_STEP);
  }, [debouncedQuery, typeFilter, statusFilter, sortBy]);

  // Export CSV (client-side)
  function exportCSV() {
    if (!filtered.length) return;
    const cols = ["id", "name", "type", "breed", "age", "status", "description", "imageUrl", "createdAt"];
    const rows = filtered.map((p) => cols.map((c) => JSON.stringify(p[c] ?? "")).join(","));
    const csv = [cols.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pets_export_${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="pets-page container">
      <header className="pets-header">
        <div>
          <h2>All Pets</h2>
          <p className="muted">Browse, filter and manage adoptable pets.</p>
        </div>

        <div className="tools-row">
          <div className="search-wrap">
            <input
              className="search-input"
              placeholder="Search by name, breed or description..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button className="btn ghost small" onClick={() => setQuery("")}>Clear</button>
          </div>

          <div className="selects">
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="ALL">All status</option>
              <option value="AVAILABLE">Available</option>
              <option value="ADOPTED">Adopted</option>
            </select>

            <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
              <option value="">All types</option>
              {types.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>

            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="age-asc">Age ↑</option>
              <option value="age-desc">Age ↓</option>
            </select>

            <div className="view-toggle">
              <button className={`view-btn ${view === "grid" ? "active" : ""}`} onClick={() => setView("grid")}>Grid</button>
              <button className={`view-btn ${view === "list" ? "active" : ""}`} onClick={() => setView("list")}>List</button>
            </div>
          </div>

          <div className="actions">
            <button className="btn" onClick={exportCSV} title="Export visible list">Export CSV</button>
          </div>
        </div>
      </header>

      <main>
        {loading ? (
          <div className={`skeleton-wrap ${view === "list" ? "list" : "grid"}`}>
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
            <button className="btn" onClick={() => window.location.reload()}>Retry</button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <p>No pets matched your search.</p>
            <button className="btn-outline" onClick={() => { setQuery(""); setTypeFilter(""); setStatusFilter("ALL"); }}>Reset filters</button>
          </div>
        ) : (
          <>
            <div className={`pets-grid ${view === "list" ? "list" : "grid"}`}>
              {visiblePets.map((p) => <PetCard pet={p} key={p.id} />)}
            </div>

            <div className="pager-row">
              {canLoadMore ? (
                <button className="btn" onClick={() => setVisibleCount((c) => c + PAGE_STEP)}>Load more</button>
              ) : (
                <div className="end-note">End of list — try changing filters or sorting.</div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
