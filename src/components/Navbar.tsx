import { LogOut, MapPin, Package, Search, ShoppingCart } from 'lucide-react';
import { type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

interface NavbarProps {
  onOpenCart: () => void;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  selectedCategory: string;
  onCategoryChange: (slug: string) => void;
}

export function Navbar({
  onOpenCart,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
}: NavbarProps) {
  const { user, logout } = useAuth();
  const { totalCount } = useCart();
  const navigate = useNavigate();

  function handleSearchSubmit(e: FormEvent) {
    e.preventDefault();
    navigate('/');
  }

  const quickCategories = [
    { label: 'All Electronics', slug: '' },
    { label: 'Laptops', slug: 'laptops' },
    { label: 'Tablets', slug: 'tablets' },
    { label: 'Android', slug: 'android-phones' },
    { label: 'iOS', slug: 'ios-phones' },
    { label: 'TVs', slug: 'televisions' },
    { label: 'Fridges', slug: 'refrigerators' },
    { label: 'Washing Machines', slug: 'washing-machines' },
    { label: 'Mixers', slug: 'mixers' },
    { label: 'Geysers', slug: 'geysers' },
    { label: 'Accessories', slug: 'accessories' },
  ];

  return (
    <header className="amz-header">
      <div className="amz-topbar">
        <Link to="/" className="amz-logo" onClick={() => onCategoryChange('')}>
          <span className="amz-logo-main">eCommerce</span>
          <span className="amz-logo-sub">.electronics</span>
        </Link>

        <div className="amz-deliver">
          <MapPin size={16} />
          <div>
            <span className="amz-small">Deliver to</span>
            <strong>{user ? user.fullName : 'Guest'}</strong>
          </div>
        </div>

        <form className="amz-search" onSubmit={handleSearchSubmit}>
          <select
            className="amz-search-cat"
            value={selectedCategory}
            onChange={(e) => {
              onCategoryChange(e.target.value);
              navigate('/');
            }}
          >
            <option value="">All</option>
            <option value="computers">Computers</option>
            <option value="laptops">Laptops</option>
            <option value="tablets">Tablets</option>
            <option value="mobile-phones">Mobile Phones</option>
            <option value="android-phones">Android</option>
            <option value="ios-phones">iOS</option>
            <option value="home-appliances">Home Appliances</option>
            <option value="televisions">Televisions</option>
            <option value="refrigerators">Refrigerators</option>
            <option value="washing-machines">Washing Machines</option>
            <option value="kitchen-appliances">Kitchen &amp; Home</option>
            <option value="mixers">Mixers &amp; Grinders</option>
            <option value="geysers">Water Geysers</option>
            <option value="accessories">Accessories</option>
          </select>
          <input
            type="text"
            className="amz-search-input"
            placeholder="Search MacBook, iPhone 16, OLED TV, Fridge, Washer, Mixer, Geyser..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
          <button type="submit" className="amz-search-btn" aria-label="Search">
            <Search size={20} />
          </button>
        </form>

        <div className="amz-nav-right">
          {user ? (
            <div className="amz-account-box">
              <span className="amz-small">Hello, {user.fullName.split(' ')[0]}</span>
              <button type="button" className="amz-logout-btn" onClick={logout}>
                <LogOut size={14} /> Sign Out
              </button>
            </div>
          ) : (
            <Link to="/login" className="amz-nav-item">
              <span className="amz-small">Hello, Sign in</span>
              <strong>Account &amp; Lists</strong>
            </Link>
          )}

          <Link to="/orders" className="amz-nav-item">
            <span className="amz-small">Returns</span>
            <strong className="amz-orders-link">
              <Package size={15} /> &amp; Orders
            </strong>
          </Link>

          <button type="button" className="amz-cart-btn" onClick={onOpenCart}>
            <div className="amz-cart-icon-wrap">
              <ShoppingCart size={26} />
              <span className="amz-cart-count">{totalCount}</span>
            </div>
            <strong>Cart</strong>
          </button>
        </div>
      </div>

      <nav className="amz-subnav">
        {quickCategories.map((cat) => (
          <button
            key={cat.slug || 'all'}
            type="button"
            className={`amz-subnav-btn ${selectedCategory === cat.slug ? 'active' : ''}`}
            onClick={() => {
              onCategoryChange(cat.slug);
              navigate('/');
            }}
          >
            {cat.label}
          </button>
        ))}
      </nav>
    </header>
  );
}
