import { ArrowLeft, Check, ShieldCheck, Star, Tag, Truck } from 'lucide-react';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiClient } from '../api/client';
import { useCart, type Product } from '../context/CartContext';
import { formatInr } from '../utils/currency';

interface ProductDetailPageProps {
  onOpenCart: () => void;
}

const FALLBACK_IMG =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="600" height="400" fill="%23f1f5f9"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%2364748b" font-family="sans-serif" font-size="22">Electronics Item</text></svg>';

/**
 * Dedicated Product Detail Page (/products/:id).
 * Triggered when the user clicks any product card on the Storefront.
 * Displays high-res product image, Bank/UPI offers, full technical specifications table,
 * quantity selector, Add to Cart, and Buy Now (opens UPI checkout drawer).
 */
export function ProductDetailPage({ onOpenCart }: ProductDetailPageProps) {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const { addToCart } = useCart();

  // Fetch full product details + category-specific specs whenever URL :id changes
  useEffect(() => {
    setLoading(true);
    apiClient
      .get<Product>(`/catalog/products/${id}`)
      .then((res) => setProduct(res.data))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-warning" role="status" />
        <p className="mt-3 text-muted">Loading product specifications...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container py-5 text-center">
        <h3>Product not found</h3>
        <Link to="/" className="btn btn-warning mt-3">
          Back to Electronics Store
        </Link>
      </div>
    );
  }

  function handleAddToCart() {
    if (!product) return;
    for (let i = 0; i < quantity; i++) {
      addToCart(product);
    }
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  }

  function handleBuyNow() {
    if (!product) return;
    for (let i = 0; i < quantity; i++) {
      addToCart(product);
    }
    onOpenCart();
  }

  const specEntries = product.specs
    ? Object.entries(product.specs).filter(([key]) => key !== 'productId')
    : [];

  return (
    <motion.div
      className="container py-4"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Breadcrumb Navigation */}
      <nav aria-label="breadcrumb" className="mb-3">
        <ol className="breadcrumb bg-white px-3 py-2 rounded border">
          <li className="breadcrumb-item">
            <Link to="/" className="text-decoration-none text-primary d-inline-flex align-items-center gap-1">
              <ArrowLeft size={15} /> All Electronics
            </Link>
          </li>
          <li className="breadcrumb-item">{product.categoryName}</li>
          <li className="breadcrumb-item active" aria-current="page">
            {product.name}
          </li>
        </ol>
      </nav>

      <div className="row g-4 bg-white p-4 rounded border shadow-sm">
        {/* Left Column: Product Image Showcase */}
        <div className="col-md-5">
          <motion.div
            className="border rounded overflow-hidden bg-light d-flex align-items-center justify-content-center"
            style={{ height: '380px' }}
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.25 }}
          >
            <img
              src={product.imageUrl || FALLBACK_IMG}
              alt={product.name}
              className="w-100 h-100"
              style={{ objectFit: 'cover' }}
              onError={(e) => {
                e.currentTarget.src = FALLBACK_IMG;
              }}
            />
          </motion.div>
          <div className="d-flex gap-2 mt-3">
            <span className="badge bg-dark">{product.categoryName}</span>
            <span className="badge bg-secondary">SKU: {product.sku}</span>
            <span className="badge bg-success">
              {product.stockQuantity > 0 ? `In Stock (${product.stockQuantity})` : 'Out of Stock'}
            </span>
          </div>
        </div>

        {/* Center/Right Column: Details, Offers, Specs & Purchase Box */}
        <div className="col-md-7">
          <span className="text-uppercase fw-bold text-primary small">{product.brand}</span>
          <h1 className="h3 fw-bold mt-1 mb-2">{product.name}</h1>

          <div className="d-flex align-items-center gap-1 mb-3">
            {[1, 2, 3, 4, 5].map((n) => (
              <Star key={n} size={16} fill="#ffa41c" color="#ffa41c" />
            ))}
            <span className="text-muted small ms-2">4.8 out of 5 (Verified Electronics)</span>
          </div>

          <div className="border-top border-bottom py-3 mb-3">
            <div className="d-flex align-items-baseline gap-2">
              <span className="fs-2 fw-bold text-dark">{formatInr(product.price)}</span>
              <span className="text-muted text-decoration-line-through small">
                {formatInr(product.price * 1.12)}
              </span>
              <span className="badge bg-danger">Save 12%</span>
            </div>
            <p className="text-secondary mt-2 mb-0">{product.description}</p>
          </div>

          {/* Amazon-style Offers & Guarantees */}
          <div className="p-3 rounded mb-4" style={{ background: '#f8fafc', border: '1px solid #e2e8f0' }}>
            <h6 className="fw-bold d-flex align-items-center gap-2 mb-2">
              <Tag size={16} color="#c45500" /> Available Offers &amp; Guarantees
            </h6>
            <ul className="list-unstyled mb-0 small d-flex flex-column gap-1">
              <li className="d-flex align-items-center gap-2">
                <Check size={14} color="#16a34a" />
                <span><strong>UPI Instant Offer:</strong> Flat ₹2,000 cashback via GPay / PhonePe / Paytm</span>
              </li>
              <li className="d-flex align-items-center gap-2">
                <Truck size={14} color="#2563eb" />
                <span><strong>Free Delivery:</strong> Dispatched within 24 hours with order tracking</span>
              </li>
              <li className="d-flex align-items-center gap-2">
                <ShieldCheck size={14} color="#0f766e" />
                <span><strong>1-Year Brand Warranty:</strong> Genuine manufacturer replacement guarantee</span>
              </li>
            </ul>
          </div>

          {/* Quantity & Action Buttons */}
          <div className="d-flex flex-wrap align-items-center gap-3 mb-4">
            <div className="input-group" style={{ width: '130px' }}>
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              >
                -
              </button>
              <span className="form-control text-center fw-bold">{quantity}</span>
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => setQuantity((q) => Math.min(product.stockQuantity || 10, q + 1))}
              >
                +
              </button>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              className="btn btn-warning fw-bold px-4 rounded-pill"
              onClick={handleAddToCart}
            >
              {addedFeedback ? 'Added to Cart!' : 'Add to Cart'}
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              className="btn fw-bold px-4 rounded-pill"
              style={{ background: '#ffa41c', color: '#0f1111' }}
              onClick={handleBuyNow}
            >
              Buy Now (UPI)
            </motion.button>
          </div>

          {/* Technical Specifications Table */}
          {specEntries.length > 0 && (
            <div>
              <h5 className="fw-bold mb-2">Technical Specifications</h5>
              <table className="table table-sm table-striped table-bordered mb-0">
                <tbody>
                  {specEntries.map(([key, val]) => (
                    <tr key={key}>
                      <th className="text-capitalize bg-light" style={{ width: '40%' }}>
                        {key.replace(/([A-Z])/g, ' $1')}
                      </th>
                      <td>{typeof val === 'boolean' ? (val ? 'Yes' : 'No') : String(val)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
