import { ChevronLeft, ChevronRight, SlidersHorizontal, Star } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiClient } from '../api/client';
import { useCart, type Product } from '../context/CartContext';
import { formatInrNumber } from '../utils/currency';

const PROMO_BANNERS = [
  {
    id: 'sbi-iphone',
    badge: 'SBI CARD EXCLUSIVE',
    title: 'Flat 10% Instant Discount on iPhone 16 Pro & Apple Gear',
    subtitle: 'Use SBI Credit or Debit Cards at checkout for instant savings + Free Express Delivery.',
    ctaLabel: 'Shop now',
    ctaCategory: 'ios-phones',
    imageUrl: '/banners/banner-sbi-apple.jpg',
    theme: 'dark' as const,
    align: 'left' as const,
    fallbackBg: 'linear-gradient(120deg, #0b162a 0%, #162b4d 60%, #1e293b 100%)',
  },
  {
    id: 'christmas-sale',
    badge: 'CHRISTMAS SPECIAL',
    title: 'Up to 50% off Laptops, Audio & Holiday Gift Deals',
    subtitle: 'Festive markdowns on MacBook Pro M4, OLED Ultrabooks, Headphones & Smartwatches.',
    ctaLabel: 'Shop Christmas deals',
    ctaCategory: 'laptops',
    imageUrl: '/banners/banner-christmas.jpg',
    theme: 'dark' as const,
    align: 'left' as const,
    fallbackBg: 'linear-gradient(120deg, #063729 0%, #0a4a38 60%, #14532d 100%)',
  },
  {
    id: 'tv-peach',
    badge: 'SMART TVS & PROJECTORS',
    title: 'Upgrade Your Viewing Experience — Up to 65% off',
    subtitle: 'LG OLED evo, Samsung Mini LED 4K TVs & Portable Smart Projectors.',
    ctaLabel: 'Shop now',
    ctaCategory: 'televisions',
    imageUrl: '/banners/banner-tv-peach.jpg',
    theme: 'light' as const,
    align: 'right' as const,
    fallbackBg: 'linear-gradient(120deg, #f8d8c0 0%, #fde6d4 60%, #f5cbb0 100%)',
  },
  {
    id: 'qled-dark',
    badge: 'EKART SPECIALS',
    title: 'Experience Hi-QLED Color — Vibrant Shades, True-to-Life.',
    subtitle: 'Extra ₹2,000 Instant UPI Cashback on 4K QLED TVs, Refrigerators, Washers & Mixers.',
    ctaLabel: 'Shop now',
    ctaCategory: 'home-appliances',
    imageUrl: '/banners/banner-qled-dark.jpg',
    theme: 'dark' as const,
    align: 'left' as const,
    fallbackBg: 'linear-gradient(120deg, #111418 0%, #1b222c 60%, #0f172a 100%)',
  },
];

interface CategoryNode {
  id: string;
  name: string;
  slug: string;
  specType: string;
  children: CategoryNode[];
}

interface StorefrontPageProps {
  selectedCategory: string;
  onSelectCategory: (slug: string) => void;
  searchQuery: string;
}

const FALLBACK_IMG =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="260" viewBox="0 0 400 260"><rect width="400" height="260" fill="%23f1f5f9"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%2364748b" font-family="sans-serif" font-size="18">Electronics Item</text></svg>';

/**
 * Main Storefront Catalog Page (/).
 * Renders the sidebar category hierarchy + dynamic spec filters alongside
 * animated Amazon-style product cards. Clicking any card navigates to /products/:id.
 */
