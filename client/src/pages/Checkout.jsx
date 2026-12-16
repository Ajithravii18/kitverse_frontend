import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import useBag from '../useBag.js';
import { changeQuantity } from '../../../shared/inventory.js';
import { statesForPincode, isPincodeMatchingState } from '../../../shared/pincode.js';
import { money } from '../format.js';
import CheckoutForm from '../components/checkout/CheckoutForm.jsx';
import OrderSummary from '../components/checkout/OrderSummary.jsx';
import Confirmation from '../components/checkout/Confirmation.jsx';

let razorpayScriptPromise = null;

function loadRazorpayScript() {
  if (window.Razorpay) return Promise.resolve();
  if (razorpayScriptPromise) return razorpayScriptPromise;
  razorpayScriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
    if (existing) {
      existing.addEventListener('load', resolve, { once: true });
      existing.addEventListener('error', () => {
        razorpayScriptPromise = null;
        reject(new Error('The secure payment window could not be loaded. Please try again.'));
      }, { once: true });
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = resolve;
    script.onerror = () => {
      razorpayScriptPromise = null;
      reject(new Error('The secure payment window could not be loaded. Please try again.'));
    };
    document.body.appendChild(script);
  });
  return razorpayScriptPromise;
}

export default function Checkout() {
  const { cart, setCart, restore } = useBag();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    country: 'India',
    streetAddress: '',
    apartment: '',
    city: '',
    state: '',
    postcode: '',
    phone: '',
    altPhone: '',
    email: '',
    notes: '',
  });

  const [authenticated, setAuthenticated] = useState(false);
  const [products, setProducts] = useState([]);
  const [initializing, setInitializing] = useState(true);
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState(null);
  const [error, setError] = useState('');
  const [discountCode, setDiscountCode] = useState('');
  const [discountResult, setDiscountResult] = useState(null);
  const [discountError, setDiscountError] = useState('');
  const [applyingDiscount, setApplyingDiscount] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [checkoutEnabled, setCheckoutEnabled] = useState(false);
  const [pendingOrder, setPendingOrder] = useState(null);
  const [shippingMethod, setShippingMethod] = useState('standard');
  const [shippingOptions, setShippingOptions] = useState([]);
  const [shippingZone, setShippingZone] = useState('');
  const [shippingCheckError, setShippingCheckError] = useState('');
  const [checkingShipping, setCheckingShipping] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('prepaid');
  const [codAvailable, setCodAvailable] = useState(true);
  const [codFeeOption, setCodFeeOption] = useState(4900);
  const navigate = useNavigate();

  useEffect(() => {
    setInitializing(true);
    setLoadError(false);
    setError('');
    Promise.all([
      fetch('/api/customer/me')
        .then((r) => (r.ok ? r.json() : { authenticated: false }))
        .catch(() => ({ authenticated: false })),
      fetch('/api/products').then(async (r) => {
        if (!r.ok) throw new Error('Catalogue unavailable');
        return r.json();
      }),
    ])
      .then(async ([authData, prodData]) => {
        setAuthenticated(Boolean(authData.authenticated));
        setCheckoutEnabled(Boolean(prodData.checkoutEnabled));
        setProducts(prodData.products || []);
        restore(prodData.products || []);
        if (authData.email) {
          setFormData((prev) => (prev.email ? prev : { ...prev, email: authData.email }));
        }
        if (authData.savedAddresses && authData.savedAddresses.length > 0) {
          setSavedAddresses(authData.savedAddresses);
        }
        try {
          const saved = JSON.parse(sessionStorage.getItem('kitverse:pending-order') || 'null');
          if (saved?.orderRef && authData.authenticated) {
            const response = await fetch('/api/orders/' + encodeURIComponent(saved.orderRef));
            if (response.ok) {
              const order = await response.json();
              if (['paid', 'review_required', 'partially_refunded', 'refunded'].includes(order.paymentStatus)) {
                setConfirmation({ ...order, confirmedAt: new Date().toISOString() });
                setCart([]);
                sessionStorage.removeItem('kitverse:pending-order');
              } else if (order.paymentStatus === 'pending') setPendingOrder(order);
              else sessionStorage.removeItem('kitverse:pending-order');
            }
          }
        } catch {}
        setInitializing(false);
      })
      .catch(() => {
        setError('Failed to load checkout data');
        setLoadError(true);
        setInitializing(false);
      });
  }, [retry]);

  const subtotal = cart.reduce((n, x) => n + x.price * x.qty, 0);

  useEffect(() => {
    const pin = String(formData.postcode || '').trim();
    if (pin.length < 6) {
      setShippingOptions([]);
      setShippingZone('');
      setShippingCheckError('');
      setCheckingShipping(false);
      return;
    }
    if (!/^[1-9][0-9]{5}$/.test(pin)) {
      setShippingOptions([]);
      setShippingZone('');
      setShippingCheckError('Enter a valid 6-digit Indian pincode.');
      setCheckingShipping(false);
      return;
    }
    const expectedStates = statesForPincode(pin);
    if (!formData.state && expectedStates.length > 0) {
      setFormData((prev) => (prev.state ? prev : { ...prev, state: expectedStates[0] }));
    } else if (formData.state && !isPincodeMatchingState(pin, formData.state)) {
      setShippingOptions([]);
      setShippingZone('');
      setCodAvailable(false);
      setShippingCheckError(`Pincode ${pin} belongs to ${expectedStates.join(' / ')}, not ${formData.state}.`);
      setCheckingShipping(false);
      return;
    }
    const controller = new AbortController();
    setCheckingShipping(true);
    fetch(`/api/shipping/serviceability?postcode=${encodeURIComponent(pin)}&subtotal=${subtotal}`, {
      signal: controller.signal,
    })
      .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
      .then(({ ok, d }) => {
        if (!ok || !d.serviceable) {
          setShippingOptions([]);
          setShippingZone('');
          setCodAvailable(false);
          setShippingCheckError(d.error || 'Pincode not serviceable.');
        } else {
          setShippingOptions(d.options || []);
          setShippingZone(d.zone || '');
          const isCodOk = d.codAvailable !== false;
          setCodAvailable(isCodOk);
          setCodFeeOption(d.codFee || 4900);
          if (!isCodOk && paymentMethod === 'cod') setPaymentMethod('prepaid');
          setShippingCheckError('');
        }
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setShippingCheckError('Could not verify pincode.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setCheckingShipping(false);
      });
    return () => controller.abort();
  }, [formData.postcode, formData.state, subtotal]);

  const selectedShippingOption = shippingOptions.find((o) => o.id === shippingMethod) || shippingOptions[0] || null;
  const shipping = selectedShippingOption ? selectedShippingOption.fee : null;
  const total = subtotal;

  const handleApplyDiscount = async () => {
    if (!discountCode.trim()) return;
    setApplyingDiscount(true);
    setDiscountError('');
    setDiscountResult(null);
    try {
      const res = await fetch('/api/checkout/validate-discount', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: discountCode,
          items: cart.map(({ slug, size, qty }) => ({ slug, size, qty })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Invalid code');
      setDiscountResult(data);
    } catch (err) {
      setDiscountError(err.message);
    } finally {
      setApplyingDiscount(false);
    }
  };

  const handleRemoveDiscount = () => {
    setDiscountResult(null);
    setDiscountCode('');
    setDiscountError('');
  };

  const discountAmount = discountResult ? discountResult.discountAmount : 0;
  const codFee = paymentMethod === 'cod' ? codFeeOption : 0;
  const finalTotal = Math.max(0, subtotal - discountAmount) + (shipping ?? 0) + codFee;

  async function confirmPayment(orderRef, paymentDetails, orderTotal) {
    const response = await fetch('/api/orders/verify-payment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderRef, ...paymentDetails }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'Payment verification is still processing.');
    setCart([]);
    setPendingOrder(null);
    try {
      sessionStorage.removeItem('kitverse:checkout-draft');
      sessionStorage.removeItem('kitverse:pending-order');
      sessionStorage.removeItem('kitverse:checkout-key');
    } catch {}
    setConfirmation({
      orderRef: data.orderRef,
      paymentId: paymentDetails.razorpay_payment_id,
      total: data.total ?? orderTotal,
      paymentStatus: data.paymentStatus,
      fulfilmentStatus: data.fulfilmentStatus,
      confirmedAt: new Date().toISOString(),
    });
  }

  async function retryPaymentVerification() {
    if (!confirmation?.paymentDetails) return;
    const pending = confirmation;
    setConfirmation({ ...pending, status: 'verifying', error: '' });
    setSubmitting(true);
    try {
      await confirmPayment(pending.orderRef, pending.paymentDetails, pending.total);
    } catch (verificationError) {
      setConfirmation({ ...pending, status: 'verification_pending', error: verificationError.message });
    } finally {
      setSubmitting(false);
    }
  }

  async function launchPayment(data) {
    await loadRazorpayScript();
    const razorpay = new window.Razorpay({
      key: data.razorpayKeyId,
      order_id: data.paymentIntentId,
      name: 'KITVERSE',
      description: 'Order ' + data.orderRef,
      handler: async (paymentDetails) => {
        const pending = {
          orderRef: data.orderRef,
          paymentId: paymentDetails.razorpay_payment_id,
          paymentDetails,
          total: data.total,
          status: 'verifying',
        };
        setConfirmation(pending);
        try {
          await confirmPayment(data.orderRef, paymentDetails, data.total);
        } catch (err) {
          setConfirmation({ ...pending, status: 'verification_pending', error: err.message });
        } finally {
          setSubmitting(false);
        }
      },
      modal: { ondismiss: () => setSubmitting(false) },
      prefill: {
        name: `${formData.firstName} ${formData.lastName}`.trim(),
        email: formData.email,
        contact: `+91${String(formData.phone || '').replace(/\D/g, '').slice(-10)}`,
      },
      theme: { color: '#0e0e0e' },
    });
    razorpay.on('payment.failed', (event) => {
      setError(event.error?.description || 'Payment failed. You can retry the same order.');
      setSubmitting(false);
    });
    razorpay.open();
  }

  async function resumePayment() {
    setSubmitting(true);
    setError('');
    try {
      await launchPayment(pendingOrder);
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  async function cancelPending() {
    setSubmitting(true);
    setError('');
    try {
      const response = await fetch('/api/orders/' + encodeURIComponent(pendingOrder.orderRef) + '/cancel', {
        method: 'POST',
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not cancel.');
      try {
        sessionStorage.removeItem('kitverse:pending-order');
        sessionStorage.removeItem('kitverse:checkout-key');
      } catch {}
      setPendingOrder(null);
      setRetry((n) => n + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function submit(event) {
    event.preventDefault();
    if (submitting || !cart.length) return;
    if (!authenticated) {
      requireLogin();
      return;
    }
    if (!formData.firstName.trim() || !formData.lastName.trim()) {
      setError('Please enter your first and last name.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (!/^[6-9][0-9]{9}$/.test(String(formData.phone || '').trim())) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(formData.email || '').trim())) {
      setError('Please enter a valid email address.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (!formData.streetAddress.trim() || !formData.city.trim() || !formData.state.trim()) {
      setError('Please complete your street address, city, and state.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (shippingCheckError || shipping === null) {
      setError(shippingCheckError || 'Please enter a valid 6-digit serviceable pincode.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (!isPincodeMatchingState(formData.postcode, formData.state)) {
      const expected = statesForPincode(formData.postcode);
      setError(`Pincode ${formData.postcode} belongs to ${expected.join(' / ')}, not ${formData.state}.`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (paymentMethod !== 'cod' && !checkoutEnabled) {
      setError('Online payments are unavailable. You can choose Cash on Delivery or try again later.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      if (paymentMethod !== 'cod') await loadRazorpayScript();
      const fingerprint = JSON.stringify({
        customer: formData,
        shippingMethod,
        paymentMethod,
        items: cart.map(({ slug, size, qty }) => ({ slug, size, qty })),
      });
      let retryKey;
      try {
        const saved = JSON.parse(sessionStorage.getItem('kitverse:checkout-key') || 'null');
        if (saved?.fingerprint === fingerprint) retryKey = saved.key;
      } catch {}
      retryKey ||=
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : Date.now().toString(36) + '-' + Math.random().toString(36).substring(2);
      try {
        sessionStorage.setItem('kitverse:checkout-key', JSON.stringify({ fingerprint, key: retryKey }));
      } catch {}
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': retryKey },
        body: JSON.stringify({
          customer: formData,
          items: cart,
          shippingMethod,
          paymentMethod,
          discountCode: discountResult ? discountResult.code : undefined,
        }),
      });
      const data = await response.json();
      if (response.status === 401) {
        requireLogin();
        return;
      }
      if (!response.ok) throw new Error(data.error || 'Could not prepare checkout.');

      if (paymentMethod === 'cod' || data.paymentMethod === 'cod') {
        setCart([]);
        setPendingOrder(null);
        try {
          sessionStorage.removeItem('kitverse:checkout-draft');
          sessionStorage.removeItem('kitverse:pending-order');
          sessionStorage.removeItem('kitverse:checkout-key');
        } catch {}
        setConfirmation({
          orderRef: data.orderRef,
          paymentMethod: 'cod',
          paymentStatus: data.paymentStatus || 'cod_pending',
          total: data.total,
          confirmedAt: new Date().toISOString(),
        });
        setSubmitting(false);
        return;
      }

      setPendingOrder(data);
      try {
        sessionStorage.setItem('kitverse:pending-order', JSON.stringify({ orderRef: data.orderRef }));
      } catch {}
      await launchPayment(data);
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  function requireLogin() {
    try {
      sessionStorage.setItem('kitverse:checkout-draft', JSON.stringify(formData));
    } catch {}
    navigate('/login?redirect=/checkout');
  }

  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem('kitverse:checkout-draft') || 'null');
      if (saved && typeof saved === 'object') {
        setFormData((current) =>
          Object.fromEntries(
            Object.entries(current).map(([key, value]) => [key, typeof saved[key] === 'string' ? saved[key] : value])
          )
        );
      }
    } catch {}
  }, []);

  function updateQuantity(key, delta) {
    try {
      setCart(changeQuantity(cart, key, delta, products));
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  const handleUpdate = (field, value) => setFormData((prev) => ({ ...prev, [field]: value }));

  if (initializing) {
    return (
      <div className="min-h-screen bg-paper text-ink flex flex-col items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-7 h-7 rounded-full border-2 border-ink border-t-transparent animate-spin" />
          <span className="text-[13px] text-ink-muted font-medium">Initializing secure checkout…</span>
        </div>
      </div>
    );
  }

  if (confirmation) {
    return (
      <Confirmation
        confirmation={confirmation}
        submitting={submitting}
        retryPaymentVerification={retryPaymentVerification}
      />
    );
  }

  if (loadError) {
    return (
      <div className="min-h-screen bg-stone text-ink flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-paper rounded-2xl border border-ink/10 p-8 text-center flex flex-col items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-red-50 text-red-800 font-semibold text-lg flex items-center justify-center">
              !
            </div>
            <h2 className="text-[24px] font-semibold tracking-[-0.03em] text-ink">Checkout Unavailable</h2>
            <p className="text-[14px] text-ink-muted" role="alert">
              {error || 'Failed to load checkout data.'}
            </p>
            <button
              type="button"
              onClick={() => setRetry((n) => n + 1)}
              className="h-11 px-6 rounded-[54px] bg-ink hover:bg-ink text-bone text-[12px] font-semibold uppercase tracking-[0.08em] cursor-pointer"
            >
              Retry Checkout ↗
            </button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (pendingOrder) {
    return (
      <div className="min-h-screen bg-stone text-ink flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-paper rounded-2xl border border-ink/10 p-8 flex flex-col gap-5 shadow-sm">
            <span className="inline-flex self-start items-center px-3 py-1 rounded-full bg-stone border border-ink/[0.08] text-xs uppercase tracking-[0.14em] text-ink-muted font-semibold">
              Pending Reservation
            </span>
            <h1 className="text-[28px] font-semibold tracking-[-0.03em] text-ink leading-tight">
              Resume your order
            </h1>
            <div className="bg-stone rounded-xl p-4 border border-ink/[0.08] flex justify-between items-center text-[14px]">
              <span>
                Order: <strong className="font-semibold tabular-nums">{pendingOrder.orderRef}</strong>
              </span>
              <span className="font-semibold tabular-nums">{money(pendingOrder.total)}</span>
            </div>
            <p className="text-[13px] text-ink-muted leading-relaxed">
              Your order reservation is waiting. Complete your payment without re-adding items to your bag.
            </p>
            {error && (
              <div className="p-3 rounded-xl bg-red-50 text-red-800 text-[13px] border border-red-200" role="alert">
                {error}
              </div>
            )}
            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button
                type="button"
                disabled={submitting}
                onClick={resumePayment}
                className="flex-1 h-12 rounded-[54px] bg-ink hover:bg-ink text-bone text-[12px] font-semibold uppercase tracking-[0.08em] transition-colors disabled:opacity-40 cursor-pointer"
              >
                {submitting ? 'Processing…' : 'Resume Payment →'}
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={cancelPending}
                className="h-12 px-5 rounded-[54px] border border-ink/20 text-[12px] font-semibold uppercase tracking-[0.06em] text-ink hover:bg-stone transition-colors cursor-pointer"
              >
                Cancel Order
              </button>
            </div>
            <Link to="/profile" className="text-[13px] text-center text-ink-muted hover:text-ink underline underline-offset-4">
              View order history in account →
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-stone text-ink flex flex-col">
        <Navbar />
        <main className="flex-1 flex flex-col items-center justify-center p-8 text-center max-w-md mx-auto">
          <div className="w-16 h-16 rounded-full bg-paper border border-ink/10 flex items-center justify-center text-ink mb-5 text-xl font-semibold">
            0
          </div>
          <h2 className="text-[32px] font-semibold tracking-[-0.04em] text-ink mb-2 leading-tight">
            Your bag is empty
          </h2>
          <p className="text-[14px] text-ink-muted mb-6 leading-relaxed">
            Browse the live archive to select your matchday kit, shorts, or retro piece before checking out.
          </p>
          <Link
            to="/shop"
            className="h-12 px-8 rounded-[54px] bg-ink hover:bg-ink text-bone inline-flex items-center justify-center text-[13px] font-semibold uppercase tracking-[0.08em] transition-colors"
          >
            Explore the Archive →
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="mrw-page min-h-screen bg-[#fffffb] text-[#0a0a0a] flex flex-col selection:bg-[#0e0e0e] selection:text-white">
      <Navbar />

      <main className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-3 sm:py-5 flex flex-col gap-4 lg:justify-center">
        <header className="shrink-0 flex flex-wrap items-end justify-between gap-3 border-b border-black/[0.1] pb-2.5">
          <div>
            <div className="flex items-center gap-2 text-[10.5px] font-medium uppercase tracking-[0.08em] text-[#6e6e6e] mb-0.5">
              <Link to="/shop" className="hover:text-[#0a0a0a] transition-colors">
                ← Back to Shop
              </Link>
              <span>/</span>
              <span>Single-Page Checkout</span>
            </div>
            <h1 className="font-display text-[26px] sm:text-[32px] font-medium leading-[0.95] tracking-[-0.04em] text-[#0a0a0a]">
              Checkout.
            </h1>
          </div>
          <p className="text-[12.5px] text-[#6e6e6e]">
            Contact, address, delivery speed, and payment on one screen.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
          <div className="lg:col-span-7 w-full">
            <CheckoutForm
              authenticated={authenticated}
              requireLogin={requireLogin}
              error={error}
              savedAddresses={savedAddresses}
              formData={formData}
              setFormData={setFormData}
              handleUpdate={handleUpdate}
              submit={submit}
              checkingShipping={checkingShipping}
              shippingOptions={shippingOptions}
              shippingMethod={shippingMethod}
              setShippingMethod={setShippingMethod}
              shippingZone={shippingZone}
              shippingCheckError={shippingCheckError}
              paymentMethod={paymentMethod}
              setPaymentMethod={setPaymentMethod}
              codAvailable={codAvailable}
              codFeeOption={codFeeOption}
              checkoutEnabled={checkoutEnabled}
            />
          </div>

          <OrderSummary
            cart={cart}
            setCart={setCart}
            products={products}
            submitting={submitting}
            updateQuantity={updateQuantity}
            subtotal={subtotal}
            shipping={shipping}
            shippingCheckError={shippingCheckError}
            paymentMethod={paymentMethod}
            codFee={codFee}
            finalTotal={finalTotal}
            discountCode={discountCode}
            setDiscountCode={setDiscountCode}
            discountResult={discountResult}
            discountError={discountError}
            applyingDiscount={applyingDiscount}
            handleApplyDiscount={handleApplyDiscount}
            handleRemoveDiscount={handleRemoveDiscount}
            authenticated={authenticated}
            requireLogin={requireLogin}
          />
        </div>
      </main>

      <div className="lg:hidden">
        <Footer />
      </div>
    </div>
  );
}
