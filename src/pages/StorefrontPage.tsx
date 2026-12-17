import { Star } from 'lucide-react';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiClient } from '../api/client';
import { useCart, type Product } from '../context/CartContext';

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

  const { addToCart } = useCart();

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

  return (
    <div className="amz-page">
      {/* Sleek E-Commerce Hero Banner (shown on All Electronics home view) */}
      {!selectedCategory && !searchQuery && (
        <motion.section
          className="amz-hero-banner"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <div className="amz-hero-inner">
            <div>
              <span className="amz-hero-kicker">MEGA ELECTRONICS &amp; APPLIANCE SALE</span>
              <h1>Upgrade Your Tech &amp; Smart Home</h1>
              <p>
                Shop flagship MacBooks, iPhone 16 Pro, Galaxy S24 Ultra, 4K OLED TVs,
                Refrigerators, Washing Machines, Mixers &amp; Geysers — with Instant UPI Cashback.
              </p>
              <div className="amz-hero-pills">
                {[
                  { label: 'Shop Laptops', slug: 'laptops' },
                  { label: 'Shop 4K OLED TVs', slug: 'televisions' },
                  { label: 'Shop iPhones', slug: 'ios-phones' },
                  { label: 'Shop Home Appliances', slug: 'home-appliances' },
                ].map((cta) => (
                  <button
                    key={cta.slug}
                    type="button"
                    className="amz-hero-cta"
                    onClick={() => onSelectCategory(cta.slug)}
                  >
                    {cta.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="amz-hero-highlights">
              <div className="amz-highlight-card">
                <strong>130+</strong>
                <span>Verified Live Models</span>
              </div>
              <div className="amz-highlight-card">
                <strong>10</strong>
                <span>Electronics Departments</span>
              </div>
              <div className="amz-highlight-card">
                <strong>UPI</strong>
                <span>Instant $25 Cashback</span>
              </div>
            </div>
          </div>
        </motion.section>
      )}

      <div className="amz-results-bar">
        <span>
          Showing <strong>{products.length}</strong> results
          {selectedCategory ? ` in "${selectedCategory}"` : ' in All Electronics'}
          {searchQuery ? ` for "${searchQuery}"` : ''}
        </span>
        {(brand || priceRange || minRamGb || minStorageGb || only5g || selectedCategory) && (
          <button type="button" className="amz-clear-btn" onClick={clearAllFilters}>
            Clear all filters
          </button>
        )}
      </div>

      <div className="amz-layout">
        <aside className="amz-sidebar shadow-sm">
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
              { label: 'Under $500', val: '0-500' },
              { label: '$500 to $1,000', val: '500-1000' },
              { label: '$1,000 to $1,500', val: '1000-1500' },
              { label: '$1,500 & Above', val: '1500+' },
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
                      <span className="amz-currency">$</span>
                      <span className="amz-whole">{Math.floor(product.price)}</span>
                      <span className="amz-cents">
                        {(product.price % 1).toFixed(2).substring(1)}
                      </span>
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