export function StorefrontPage({
  selectedCategory,
  onSelectCategory,
  searchQuery,
}: StorefrontPageProps) {
  const [categories, setCategories] = useState<CategoryNode[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const [brand, setBrand] = useState('');
  const [priceRange, setPriceRange] = useState('');
  const [minRamGb, setMinRamGb] = useState('');
  const [minStorageGb, setMinStorageGb] = useState('');
  const [only5g, setOnly5g] = useState(false);
  const [bannerIndex, setBannerIndex] = useState(0);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const { addToCart } = useCart();

  // Rotate promotional banners automatically every 5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setBannerIndex((prev) => (prev + 1) % PROMO_BANNERS.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  // Load hierarchical Electronics categories on initial mount
  useEffect(() => {
    apiClient.get<CategoryNode[]>('/catalog/categories').then((res) => setCategories(res.data));
  }, []);

  // Re-fetch filtered products from catalog-service whenever search or filter criteria change
  useEffect(() => {
    setLoading(true);
    let minPrice: number | undefined;
    let maxPrice: number | undefined;
    if (priceRange === '0-500') { minPrice = 0; maxPrice = 500; }
    else if (priceRange === '500-1000') { minPrice = 500; maxPrice = 1000; }
    else if (priceRange === '1000-1500') { minPrice = 1000; maxPrice = 1500; }
    else if (priceRange === '1500+') { minPrice = 1500; }

    apiClient
      .get<Product[]>('/catalog/products', {
        params: {
          category: selectedCategory || undefined,
          search: searchQuery || undefined,
          brand: brand || undefined,
          minPrice,
          maxPrice,
          minRamGb: minRamGb ? Number(minRamGb) : undefined,
          minStorageGb: minStorageGb ? Number(minStorageGb) : undefined,
          is5g: only5g || undefined,
        },
      })
      .then((res) => setProducts(res.data))
      .finally(() => setLoading(false));
  }, [selectedCategory, searchQuery, brand, priceRange, minRamGb, minStorageGb, only5g]);

  function clearAllFilters() {
    onSelectCategory('');
    setBrand('');
    setPriceRange('');
    setMinRamGb('');
    setMinStorageGb('');
    setOnly5g(false);
  }

  function renderCategoryNodes(nodes: CategoryNode[], depth = 0) {
    return nodes.map((node) => (
      <div key={node.id} style={{ paddingLeft: `${depth * 12}px` }}>
        <button
          type="button"
          className={`amz-filter-link ${selectedCategory === node.slug ? 'active' : ''}`}
          onClick={() => onSelectCategory(node.slug)}
        >
          {node.name}
        </button>
        {node.children.length > 0 && renderCategoryNodes(node.children, depth + 1)}
      </div>
    ));
  }

  function renderSpecs(product: Product) {
    if (!product.specs) return null;
    const entries = Object.entries(product.specs).filter(([k]) => k !== 'productId');
    return (
      <div className="amz-specs">
        {entries.slice(0, 4).map(([key, val]) => (
          <span key={key} className="amz-spec-tag">
            {key.replace(/([A-Z])/g, ' $1')}: <strong>{String(val)}</strong>
          </span>
        ))}
      </div>
    );
  }

  const brands = [
    'Apple', 'Samsung', 'LG', 'Sony', 'Dell', 'Lenovo', 'HP', 'ASUS',
    'Google', 'OnePlus', 'Whirlpool', 'Bosch', 'Preethi', 'Prestige',
    'Philips', 'AO Smith', 'Crompton', 'Logitech', 'Anker',
  ];

  const activeBanner = PROMO_BANNERS[bannerIndex];

  return (
    <div className="amz-page">
      {/* 5-Second Auto-Rotating Visual Deal Carousel */}
      {!selectedCategory && !searchQuery && (
        <section
          className={`amz-hero-banner theme-${activeBanner.theme}`}
          style={{ background: activeBanner.fallbackBg }}
        >
          <div
            className="amz-hero-desktop-bg"
            style={{ backgroundImage: `url(${activeBanner.imageUrl})` }}
          />
          <div className="amz-hero-inner">
            <button
              type="button"
              className="amz-carousel-arrow"
              aria-label="Previous offer"
              onClick={() =>
                setBannerIndex((prev) => (prev - 1 + PROMO_BANNERS.length) % PROMO_BANNERS.length)
              }
            >
              <ChevronLeft size={22} />
            </button>

            <div className="amz-carousel-content">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeBanner.id}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -24 }}
                  transition={{ duration: 0.35 }}
                  className={`amz-carousel-slide align-${activeBanner.align}`}
                >
                  <div className="amz-hero-mobile-media">
                    <img src={activeBanner.imageUrl} alt={activeBanner.title} />
                  </div>
                  <div className="amz-hero-copy">
                    <span className="amz-hero-kicker">{activeBanner.badge}</span>
                    <h1>{activeBanner.title}</h1>
                    <p>{activeBanner.subtitle}</p>
                    <div className="amz-hero-pills">
                      <button
                        type="button"
                        className="amz-hero-cta amz-hero-cta-primary"
                        onClick={() => onSelectCategory(activeBanner.ctaCategory)}
                      >
                        {activeBanner.ctaLabel}
                      </button>
                      <button
                        type="button"
                        className="amz-hero-cta"
                        onClick={() => onSelectCategory('televisions')}
                      >
                        4K OLED TVs
                      </button>
                      <button
                        type="button"
                        className="amz-hero-cta"
                        onClick={() => onSelectCategory('refrigerators')}
                      >
                        Fridges &amp; Washers
                      </button>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>

              <div className="amz-carousel-dots">
                {PROMO_BANNERS.map((b, idx) => (
                  <button
                    key={b.id}
                    type="button"
                    aria-label={`Slide ${idx + 1}`}
                    className={`amz-carousel-dot ${idx === bannerIndex ? 'active' : ''}`}
                    onClick={() => setBannerIndex(idx)}
                  />
                ))}
              </div>
            </div>

            <button
              type="button"
              className="amz-carousel-arrow"
              aria-label="Next offer"
              onClick={() => setBannerIndex((prev) => (prev + 1) % PROMO_BANNERS.length)}
            >
              <ChevronRight size={22} />
            </button>
          </div>
        </section>
      )}

      <div className="amz-results-bar">
        <span>
          Showing <strong>{products.length}</strong> results
          {selectedCategory ? ` in "${selectedCategory}"` : ' in All Electronics'}
          {searchQuery ? ` for "${searchQuery}"` : ''}
        </span>
        <div className="d-flex align-items-center gap-2">
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary amz-mobile-filter-toggle"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
          >
            <SlidersHorizontal size={14} /> {mobileFiltersOpen ? 'Hide Filters' : 'Filters'}
          </button>
          {(brand || priceRange || minRamGb || minStorageGb || only5g || selectedCategory) && (
            <button type="button" className="amz-clear-btn" onClick={clearAllFilters}>
              Clear all filters
            </button>
          )}
        </div>
      </div>

      <div className="amz-layout">
        <aside className={`amz-sidebar shadow-sm ${mobileFiltersOpen ? 'mobile-open' : ''}`}>
          <div className="amz-filter-group">
            <h4>Department</h4>
            <button
              type="button"
              className={`amz-filter-link ${selectedCategory === '' ? 'active' : ''}`}
              onClick={() => onSelectCategory('')}
            >
              All Electronics
            </button>
            {renderCategoryNodes(categories)}
          </div>

          <div className="amz-filter-group">
            <h4>Brand</h4>
            <select className="form-select form-select-sm" value={brand} onChange={(e) => setBrand(e.target.value)}>
              <option value="">All Brands</option>
              {brands.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>

          <div className="amz-filter-group">
            <h4>Price</h4>
            {[
              { label: 'Any Price', val: '' },
              { label: 'Under ₹42,500', val: '0-500' },
              { label: '₹42,500 to ₹85,000', val: '500-1000' },
              { label: '₹85,000 to ₹1,27,500', val: '1000-1500' },
              { label: '₹1,27,500 & Above', val: '1500+' },
            ].map((p) => (
              <button
                key={p.val || 'any'}
                type="button"
                className={`amz-filter-link ${priceRange === p.val ? 'active' : ''}`}
                onClick={() => setPriceRange(p.val)}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="amz-filter-group">
            <h4>RAM Capacity</h4>
            <select className="form-select form-select-sm" value={minRamGb} onChange={(e) => setMinRamGb(e.target.value)}>
              <option value="">Any RAM</option>
              <option value="8">8 GB &amp; above</option>
              <option value="12">12 GB &amp; above</option>
              <option value="16">16 GB &amp; above</option>
              <option value="32">32 GB &amp; above</option>
            </select>
          </div>

          <div className="amz-filter-group">
            <h4>Storage Capacity</h4>
            <select className="form-select form-select-sm" value={minStorageGb} onChange={(e) => setMinStorageGb(e.target.value)}>
              <option value="">Any Storage</option>
              <option value="128">128 GB &amp; above</option>
              <option value="256">256 GB &amp; above</option>
              <option value="512">512 GB &amp; above</option>
              <option value="1024">1 TB &amp; above</option>
            </select>
          </div>

          <div className="amz-filter-group">
            <label className="amz-checkbox">
              <input
                type="checkbox"
                checked={only5g}
                onChange={(e) => setOnly5g(e.target.checked)}
              />
              <span>5G Enabled Phones Only</span>
            </label>
          </div>
        </aside>

        <main className="amz-grid-wrap">
          {loading ? (
            <div className="amz-empty">
              <div className="spinner-border text-warning" role="status" />
              <p className="mt-2 mb-0">Loading electronics catalog...</p>
            </div>
          ) : products.length === 0 ? (
            <div className="amz-empty">
              No electronics matched your search or filters.{' '}
              <button type="button" className="amz-clear-btn" onClick={clearAllFilters}>
                Reset filters
              </button>
            </div>
          ) : (
            <div className="amz-grid">
              {products.map((product) => (
                <motion.article
                  key={product.id}
                  className="amz-card shadow-sm"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -4, boxShadow: '0 10px 25px rgba(0,0,0,0.12)' }}
                  transition={{ duration: 0.2 }}
                >
                  {/* Clicking product image navigates to ProductDetailPage (/products/:id) */}
                  <Link to={`/products/${product.id}`} className="amz-card-img-box text-decoration-none">
                    <img
                      src={product.imageUrl || FALLBACK_IMG}
                      alt={product.name}
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_IMG;
                      }}
                    />
                    <span className="amz-cat-badge">{product.categoryName}</span>
                  </Link>

                  <div className="amz-card-body">
                    <span className="amz-brand">{product.brand} &bull; {product.sku}</span>
                    <Link to={`/products/${product.id}`} className="text-decoration-none text-dark">
                      <h3 className="amz-title">{product.name}</h3>
                    </Link>
                    <div className="amz-rating">
                      <Star size={14} fill="#ffa41c" color="#ffa41c" />
                      <Star size={14} fill="#ffa41c" color="#ffa41c" />
                      <Star size={14} fill="#ffa41c" color="#ffa41c" />
                      <Star size={14} fill="#ffa41c" color="#ffa41c" />
                      <Star size={14} fill="#ffa41c" color="#ffa41c" />
                      <span>In Stock ({product.stockQuantity})</span>
                    </div>
                    <div className="amz-prime-row">
                      <span className="amz-prime-badge">FREE Delivery</span>
                      <span className="amz-upi-tag">UPI Offer</span>
                    </div>
                    <p className="amz-desc">{product.description}</p>
                    {renderSpecs(product)}
                  </div>

                  <div className="amz-card-footer">
                    <div className="amz-price">
                      <span className="amz-currency">₹</span>
                      <span className="amz-whole">{formatInrNumber(product.price)}</span>
                    </div>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.94 }}
                      className="amz-btn-cart"
                      onClick={() => addToCart(product)}
                    >
                      Add to Cart
                    </motion.button>
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
