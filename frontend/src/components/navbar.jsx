import React, { useState, useEffect, useRef } from "react";
import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import { FiShoppingBag, FiUser, FiChevronDown, FiMenu, FiX } from "react-icons/fi";
import Login from "./Login";
import Register from "./sign";
// navbar.css is kept because the admin and user sidebars reuse some of its classes.
import "./navbar.css";
import "./gg-nav.css";
import axios from "axios";

const CATEGORY_LINKS = [
  { label: "Perfume", value: "Perfume" },
  { label: "Soap", value: "Soap" },
  { label: "Body Mist", value: "Body Mist" },
  { label: "Scrub", value: "Scrub" },
];

export default function Navbar({ setCartOpen }) {
  const [user, setUser] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [signupOpen, setSignupOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const categoryRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const isHome = location.pathname === "/";

  // Keep user in sync with localStorage (Login dispatches "userUpdated")
  useEffect(() => {
    const updateUserFromStorage = () => {
      const storedUser = localStorage.getItem("user");
      setUser(storedUser ? JSON.parse(storedUser) : null);
    };
    updateUserFromStorage();
    window.addEventListener("userUpdated", updateUserFromStorage);
    return () => window.removeEventListener("userUpdated", updateUserFromStorage);
  }, []);

  // Cart count (cart/checkout dispatch "cartUpdated")
  useEffect(() => {
    const fetchCartCount = async () => {
      const stored = JSON.parse(localStorage.getItem("user") || "null");
      const user_id = stored?.userID;
      if (!user_id) return setCartCount(0);
      try {
        const { data } = await axios.get(`http://localhost:8800/api/cart/retrive-cart/${user_id}`);
        const total = Array.isArray(data) ? data.reduce((acc, item) => acc + (item.quantity || 0), 0) : 0;
        setCartCount(total);
      } catch (err) {
        console.error("Failed to fetch cart:", err);
        setCartCount(0);
      }
    };
    fetchCartCount();
    window.addEventListener("cartUpdated", fetchCartCount);
    return () => window.removeEventListener("cartUpdated", fetchCartCount);
  }, [user]);

  // Transparent over the home hero until the page scrolls
  useEffect(() => {
    if (!isHome) {
      setScrolled(false);
      return;
    }
    const handleScroll = () => setScrolled(window.scrollY > 50);
    handleScroll();
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isHome]);

  // Close menus on route change
  useEffect(() => {
    setMenuOpen(false);
    setCategoryOpen(false);
  }, [location.pathname, location.search]);

  // Click outside closes the category dropdown
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (categoryRef.current && !categoryRef.current.contains(e.target)) setCategoryOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const transparent = isHome && !scrolled && !menuOpen;
  const shopLink = (value) => `/shop?category=${encodeURIComponent(value)}`;

  return (
    <>
      <nav className={`gg-nav ${transparent ? "gg-nav--transparent" : ""}`} aria-label="Main">
        <div className="gg-nav-inner">
          {/* LEFT */}
          <div className="gg-nav-left">
            <button
              type="button"
              className="gg-nav-burger"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <FiX /> : <FiMenu />}
            </button>

            <NavLink end to="/" className="gg-nav-link">Home</NavLink>
            <NavLink to="/shop" className="gg-nav-link">Shop</NavLink>

            <div className="gg-nav-dropdown" ref={categoryRef}>
              <button
                type="button"
                className={`gg-nav-link gg-nav-link--btn ${categoryOpen ? "is-open" : ""}`}
                onClick={() => setCategoryOpen((o) => !o)}
                aria-expanded={categoryOpen}
              >
                Collections <FiChevronDown className="gg-nav-chev" />
              </button>
              {categoryOpen && (
                <div className="gg-nav-menu">
                  {CATEGORY_LINKS.map((c) => (
                    <Link key={c.value} to={shopLink(c.value)} className="gg-nav-menu-item">
                      {c.label}
                    </Link>
                  ))}
                  <Link to="/shop" className="gg-nav-menu-item gg-nav-menu-item--all">
                    Shop all
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* CENTER WORDMARK */}
          <Link to="/" className="gg-nav-logo" aria-label="Gild + Grove home">
            Gild <em>+</em> Grove
          </Link>

          {/* RIGHT */}
          <div className="gg-nav-right">
            {user ? (
              <button type="button" className="gg-nav-account" onClick={() => navigate("/userprof")}>
                <FiUser />
                <span className="gg-nav-account-name">{user.first_name}</span>
              </button>
            ) : (
              <>
                <button type="button" className="gg-nav-link gg-nav-link--btn gg-nav-signin" onClick={() => setLoginOpen(true)}>
                  Sign in
                </button>
                <button type="button" className="gg-nav-join" onClick={() => setSignupOpen(true)}>Join</button>
              </>
            )}

            <button type="button" className="gg-nav-cart" onClick={() => setCartOpen(true)} aria-label={`Cart, ${cartCount} items`}>
              <FiShoppingBag />
              {cartCount > 0 && <span className="gg-nav-cart-count">{cartCount}</span>}
            </button>
          </div>
        </div>

        {/* MOBILE MENU */}
        {menuOpen && (
          <div className="gg-nav-mobile">
            <NavLink end to="/" className="gg-nav-mobile-link">Home</NavLink>
            <NavLink to="/shop" className="gg-nav-mobile-link">Shop all</NavLink>
            <p className="gg-nav-mobile-label">Collections</p>
            {CATEGORY_LINKS.map((c) => (
              <Link key={c.value} to={shopLink(c.value)} className="gg-nav-mobile-link gg-nav-mobile-link--sub">
                {c.label}
              </Link>
            ))}
            {!user && (
              <div className="gg-nav-mobile-actions">
                <button type="button" className="gg-nav-mobile-btn" onClick={() => { setMenuOpen(false); setLoginOpen(true); }}>
                  Sign in
                </button>
                <button type="button" className="gg-nav-mobile-btn gg-nav-mobile-btn--solid" onClick={() => { setMenuOpen(false); setSignupOpen(true); }}>
                  Create account
                </button>
              </div>
            )}
          </div>
        )}
      </nav>

      {/* Sign-in and sign-up overlays (each can switch to the other) */}
      <Login
        isOpen={loginOpen}
        onClose={() => setLoginOpen(false)}
        onSwitchToSignup={() => { setLoginOpen(false); setSignupOpen(true); }}
      />
      {signupOpen && (
        <Register
          onClose={() => setSignupOpen(false)}
          onSwitchToLogin={() => { setSignupOpen(false); setLoginOpen(true); }}
        />
      )}
    </>
  );
}
