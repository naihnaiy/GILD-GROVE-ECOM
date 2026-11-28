import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { Link, useLocation } from "react-router-dom";
import { FaInstagram, FaTiktok, FaFacebookF, FaTwitter } from "react-icons/fa";
import { HiArrowLongRight } from "react-icons/hi2";
// HomePage.css is kept because other pages (e.g. Blog) reuse its class names.
import "./HomePage.css";
import "./landing.css";
import Login from "./Login";
import HeroImg from "./images/floral.jpg";
import ScrubImg from "./images/scrubs.jpg";
import BodyCare from "./images/bodycare.jpg";
import fragrance from "./images/spray.jpg";
import perfume from "./images/layering.jpg";
import soap from "./images/soap.jpg";

const CATEGORIES = [
  { no: "01", name: "Perfumes", note: "Signature eaux de parfum" },
  { no: "02", name: "Artisan Soaps", note: "Cold-processed, by hand" },
  { no: "03", name: "Body Mists", note: "A lighter veil of scent" },
  { no: "04", name: "Body Scrubs", note: "Sugar, salt & botanicals" },
];

const TESTIMONIALS = [
  {
    topic: "On the perfumes",
    quote:
      "I've been searching for the perfect perfume and finally found it. The scent lasts all day and I get compliments everywhere.",
  },
  {
    topic: "On the body scrub",
    quote:
      "It leaves my skin so soft and smooth. It has become an essential part of my self-care routine.",
  },
  {
    topic: "On the soaps",
    quote:
      "These artisan soaps are incredible. They smell divine and make my skin feel pampered. Worth every peso.",
  },
];

const SERVICES = [
  { title: "Complimentary shipping", text: "On orders over ₱1,500 nationwide" },
  { title: "Secure payment", text: "Safe, encrypted transactions" },
  { title: "Gift wrapping", text: "Elegant packaging, on us" },
  { title: "Small batch", text: "Only the finest ingredients" },
];

const BLOG_POSTS = [
  { id: 1, title: "Choosing Your Signature Scent", excerpt: "How to find the fragrance that matches your personality and style.", image: perfume },
  { id: 2, title: "The Art of Body Care", excerpt: "The secrets to soft, glowing skin with handcrafted soaps and scrubs.", image: BodyCare },
  { id: 3, title: "Fragrance Layering 101", excerpt: "Combine perfumes and body mists for a lasting, unique scent.", image: fragrance },
];

const formatPrice = (price) =>
  `₱${Number(price || 0).toLocaleString("en-PH", { minimumFractionDigits: 2 })}`;

