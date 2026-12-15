import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import Modal from '../components/Modal.jsx';
import ProfileHero from '../components/profile/ProfileHero.jsx';
import ProfileSidebar from '../components/profile/ProfileSidebar.jsx';
import OrderHistory from '../components/profile/OrderHistory.jsx';
import OrderDetail from '../components/profile/OrderDetail.jsx';
import TrackOrder from '../components/profile/TrackOrder.jsx';
import AccountSettings from '../components/profile/AccountSettings.jsx';

export default function Profile() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('orders');

  const [filterStatus, setFilterStatus] = useState('all');
  const [filterTime, setFilterTime] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredOrders = orders.filter((order) => {
    if (filterStatus !== 'all' && order.status !== filterStatus) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchRef = order.orderRef?.toLowerCase().includes(q);
      const matchItem = order.lines?.some((item) => item.name.toLowerCase().includes(q));
      if (!matchRef && !matchItem) return false;
    }
    if (filterTime !== 'all') {
      const orderDate = new Date(order.createdAt);
      const now = new Date();
      if (filterTime === '30days') {
        if (now - orderDate > 30 * 24 * 60 * 60 * 1000) return false;
      } else if (filterTime === '6months') {
        if (now - orderDate > 180 * 24 * 60 * 60 * 1000) return false;
      } else if (['2026', '2025', '2024'].includes(filterTime)) {
        if (orderDate.getFullYear() !== Number(filterTime)) return false;
      }
    }
    return true;
  });

  const paidOrders = orders.filter((order) => ['paid', 'partially_refunded'].includes(order.paymentStatus)).length;

  const [page, setPage] = useState(1);
  const itemsPerPage = 5;
  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);
  const paginatedOrders = filteredOrders.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  useEffect(() => {
    setPage(1);
  }, [filterStatus, filterTime, searchQuery]);

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [trackingData, setTrackingData] = useState(null);
  const [trackingError, setTrackingError] = useState('');
  const [trackingRef, setTrackingRef] = useState('');

  const [user, setUser] = useState({ username: '', email: '' });
  const [accountFormData, setAccountFormData] = useState({
    username: '',
    email: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [accountMessage, setAccountMessage] = useState('');
  const [accountError, setAccountError] = useState('');
  const [updatingAccount, setUpdatingAccount] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const meRes = await fetch('/api/customer/me');
        if (meRes.status === 401 || !meRes.ok) {
          if (active) navigate('/login', { replace: true });
          return;
        }
        const userData = await meRes.json();
        if (!userData?.authenticated) {
          if (active) navigate('/login', { replace: true });
          return;
        }

        const ordersRes = await fetch('/api/customer/orders');
        if (ordersRes.status === 401) {
          if (active) navigate('/login', { replace: true });
          return;
        }
        if (!ordersRes.ok) throw new Error('Failed to load order history.');
        const orderData = await ordersRes.json();

        if (!active) return;
        setUser({ username: userData.username || '', email: userData.email || '' });
        setAccountFormData((prev) => ({
          ...prev,
          username: userData.username || '',
          email: userData.email || '',
        }));
        setOrders(
          (orderData.orders || [])
            .map((o) => ({ ...o, status: o.paymentStatus === 'paid' ? o.fulfilmentStatus : o.paymentStatus }))
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        );
        setLoading(false);
      } catch (err) {
        if (!active) return;
        setError(err.message || 'Failed to load profile.');
        setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [navigate]);

  function handleLogout() {
    setLogoutError('');
    setLogoutConfirmOpen(true);
  }

  async function confirmLogout() {
    setLoggingOut(true);
    setLogoutError('');
    try {
      const response = await fetch('/api/customer/logout', { method: 'POST' });
      if (!response.ok) throw new Error('Could not sign out. Please try again.');
      navigate('/');
    } catch (err) {
      setLogoutError(err.message || 'Could not sign out.');
    } finally {
      setLoggingOut(false);
    }
  }

  async function fetchTracking(e) {
    e.preventDefault();
    const ref = trackingRef.trim();
    if (!ref) return;
    setTrackingError('');
    setTrackingData(null);
    try {
      const r = await fetch('/api/tracking/' + encodeURIComponent(ref));
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || 'Tracking lookup failed.');
      setTrackingData(data);
    } catch (err) {
      setTrackingError(err.message);
    }
  }

  async function handleUpdateAccount(e) {
    e.preventDefault();
    setAccountMessage('');
    setAccountError('');
    if (accountFormData.newPassword && accountFormData.newPassword !== accountFormData.confirmPassword) {
      return setAccountError('New passwords do not match.');
    }
    setUpdatingAccount(true);
    try {
      const res = await fetch('/api/customer/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: accountFormData.username,
          email: accountFormData.email,
          currentPassword: accountFormData.currentPassword || undefined,
          newPassword: accountFormData.newPassword || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update profile');
      setAccountMessage('Account settings updated successfully.');
      setUser({ username: data.username, email: data.email });
      setAccountFormData((prev) => ({ ...prev, currentPassword: '', newPassword: '', confirmPassword: '' }));
    } catch (err) {
      setAccountError(err.message);
    } finally {
      setUpdatingAccount(false);
    }
  }

  if (loading) {
    return (
      <div className="mrw-page min-h-screen bg-white text-[#0a0a0a] flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center p-6">
          <div className="flex items-center gap-3 text-[13px] text-[#6e6e6e] font-medium">
            <div className="w-5 h-5 rounded-full border-2 border-[#0a0a0a] border-t-transparent animate-spin" />
            <span>Loading member profile…</span>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="mrw-page min-h-screen bg-white text-[#0a0a0a] flex flex-col selection:bg-[#0e0e0e] selection:text-white">
      <Navbar />

      {orders.some((o) => o.paymentStatus === 'review_required') && (
        <div className="bg-amber-50 border-b border-amber-200 px-6 py-3 text-center text-[13px] text-amber-800">
          A payment was received after its stock reservation ended. Contact support with your order reference for fulfillment or refund review.
        </div>
      )}

      <ProfileHero user={user} orders={orders} paidOrders={paidOrders} />

      <div className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 flex flex-col md:flex-row gap-5 md:gap-8 items-start">
        <ProfileSidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          setSelectedOrder={setSelectedOrder}
          setPage={setPage}
        />

        <main className="flex-1 w-full rounded-[18px] bg-white border border-black/[0.08] p-4 sm:p-7 min-h-[420px]">
          {activeTab === 'orders' ? (
            <div>
              {error && (
                <div className="p-4 rounded-xl bg-red-50 text-red-800 text-[13px] border border-red-200 mb-6">
                  {error}
                </div>
              )}

              {orders.length === 0 ? (
                <div className="p-12 text-center rounded-2xl bg-stone border border-dashed border-ink/15 flex flex-col items-center justify-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-paper border border-ink/10 flex items-center justify-center text-lg font-semibold text-ink">
                    0
                  </div>
                  <h3 className="text-[22px] font-semibold tracking-[-0.02em] text-ink">
                    No orders placed yet
                  </h3>
                  <p className="text-[13px] text-ink-muted max-w-sm">
                    Explore our current kit releases to find your club or national team match shirt.
                  </p>
                  <Link
                    to="/shop"
                    className="mt-2 h-11 px-7 rounded-[54px] bg-ink hover:bg-ink text-bone inline-flex items-center justify-center text-[12px] font-semibold uppercase tracking-[0.08em] transition-colors"
                  >
                    Explore Kits →
                  </Link>
                </div>
              ) : selectedOrder ? (
                <OrderDetail selectedOrder={selectedOrder} setSelectedOrder={setSelectedOrder} />
              ) : (
                <OrderHistory
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
                  filterStatus={filterStatus}
                  setFilterStatus={setFilterStatus}
                  filterTime={filterTime}
                  setFilterTime={setFilterTime}
                  filteredOrders={filteredOrders}
                  paginatedOrders={paginatedOrders}
                  page={page}
                  setPage={setPage}
                  totalPages={totalPages}
                  setSelectedOrder={setSelectedOrder}
                />
              )}
            </div>
          ) : activeTab === 'track' ? (
            <TrackOrder
              trackingRef={trackingRef}
              setTrackingRef={setTrackingRef}
              trackingData={trackingData}
              trackingError={trackingError}
              fetchTracking={fetchTracking}
            />
          ) : (
            <AccountSettings
              accountFormData={accountFormData}
              setAccountFormData={setAccountFormData}
              accountMessage={accountMessage}
              accountError={accountError}
              updatingAccount={updatingAccount}
              handleUpdateAccount={handleUpdateAccount}
            />
          )}
        </main>
      </div>

      <Footer />

      {logoutConfirmOpen && (
        <Modal
          label="Confirm logout"
          className="w-[min(420px,92vw)] p-7 sm:p-8 text-center"
          onClose={() => {
            if (!loggingOut) setLogoutConfirmOpen(false);
          }}
        >
          <span className="text-xs uppercase tracking-[0.14em] text-ink-muted font-semibold">
            Member Session
          </span>
          <h2 className="text-[24px] font-semibold tracking-[-0.03em] text-ink mt-1">
            Sign out of Kitverse?
          </h2>
          <p className="text-[13px] text-ink-muted leading-relaxed mt-2 mb-5">
            Your orders and saved addresses remain preserved for your next visit.
          </p>
          {logoutError && (
            <div className="p-3 mb-4 rounded-xl bg-red-50 text-red-800 text-[13px] border border-red-200">
              {logoutError}
            </div>
          )}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              disabled={loggingOut}
              onClick={() => setLogoutConfirmOpen(false)}
              className="w-full sm:flex-1 h-11 min-h-[44px] rounded-full border border-black/15 text-[12px] font-semibold uppercase tracking-[0.06em] text-[#0a0a0a] hover:bg-[#f5f5f3] transition-colors cursor-pointer"
            >
              Stay Signed In
            </button>
            <button
              type="button"
              disabled={loggingOut}
              onClick={confirmLogout}
              className="w-full sm:flex-1 h-11 min-h-[44px] rounded-full bg-[#0e0e0e] hover:bg-[#e83a00] text-white text-[12px] font-semibold uppercase tracking-[0.06em] transition-colors disabled:opacity-40 cursor-pointer"
            >
              {loggingOut ? 'Signing Out…' : 'Log Out'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
