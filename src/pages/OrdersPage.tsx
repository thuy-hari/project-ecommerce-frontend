import { Bell, Mail, MessageSquare } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { apiClient } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatInr } from '../utils/currency';

interface OrderItem {
  id: string;
  productName: string;
  categorySlug: string;
  quantity: number;
  unitPrice: number;
}

interface Order {
  id: string;
  status: string;
  totalAmount: number;
  paymentMethod?: string;
  paymentStatus?: string;
  upiTransactionRef?: string;
  createdAt: string;
  items: OrderItem[];
}

interface NotificationLog {
  id: string;
  channel: 'EMAIL' | 'SMS';
  recipientEmail: string;
  recipientPhone: string;
  eventType: string;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
}

export function OrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [notifications, setNotifications] = useState<NotificationLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      apiClient.get<Order[]>('/orders').then((res) => setOrders(res.data)),
      apiClient
        .get<NotificationLog[]>('/notifications/my')
        .then((res) => setNotifications(res.data))
        .catch(() => setNotifications([])),
    ]).finally(() => setLoading(false));
  }, [user]);

  async function handleCancelOrder(orderId: string) {
    const { data } = await apiClient.patch<Order>(`/orders/${orderId}/cancel`);
    setOrders((prev) => prev.map((o) => (o.id === orderId ? data : o)));
    apiClient
      .get<NotificationLog[]>('/notifications/my')
      .then((res) => setNotifications(res.data))
      .catch(() => {});
  }

  if (!user) return <Navigate to="/login" replace />;

  return (
    <main className="orders-page">
      <h1>Your Orders</h1>
      {loading ? (
        <p className="muted">Loading your orders...</p>
      ) : orders.length === 0 ? (
        <p className="muted">You have not placed any orders yet.</p>
      ) : (
        <div className="orders-stack">
          {orders.map((order) => (
            <div key={order.id} className="order-box">
              <div className="order-head">
                <div>
                  <strong>Order #{order.id.slice(0, 8).toUpperCase()}</strong>
                  <div className="muted-sm">
                    Placed on {new Date(order.createdAt).toLocaleString()}
                  </div>
                </div>
                <div className="order-badges">
                  <span className="badge-paid">
                    {order.paymentMethod || 'UPI'} &bull; {order.paymentStatus || 'PAID'}
                  </span>
                  <span className="badge">{order.status}</span>
                  <strong className="order-total">{formatInr(order.totalAmount)}</strong>
                  {order.status !== 'CANCELLED' && (
                    <button
                      type="button"
                      className="btn-ghost-danger"
                      onClick={() => handleCancelOrder(order.id)}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
              {order.upiTransactionRef && (
                <div className="muted-sm" style={{ marginBottom: '0.5rem' }}>
                  Transaction Ref: {order.upiTransactionRef}
                </div>
              )}
              <ul>
                {order.items.map((item) => (
                  <li key={item.id}>
                    {item.productName} ({item.categorySlug}) &times; {item.quantity} @{' '}
                    {formatInr(item.unitPrice)}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      <section style={{ marginTop: '2rem' }}>
        <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Bell size={20} /> Triggered Email &amp; SMS Notifications
        </h2>
        {notifications.length === 0 ? (
          <p className="muted">No notifications dispatched yet.</p>
        ) : (
          <div className="orders-stack">
            {notifications.map((n) => (
              <div key={n.id} className="order-box" style={{ padding: '0.85rem 1rem' }}>
                <div className="order-head">
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700 }}>
                    {n.channel === 'EMAIL' ? <Mail size={15} /> : <MessageSquare size={15} />}
                    {n.channel} &bull; {n.subject}
                  </span>
                  <span className="badge-paid">{n.status}</span>
                </div>
                <div className="muted-sm">
                  To: {n.channel === 'EMAIL' ? n.recipientEmail : n.recipientPhone} &bull;{' '}
                  {new Date(n.createdAt).toLocaleString()}
                </div>
                <p style={{ margin: '0.35rem 0 0', fontSize: '0.88rem' }}>{n.message}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