// Fades sections in as they scroll into view (skipped for reduced-motion users).
function useReveal() {
  const ref = useRef(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const items = root.querySelectorAll(".lp-reveal");
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  });
  return ref;
}

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const location = useLocation();
  const [loginOpen, setLoginOpen] = useState(false);
  const pageRef = useReveal();

  useEffect(() => {
    if (location.state?.openLogin) {
      setLoginOpen(true);
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const res = await axios.get("http://localhost:8800/api/prodpage/retrieve-producthomepage");
        setProducts(res.data);
      } catch (err) {
        console.error("Failed to fetch products:", err);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const isLoggedIn = !!localStorage.getItem("user");

  return (
    <div className="lp" ref={pageRef}>
      {loginOpen && <Login isOpen={loginOpen} onClose={() => setLoginOpen(false)} />}

      {/* ===== HERO ===== */}
      <section className="lp-hero" style={{ backgroundImage: `url(${HeroImg})` }}>
        <div className="lp-hero-shade" />
        <div className="lp-hero-inner">
          <p className="lp-eyebrow lp-eyebrow--light">Maison de parfum &middot; Manila</p>
          <h1 className="lp-hero-title">
            Gild <em>+</em> Grove
          </h1>
          <p className="lp-hero-lede">
            Handcrafted perfumes, soaps, body mists and scrubs — composed slowly,
            in small batches, for the quiet rituals of every day.
          </p>
          <div className="lp-hero-actions">
            <Link to="/shop" className="lp-btn lp-btn--light">
              Discover the collection
            </Link>
            <a href="#lp-story" className="lp-link lp-link--light">
              Our philosophy <HiArrowLongRight />
            </a>
          </div>
        </div>
        <div className="lp-hero-foot">
          <span>Luxury fragrances &amp; body care</span>
          <span className="lp-scroll">Scroll</span>
          <span>Made in the Philippines</span>
        </div>
      </section>

      {/* ===== MANIFESTO + CATEGORY INDEX ===== */}
      <section className="lp-manifesto" id="lp-story">
        <div className="lp-container">
          <p className="lp-eyebrow lp-reveal">The philosophy</p>
          <blockquote className="lp-manifesto-quote lp-reveal">
            “Scent is the most intimate thing you wear. We make ours to be
            <em> remembered</em>, not merely noticed.”
          </blockquote>

          <ol className="lp-index">
            {CATEGORIES.map((c) => (
              <li key={c.no} className="lp-reveal">
                <Link to="/shop" className="lp-index-row">
                  <span className="lp-index-no">{c.no}</span>
                  <span className="lp-index-name">{c.name}</span>
                  <span className="lp-index-note">{c.note}</span>
                  <HiArrowLongRight className="lp-index-arrow" />
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ===== CHAPTER I ===== */}
      <section className="lp-feature">
        <div className="lp-container lp-feature-grid">
          <figure className="lp-figure lp-reveal">
            <img src={ScrubImg} alt="Body scrub in a glass jar" />
            <figcaption>Fig. 01 — The body scrub</figcaption>
          </figure>
          <div className="lp-feature-text lp-reveal">
            <p className="lp-eyebrow">Chapter I &middot; The collection</p>
            <h2 className="lp-h2">
              Crafted for <em>elegance</em>
            </h2>
            <p>
              At Gild + Grove, we believe luxury belongs in the everyday. Each
              product is formulated with premium ingredients to turn an ordinary
              routine into an indulgence.
            </p>
            <p>
              From captivating perfumes to nourishing scrubs, every piece is
              designed to make you feel extraordinary.
            </p>
            <dl className="lp-specs">
              <div>
                <dt>Long-lasting</dt>
                <dd>Fragrances that stay with you from morning to night.</dd>
              </div>
              <div>
                <dt>Gentle</dt>
                <dd>Formulas that are kind to every skin type.</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* ===== THE EDIT (BESTSELLERS) ===== */}
      <section className="lp-edit">
        <div className="lp-container">
          <header className="lp-section-head lp-reveal">
            <div>
              <p className="lp-eyebrow">The edit</p>
              <h2 className="lp-h2">Bestsellers</h2>
            </div>
            <Link to="/shop" className="lp-link">
              View all products <HiArrowLongRight />
            </Link>
          </header>

          {loading ? (
            <div className="lp-products">
              {Array.from({ length: 4 }).map((_, i) => (
                <div className="lp-product lp-product--skeleton" key={i} aria-hidden="true">
                  <div className="lp-product-img" />
                  <div className="lp-skel-line" />
                  <div className="lp-skel-line lp-skel-line--short" />
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <p className="lp-empty">New pieces are on their way. Please check back soon.</p>
          ) : (
            <div className="lp-products">
              {products.slice(0, 4).map((product, index) => {
                const rating = Number(product.avg_rating) || 0;
                return (
                  <Link to={`/product/${product.id}`} className="lp-product lp-reveal" key={product.id}>
                    <div className="lp-product-img">
                      {index === 0 && <span className="lp-badge">Bestseller</span>}
                      {index !== 0 && product.status === "New" && <span className="lp-badge">New</span>}
                      <img
                        src={product.main_image}
                        alt={product.name}
                        loading="lazy"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.style.visibility = "hidden";
                        }}
                      />
                    </div>
                    <p className="lp-product-name">{product.name}</p>
                    <div className="lp-product-meta">
                      <span className="lp-product-price">{formatPrice(product.price)}</span>
                      {rating > 0 && (
                        <span className="lp-product-rating" aria-label={`Rated ${rating.toFixed(1)} out of 5`}>
                          ★ {rating.toFixed(1)}
                        </span>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ===== CHAPTER II ===== */}
      <section className="lp-feature lp-feature--alt">
        <div className="lp-container lp-feature-grid lp-feature-grid--reverse">
          <figure className="lp-figure lp-reveal">
            <img src={soap} alt="Handmade artisan soap" />
            <figcaption>Fig. 02 — Artisan soap</figcaption>
          </figure>
          <div className="lp-feature-text lp-reveal">
            <p className="lp-eyebrow">Chapter II &middot; The experience</p>
            <h2 className="lp-h2">
              Self-care, <em>unhurried</em>
            </h2>
            <p>
              Self-care is not a luxury — it is a necessity. Our perfumes, soaps,
              body mists and scrubs transform the daily routine into a moment of
              pure indulgence.
            </p>
            <p>
              Everything is made in small batches to ensure the highest quality.
              From the first spray to the last use, you will feel the difference
              that attention to detail makes.
            </p>
            <Link to="/shop" className="lp-btn lp-btn--dark">
              Explore the collection
            </Link>
          </div>
        </div>
      </section>

      {/* ===== TESTIMONIALS ===== */}
      <section className="lp-voices">
        <div className="lp-container">
          <p className="lp-eyebrow lp-eyebrow--center lp-reveal">In their words</p>
          <div className="lp-voices-grid">
            {TESTIMONIALS.map((t) => (
              <figure className="lp-voice lp-reveal" key={t.topic}>
                <div className="lp-voice-stars" aria-label="5 out of 5 stars">★★★★★</div>
                <blockquote>“{t.quote}”</blockquote>
                <figcaption>{t.topic}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ===== SERVICES ===== */}
      <section className="lp-services">
        <div className="lp-container lp-services-grid">
          {SERVICES.map((s) => (
            <div className="lp-service" key={s.title}>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ===== JOURNAL ===== */}
      <section className="lp-journal">
        <div className="lp-container">
          <header className="lp-section-head lp-reveal">
            <div>
              <p className="lp-eyebrow">The journal</p>
              <h2 className="lp-h2">
                Notes on <em>beauty &amp; fragrance</em>
              </h2>
            </div>
          </header>

          <div className="lp-journal-grid">
            {BLOG_POSTS.map((post, i) => (
              <Link to={`/blog/${post.id}`} className="lp-post lp-reveal" key={post.id}>
                <div className="lp-post-img">
                  <img src={post.image} alt="" loading="lazy" />
                </div>
                <p className="lp-post-no">No. {String(i + 1).padStart(2, "0")}</p>
                <h3 className="lp-post-title">{post.title}</h3>
                <p className="lp-post-excerpt">{post.excerpt}</p>
                <span className="lp-link">
                  Read the story <HiArrowLongRight />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ===== NEWSLETTER ===== */}
      <section className="lp-circle">
        <div className="lp-container lp-circle-inner lp-reveal">
          <p className="lp-eyebrow lp-eyebrow--light">The inner circle</p>
          <h2 className="lp-h2 lp-h2--light">
            First to know, <em>always</em>
          </h2>
          <p className="lp-circle-text">
            New releases, private offers and fragrance notes — delivered quietly to your inbox.
          </p>
          <form className="lp-circle-form" onSubmit={(e) => e.preventDefault()}>
            <label htmlFor="lp-email" className="lp-sr-only">Email address</label>
            <input id="lp-email" type="email" placeholder="Your email address" required />
            <button type="submit">Subscribe</button>
          </form>
          <p className="lp-circle-note">By subscribing, you agree to our Privacy Policy.</p>
        </div>
      </section>

      {/* ===== FOOTER ===== */}
      <footer className="lp-footer">
        <div className="lp-container">
          <div className="lp-footer-top">
            <div className="lp-footer-brand">
              <p className="lp-footer-mark">
                Gild <em>+</em> Grove
              </p>
              <p className="lp-footer-tag">Luxury fragrances &amp; body care, made in the Philippines.</p>
              <div className="lp-social">
                {/* Replace with your brand's profile URLs */}
                <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram"><FaInstagram /></a>
                <a href="https://www.tiktok.com/" target="_blank" rel="noreferrer" aria-label="TikTok"><FaTiktok /></a>
                <a href="https://www.facebook.com/" target="_blank" rel="noreferrer" aria-label="Facebook"><FaFacebookF /></a>
                <a href="https://x.com/" target="_blank" rel="noreferrer" aria-label="X (Twitter)"><FaTwitter /></a>
              </div>
            </div>

            <nav className="lp-footer-col" aria-label="Shop">
              <h4>Shop</h4>
              <Link to="/shop">Perfumes</Link>
              <Link to="/shop">Artisan Soaps</Link>
              <Link to="/shop">Body Mists</Link>
              <Link to="/shop">Body Scrubs</Link>
            </nav>

            <nav className="lp-footer-col" aria-label="Journal">
              <h4>Journal</h4>
              {BLOG_POSTS.map((p) => (
                <Link key={p.id} to={`/blog/${p.id}`}>{p.title}</Link>
              ))}
            </nav>

            <div className="lp-footer-col">
              <h4>Contact</h4>
              <a href="mailto:hello@gildandgrove.com">hello@gildandgrove.com</a>
              <a href="tel:+639123456789">+63 912 345 6789</a>
              <span>Manila, Philippines</span>
            </div>
          </div>

          <div className="lp-footer-bottom">
            <span>© {new Date().getFullYear()} Gild + Grove. All rights reserved.</span>
            {!isLoggedIn && <Link to="/adminlog">Admin login</Link>}
          </div>
        </div>
      </footer>
    </div>
  );
}
