import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Smartphone, X } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatInr } from '../utils/currency';

/**
 * Animated slide-over Cart Drawer + Instant UPI Payment Modal.
 * Submits authenticated checkout requests to POST /api/orders.
 */
export function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { items, updateQuantity, removeFromCart, clearCart, totalAmount } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [showUpiModal, setShowUpiModal] = useState(false);
  const [selectedApp, setSelectedApp] = useState('GPay');
  const [upiId, setUpiId] = useState('customer@okaxis');
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleProceedToCheckout() {
    if (!user) {
      onClose();
      navigate('/login');
      return;
    }
    setError(null);
    setShowUpiModal(true);
  }

  async function handleConfirmUpiPayment() {
    setError(null);
    setPaying(true);
    try {
      await apiClient.post('/orders', {
        upiId: `${selectedApp}:${upiId}`,
        items: items.map((i) => ({
          productId: i.product.id,
          productName: i.product.name,
          categorySlug: i.product.categorySlug,
          quantity: i.quantity,
          unitPrice: i.product.price,
        })),
      });
      clearCart();
      setShowUpiModal(false);
      onClose();
      navigate('/orders');
    } catch {
      setError('Payment / Order placement failed. Please try again.');
    } finally {
      setPaying(false);
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="drawer-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.aside
            className="drawer"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="drawer-header">
              <h2 className="h5 fw-bold mb-0">Shopping Cart</h2>
              <button type="button" className="icon-btn-dark" onClick={onClose}>
                <X size={20} />
              </button>
            </div>

            {error && <p className="error-msg">{error}</p>}

            {items.length === 0 ? (
              <p className="muted">Your EKart Cart is empty.</p>
            ) : (
              <div className="drawer-items">
                {items.map((item) => (
                  <div key={item.product.id} className="drawer-item">
                    <div>
                      <strong>{item.product.name}</strong>
                      <div className="muted-sm">{formatInr(item.product.price)} each</div>
                      <div className="d-flex align-items-center gap-2 mt-1">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-secondary py-0 px-2"
                          onClick={() => updateQuantity(item.product.id, -1)}
                        >
                          -
                        </button>
                        <strong>{item.quantity}</strong>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-secondary py-0 px-2"
                          onClick={() => updateQuantity(item.product.id, 1)}
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn-ghost-danger"
                      onClick={() => removeFromCart(item.product.id)}
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            )}

            {items.length > 0 && (
              <div className="drawer-footer">
                <div className="total-row">
                  <span>Subtotal ({items.reduce((s, i) => s + i.quantity, 0)} items):</span>
                  <strong>{formatInr(totalAmount)}</strong>
                </div>
                <button
                  type="button"
                  className="amz-btn-primary"
                  onClick={handleProceedToCheckout}
                >
                  {user ? 'Proceed to Buy (UPI)' : 'Sign in to Checkout'}
                </button>
              </div>
            )}
          </motion.aside>

          {showUpiModal && (
            <motion.div
              className="upi-modal-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={(e) => {
                e.stopPropagation();
                setShowUpiModal(false);
              }}
            >
              <motion.div
                className="upi-modal"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="upi-header">
                  <div className="upi-title">
                    <Smartphone size={22} color="#2563eb" />
                    <h3 className="h5 mb-0 fw-bold">UPI Instant Payment</h3>
                  </div>
                  <button
                    type="button"
                    className="icon-btn-dark"
                    onClick={() => setShowUpiModal(false)}
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="upi-amount-box">
                  <span>Payable Amount</span>
                  <strong>{formatInr(totalAmount)}</strong>
                </div>

                <div className="upi-apps">
                  {['GPay', 'PhonePe', 'Paytm', 'BHIM UPI'].map((app) => (
                    <button
                      key={app}
                      type="button"
                      className={`upi-app-chip ${selectedApp === app ? 'active' : ''}`}
                      onClick={() => setSelectedApp(app)}
                    >
                      {app}
                    </button>
                  ))}
                </div>

                <label className="upi-label">
                  Enter UPI ID
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="yourname@okaxis"
                  />
                </label>

                <button
                  type="button"
                  className="amz-btn-pay"
                  disabled={paying || !upiId.trim()}
                  onClick={handleConfirmUpiPayment}
                >
                  <CheckCircle2 size={18} />
                  <span>
                    {paying ? 'Processing UPI Payment...' : `Pay ${formatInr(totalAmount)} Now`}
                  </span>
                </button>
              </motion.div>
            </motion.div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
