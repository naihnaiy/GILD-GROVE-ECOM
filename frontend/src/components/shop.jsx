import React, { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { FiSearch, FiSliders, FiX } from "react-icons/fi";
import axios from "axios";
// ShopPage.css is kept because some admin pages reuse its class names.
import "./ShopPage.css";
import "./shop.css";
import imgAll from "./images/floral.jpg";
import imgPerfume from "./images/layering.jpg";
import imgSoap from "./images/soap.jpg";
import imgMist from "./images/spray.jpg";
import imgScrub from "./images/scrubs.jpg";

const ITEMS_PER_PAGE = 12;

// Banner photo + line for each top-level category (matched by keyword)
const BANNERS = [
  { match: /perfume|parfum|fragrance/i, image: imgPerfume, line: "Signature scents, composed to linger." },
  { match: /soap/i, image: imgSoap, line: "Cold-processed bars, cut and cured by hand." },
  { match: /mist|spray/i, image: imgMist, line: "A lighter veil of scent for every hour." },
  { match: /scrub|exfoli/i, image: imgScrub, line: "Sugar, salt and botanicals for softer skin." },
];
const DEFAULT_BANNER = { image: imgAll, line: "Perfumes, soaps, mists and scrubs — made in small batches." };
const PRICE_DEFAULT = { min: "", max: "" };
const PRICE_PRESETS = [
  { label: "Under ₱500", min: "", max: "500" },
  { label: "₱500 – ₱2,000", min: "500", max: "2000" },
  { label: "Over ₱2,000", min: "2000", max: "" },
];

const peso = (n) => `₱${Number(n).toLocaleString("en-PH")}`;
const priceLabel = ({ min, max }) => {
  if (min !== "" && max !== "") return `${peso(min)} – ${peso(max)}`;
  if (max !== "") return `Under ${peso(max)}`;
  return `Over ${peso(min)}`;
};

const SORT_OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "price-low", label: "Price: low to high" },
  { value: "price-high", label: "Price: high to low" },
  { value: "rating", label: "Highest rated" },
  { value: "name", label: "Name: A–Z" },
];

const formatPrice = (price) =>
  `₱${Number(price || 0).toLocaleString("en-PH", { minimumFractionDigits: 2 })}`;

export default function ShopPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedParent, setSelectedParent] = useState(null); // category object or null = all
  const [selectedSub, setSelectedSub] = useState(null); // subcategory name or null
  const [priceRange, setPriceRange] = useState(PRICE_DEFAULT);
  const [minRating, setMinRating] = useState(0);
  const [sortBy, setSortBy] = useState("featured");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const load = async () => {
      try {
        const [prodRes, catRes] = await Promise.all([
          axios.get("http://localhost:8800/api/prodpage/retrieve-producthomepage"),
          axios.get("http://localhost:8800/api/category/retrieve"),
        ]);
        setProducts(prodRes.data || []);
        setCategories(catRes.data || []);
      } catch (err) {
        console.error("Error loading shop:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  // /shop?category=Perfume (used by the navbar's Collections menu) preselects a category
  const location = useLocation();
  useEffect(() => {
    if (!categories.length) return;
    const wanted = new URLSearchParams(location.search).get("category");
    if (!wanted) {
      setSelectedParent(null);
      setSelectedSub(null);
      return;
    }
    const w = wanted.toLowerCase();
    const parent = categories.find((c) => c.name.toLowerCase() === w);
    if (parent) {
      setSelectedParent(parent);
      setSelectedSub(null);
      return;
    }
    const owner = categories.find((c) => (c.subcategories || []).some((s) => s.name.toLowerCase() === w));
    if (owner) {
      setSelectedParent(owner);
      setSelectedSub(owner.subcategories.find((s) => s.name.toLowerCase() === w).name);
    }
  }, [categories, location.search]);

  // Escape closes the filter panel
  useEffect(() => {
    if (!filtersOpen) return;
    const onKey = (e) => e.key === "Escape" && setFiltersOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [filtersOpen]);

  // Any filter change returns to page 1
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedParent, selectedSub, priceRange, minRating, sortBy]);

  // Names a product's category may have to match the current selection.
  // Choosing a parent (e.g. "Perfume") includes all its subcategories.
  const allowedCategories = useMemo(() => {
    if (selectedSub) return new Set([selectedSub]);
    if (!selectedParent) return null;
    return new Set([selectedParent.name, ...(selectedParent.subcategories || []).map((s) => s.name)]);
  }, [selectedParent, selectedSub]);

  const filteredProducts = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    const min = priceRange.min === "" ? -Infinity : Number(priceRange.min);
    const max = priceRange.max === "" ? Infinity : Number(priceRange.max);

    const list = products.filter((p) => {
      const price = Number(p.price) || 0;
      const matchSearch =
        !term ||
        p.name?.toLowerCase().includes(term) ||
        p.description?.toLowerCase().includes(term);
      const matchCategory =
        !allowedCategories ||
        allowedCategories.has(p.category) ||
        (p.subcategory && allowedCategories.has(p.subcategory));
      const matchPrice = price >= min && price <= max;
      const matchRating = (Number(p.avg_rating) || 0) >= minRating;
      return matchSearch && matchCategory && matchPrice && matchRating;
    });

    const sorted = [...list];
    switch (sortBy) {
      case "price-low":
        sorted.sort((a, b) => Number(a.price) - Number(b.price));
        break;
      case "price-high":
        sorted.sort((a, b) => Number(b.price) - Number(a.price));
        break;
      case "rating":
        sorted.sort((a, b) => (Number(b.avg_rating) || 0) - (Number(a.avg_rating) || 0));
        break;
      case "name":
        sorted.sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        break; // featured = order from the server (newest first)
    }
    return sorted;
  }, [products, searchTerm, allowedCategories, priceRange, minRating, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const goToPage = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const selectParent = (cat) => {
    setSelectedParent(cat);
    setSelectedSub(null);
  };

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedParent(null);
    setSelectedSub(null);
    setPriceRange(PRICE_DEFAULT);
    setMinRating(0);
    setSortBy("featured");
  };

  const heading = searchTerm.trim()
    ? `“${searchTerm.trim()}”`
    : selectedSub || selectedParent?.name || "Shop all";

  // Chips describing the active filters (each removable)
  const activeChips = [
    searchTerm.trim() && { key: "search", label: `Search: ${searchTerm.trim()}`, clear: () => setSearchTerm("") },
    selectedParent && { key: "cat", label: selectedSub || selectedParent.name, clear: () => selectParent(null) },
    (priceRange.min !== "" || priceRange.max !== "") && {
      key: "price",
      label: priceLabel(priceRange),
      clear: () => setPriceRange(PRICE_DEFAULT),
    },
    minRating > 0 && { key: "rating", label: `${minRating}★ & up`, clear: () => setMinRating(0) },
  ].filter(Boolean);

  const filterCount = activeChips.filter((c) => c.key === "price" || c.key === "rating").length;
  const priceInvalid =
    priceRange.min !== "" && priceRange.max !== "" && Number(priceRange.min) > Number(priceRange.max);

  const banner =
    (selectedParent && BANNERS.find((b) => b.match.test(selectedParent.name))) || DEFAULT_BANNER;

  // Number of products in each top-level category (including its subcategories)
  const countFor = (cat) => {
    const names = new Set([cat.name, ...(cat.subcategories || []).map((s) => s.name)]);
    return products.filter((p) => names.has(p.category) || (p.subcategory && names.has(p.subcategory))).length;
  };

  // Show an editorial tile inside the grid when browsing without filters
  const showPromo = currentPage === 1 && activeChips.length === 0 && paginatedProducts.length >= 4;

  return (
    <div className="sp">
      {/* ===== HEADER ===== */}
      <header className="sp-header">
        <div className="sp-banner">
          <div
            key={banner.image}
            className="sp-banner-photo"
            style={{ backgroundImage: `url(${banner.image})` }}
            aria-hidden="true"
          />
          <div className="sp-container">
            <div className="sp-banner-text" key={heading}>
              <p className="sp-eyebrow">The Gild + Grove shop</p>
              <h1 className="sp-title">{heading}</h1>
              <p className="sp-banner-line">{banner.line}</p>
              {!loading && !error && (
                <p className="sp-count">
                  {filteredProducts.length} {filteredProducts.length === 1 ? "piece" : "pieces"}
                </p>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* ===== TOOLBAR: categories + search + filter/sort ===== */}
      <div className="sp-toolbar">
        <div className="sp-container">
          <div className="sp-toolbar-row">
            <nav className="sp-tabs" aria-label="Categories">
              <button
                type="button"
                className={`sp-tab ${!selectedParent ? "is-active" : ""}`}
                onClick={() => selectParent(null)}
              >
                All <span className="sp-tab-count">{products.length}</span>
              </button>
              {categories.map((cat) => (
                <button
                  type="button"
                  key={cat.category_id}
                  className={`sp-tab ${selectedParent?.category_id === cat.category_id ? "is-active" : ""}`}
                  onClick={() => selectParent(cat)}
                >
                  {cat.name} <span className="sp-tab-count">{countFor(cat)}</span>
                </button>
              ))}
            </nav>

            <div className="sp-tools">
          <label className="sp-search">
            <FiSearch aria-hidden="true" />
            <span className="sp-sr-only">Search products</span>
            <input
              type="search"
              placeholder="Search the collection"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button type="button" className="sp-search-clear" onClick={() => setSearchTerm("")} aria-label="Clear search">
                <FiX />
              </button>
            )}
          </label>
              <button
                type="button"
                className={`sp-tool ${filtersOpen ? "is-open" : ""}`}
                onClick={() => setFiltersOpen((o) => !o)}
                aria-expanded={filtersOpen}
                aria-controls="sp-filters"
              >
                <span className="sp-tool-icon">
                  <FiSliders />
                  {filterCount > 0 && <span className="sp-tool-dot" aria-label={`${filterCount} active`} />}
                </span>
                Filter
              </button>
              <label className="sp-sort">
                <span className="sp-sr-only">Sort by</span>
                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                  {SORT_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          {/* Subcategories of the selected parent */}
          {selectedParent?.subcategories?.length > 0 && (
            <div className="sp-subtabs">
              <button
                type="button"
                className={`sp-subtab ${!selectedSub ? "is-active" : ""}`}
                onClick={() => setSelectedSub(null)}
              >
                All {selectedParent.name}
              </button>
              {selectedParent.subcategories.map((sub) => (
                <button
                  type="button"
                  key={sub.category_id}
                  className={`sp-subtab ${selectedSub === sub.name ? "is-active" : ""}`}
                  onClick={() => setSelectedSub(sub.name)}
                >
                  {sub.name}
                </button>
              ))}
            </div>
          )}

        </div>
      </div>

      {/* ===== FILTER PANEL (not sticky, so it never covers products) ===== */}
      {(filtersOpen || activeChips.length > 0) && (
      <div className="sp-filterbar">
        <div className="sp-container">
          <div id="sp-filters" className="sp-filters" hidden={!filtersOpen}>
            <fieldset className="sp-fieldset">
              <legend>Price</legend>
              <div className="sp-chips">
                {PRICE_PRESETS.map((preset) => {
                  const active = priceRange.min === preset.min && priceRange.max === preset.max;
                  return (
                    <button
                      type="button"
                      key={preset.label}
                      className={`sp-chip ${active ? "is-active" : ""}`}
                      aria-pressed={active}
                      onClick={() => setPriceRange(active ? PRICE_DEFAULT : { min: preset.min, max: preset.max })}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
              <div className="sp-price">
                <label className="sp-price-field">
                  <span>₱</span>
                  <input
                    type="number"
                    min="0"
                    inputMode="numeric"
                    placeholder="Min"
                    aria-label="Minimum price"
                    value={priceRange.min}
                    onChange={(e) => setPriceRange((r) => ({ ...r, min: e.target.value }))}
                  />
                </label>
                <span className="sp-price-sep" aria-hidden="true">to</span>
                <label className="sp-price-field">
                  <span>₱</span>
                  <input
                    type="number"
                    min="0"
                    inputMode="numeric"
                    placeholder="Max"
                    aria-label="Maximum price"
                    value={priceRange.max}
                    onChange={(e) => setPriceRange((r) => ({ ...r, max: e.target.value }))}
                  />
                </label>
              </div>
              {priceInvalid && <p className="sp-price-error">Min price is higher than max price.</p>}
            </fieldset>

            <fieldset className="sp-fieldset">
              <legend>Rating</legend>
              <div className="sp-chips">
                {[0, 4, 3, 2].map((r) => (
                  <button
                    type="button"
                    key={r}
                    className={`sp-chip ${minRating === r ? "is-active" : ""}`}
                    onClick={() => setMinRating(r)}
                    aria-pressed={minRating === r}
                  >
                    {r === 0 ? "Any" : `${r}★ & up`}
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="sp-filters-actions">
              <button type="button" className="sp-clear-all" onClick={() => { setPriceRange(PRICE_DEFAULT); setMinRating(0); }}>
                Reset
              </button>
              <button type="button" className="sp-done" onClick={() => setFiltersOpen(false)}>
                Show {filteredProducts.length} {filteredProducts.length === 1 ? "piece" : "pieces"}
              </button>
            </div>
          </div>

          {activeChips.length > 0 && (
            <div className="sp-active">
              {activeChips.map((chip) => (
                <button type="button" key={chip.key} className="sp-active-chip" onClick={chip.clear}>
                  {chip.label} <FiX aria-label="Remove filter" />
                </button>
              ))}
              <button type="button" className="sp-clear-all" onClick={clearFilters}>
                Clear all
              </button>
            </div>
          )}
        </div>
      </div>
      )}

      {/* ===== GRID ===== */}
      <main className="sp-container sp-main">
        {loading ? (
          <div className="sp-grid">
            {Array.from({ length: 8 }).map((_, i) => (
              <div className="sp-card sp-card--skeleton" key={i} aria-hidden="true">
                <div className="sp-card-img" />
                <div className="sp-skel" />
                <div className="sp-skel sp-skel--short" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="sp-empty">
            <p className="sp-empty-title">The collection could not be loaded.</p>
            <p className="sp-empty-text">Please check your connection and refresh the page.</p>
          </div>
        ) : paginatedProducts.length === 0 ? (
          <div className="sp-empty">
            <p className="sp-empty-title">Nothing matches — yet.</p>
            <p className="sp-empty-text">Try a different search or loosen your filters.</p>
            <button type="button" className="sp-btn" onClick={clearFilters}>
              Clear all filters
            </button>
          </div>
        ) : (
          <div className="sp-grid">
            {paginatedProducts.map((product, index) => {
              const rating = Number(product.avg_rating) || 0;
              return (
                <React.Fragment key={product.id}>
                {showPromo && index === 2 && (
                  <aside className="sp-promo" aria-label="Gift wrapping">
                    <p className="sp-promo-eyebrow">On every order</p>
                    <p className="sp-promo-title">
                      Wrapped as a <em>gift</em>, always.
                    </p>
                    <p className="sp-promo-text">
                      Complimentary gift wrapping, and free shipping on orders over ₱1,500.
                    </p>
                    <span className="sp-promo-mark">G+G</span>
                  </aside>
                )}
                <Link to={`/product/${product.id}`} className="sp-card">
                  <div className="sp-card-img">
                    {product.status === "New" && <span className="sp-badge">New</span>}
                    {product.main_image && (
                      <img
                        src={product.main_image}
                        alt={product.name}
                        loading="lazy"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.style.visibility = "hidden";
                        }}
                      />
                    )}
                    <span className="sp-card-cta">View product</span>
                  </div>
                  <p className="sp-card-cat">{product.category}</p>
                  <p className="sp-card-name">{product.name}</p>
                  <div className="sp-card-meta">
                    <span>{formatPrice(product.price)}</span>
                    {rating > 0 && (
                      <span className="sp-card-rating" aria-label={`Rated ${rating.toFixed(1)} out of 5`}>
                        ★ {rating.toFixed(1)}
                      </span>
                    )}
                  </div>
                  {product.variant && <p className="sp-card-variant">{product.variant}</p>}
                </Link>
                </React.Fragment>
              );
            })}
          </div>
        )}

        {!loading && !error && totalPages > 1 && (
          <nav className="sp-pagination" aria-label="Pagination">
            <button type="button" onClick={() => goToPage(currentPage - 1)} disabled={currentPage === 1}>
              Previous
            </button>
            <ol>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <li key={page}>
                  <button
                    type="button"
                    className={page === currentPage ? "is-active" : ""}
                    aria-current={page === currentPage ? "page" : undefined}
                    onClick={() => goToPage(page)}
                  >
                    {String(page).padStart(2, "0")}
                  </button>
                </li>
              ))}
            </ol>
            <button type="button" onClick={() => goToPage(currentPage + 1)} disabled={currentPage === totalPages}>
              Next
            </button>
          </nav>
        )}
      </main>
    </div>
  );
}
