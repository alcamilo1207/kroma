import React, { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, LogOut, Search, ShieldCheck, User, X } from 'lucide-react';
import {
  CurrencyOption,
  formatPrice,
  FREE_SHIPPING_THRESHOLD_COP,
  POLICY_CONTENT,
  STANDARD_SHIPPING_COP,
} from '../data/brand';
import { authenticateUser, signUpCustomer, UserSession } from '../data/adminAuth';
import { Product } from '../data/products';
import { CartItem } from './CartDrawer';
import { KromaCircleEmblem } from './BrandMarks';

/* ============================================================================
   SEARCH DRAWER
   ============================================================================ */
export const SearchDrawer: React.FC<{
  open: boolean;
  products: Product[];
  currency: CurrencyOption;
  onClose: () => void;
  onSelectProduct: (product: Product, swatchId: string) => void;
}> = ({ open, products, currency, onClose, onSelectProduct }) => {
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products.slice(0, 6);
    return products.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.collection.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }, [query, products]);

  if (!open) return null;

  return (
    <div
      className="drawer-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Search KROMA catalog"
    >
      <div
        className="drawer-panel drawer-panel--wide"
        style={{ backgroundColor: '#000000', color: '#ffffff', borderLeft: '1px solid rgba(255,255,255,0.14)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="drawer-header" style={{ borderBottomColor: 'rgba(255,255,255,0.14)' }}>
          <span className="drawer-title" style={{ fontSize: 22 }}>
            SEARCH
          </span>
          <button
            type="button"
            className="drawer-close"
            onClick={onClose}
            aria-label="Close search"
          >
            <X size={20} />
          </button>
        </div>

        <div className="drawer-body">
          <div style={{ position: 'relative', marginBottom: 22 }}>
            <Search
              size={16}
              style={{
                position: 'absolute',
                left: 14,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'rgba(255,255,255,0.55)',
              }}
            />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search compression, hoodie, jersey, wristband..."
              style={{
                width: '100%',
                height: 44,
                paddingLeft: 40,
                paddingRight: 14,
                backgroundColor: '#111114',
                border: '1px solid rgba(255,255,255,0.22)',
                color: '#ffffff',
                fontSize: 13.5,
                outline: 'none',
              }}
            />
          </div>

          <div
            style={{
              fontFamily: 'var(--font-label)',
              fontSize: 10.5,
              fontWeight: 700,
              textTransform: 'uppercase',
              color: 'rgba(255,255,255,0.55)',
              marginBottom: 14,
            }}
          >
            {query.trim() ? `${results.length} RESULTS` : 'TRENDING DROPS'}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {results.map((product) => {
              const firstSwatch = product.swatches[0];
              return (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => {
                    onSelectProduct(product, firstSwatch.id);
                    onClose();
                  }}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '58px 1fr auto',
                    alignItems: 'center',
                    gap: 14,
                    textAlign: 'left',
                    padding: '8px 0',
                    borderBottom: '1px solid rgba(255,255,255,0.08)',
                  }}
                >
                  <div
                    style={{
                      width: 58,
                      height: 76,
                      backgroundColor: '#000000',
                      overflow: 'hidden',
                    }}
                  >
                    <img
                      src={firstSwatch.image}
                      alt={product.title}
                      style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                    />
                  </div>
                  <div>
                    <div
                      style={{
                        fontFamily: 'var(--font-heading)',
                        fontWeight: 700,
                        fontStyle: 'italic',
                        fontSize: 13.5,
                        textTransform: 'uppercase',
                        color: '#ffffff',
                      }}
                    >
                      {product.title}
                    </div>
                    <div
                      style={{
                        fontFamily: 'var(--font-label)',
                        fontSize: 10,
                        color: 'rgba(255,255,255,0.5)',
                        marginTop: 4,
                        textTransform: 'uppercase',
                      }}
                    >
                      {product.collection}
                      {product.soldOut ? ' · SOLD OUT' : ''}
                    </div>
                  </div>
                  <div style={{ fontSize: 13, color: '#ffffff' }}>
                    {formatPrice(product.priceCop, currency)}
                  </div>
                </button>
              );
            })}
            {results.length === 0 && (
              <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: 13 }}>
                No archive items matched "{query}".
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   UNIFIED 2-STEP ACCOUNT LOGIN MODAL (Email -> Password; Auto-detects Admin)
   ============================================================================ */
export const AccountModal: React.FC<{
  open: boolean;
  userSession: UserSession | null;
  onClose: () => void;
  onLoginSuccess: (session: UserSession) => void;
  onLogout: () => void;
  onOpenAdminPanel: () => void;
}> = ({
  open,
  userSession,
  onClose,
  onLoginSuccess,
  onLogout,
  onOpenAdminPanel,
}) => {
  const [step, setStep] = useState<'email' | 'password'>('email');
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    if (open) {
      setStep('email');
      setIsRegisterMode(false);
      setPassword('');
      setError(null);
      setInfoMessage(null);
      setSubmitting(false);
    }
  }, [open]);

  if (!open) return null;

  const handleContinueEmail = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim();
    if (!cleaned || !cleaned.includes('@')) {
      setError('Ingresa un correo electrónico válido.');
      return;
    }
    setError(null);
    setInfoMessage(null);
    setStep('password');
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setInfoMessage(null);

    try {
      if (isRegisterMode) {
        const res = await signUpCustomer(email, password);
        if (res.error) {
          setError(res.error);
          return;
        }
        if (res.needsConfirmation) {
          setInfoMessage(
            'Cuenta creada. Revisa tu correo electrónico para confirmar tu cuenta e iniciar sesión.'
          );
          setIsRegisterMode(false);
          setPassword('');
          return;
        }
        if (res.session) {
          setPassword('');
          setStep('email');
          onLoginSuccess(res.session);
        }
        return;
      }

      const result = await authenticateUser(email, password);
      if (result.error || !result.session) {
        setError(result.error || 'No se pudo iniciar sesión.');
        return;
      }
      setPassword('');
      setStep('email');
      onLoginSuccess(result.session);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="drawer-backdrop drawer-backdrop--center"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="KROMA Account"
    >
      <div className="modal-card modal-card--dark" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 22,
          }}
        >
          <KromaCircleEmblem color="#ffffff" size={136} />
          <button
            type="button"
            className="drawer-close"
            onClick={onClose}
            aria-label="Close account modal"
          >
            <X size={20} />
          </button>
        </div>

        {userSession ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="admin-session-badge">
              {userSession.role === 'admin' ? (
                <ShieldCheck size={18} color="#e1ff00" />
              ) : (
                <User size={18} color="#ffffff" />
              )}
              <div>
                <div style={{ fontWeight: 700, fontSize: 13 }}>
                  {userSession.role === 'admin' ? 'CUENTA ADMINISTRADOR' : 'SESIÓN INICIADA'}
                </div>
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.68)' }}>
                  {userSession.email}
                </div>
              </div>
            </div>

            {userSession.role === 'admin' && (
              <button
                type="button"
                className="pdp-atc-btn"
                style={{ backgroundColor: '#ffffff', color: '#000000' }}
                onClick={() => {
                  onClose();
                  onOpenAdminPanel();
                }}
              >
                ABRIR GESTIÓN DE TIENDA
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                onLogout();
                onClose();
              }}
              style={{
                height: 42,
                borderRadius: 30,
                border: '1px solid rgba(255,255,255,0.28)',
                color: '#ffffff',
                fontFamily: 'var(--font-label)',
                fontSize: 11,
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
              }}
            >
              <LogOut size={14} />
              <span>CERRAR SESIÓN</span>
            </button>
          </div>
        ) : step === 'email' ? (
          <form
            onSubmit={handleContinueEmail}
            style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
          >
            <h2
              style={{
                fontFamily: 'var(--font-heading)',
                fontWeight: 700,
                fontStyle: 'italic',
                fontSize: 22,
                textTransform: 'uppercase',
              }}
            >
              INICIAR SESIÓN
            </h2>
            <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.68)', lineHeight: 1.55 }}>
              Ingresa tu correo electrónico para continuar a tu cuenta KROMA.
            </p>

            {error && (
              <div
                role="alert"
                style={{
                  padding: '9px 12px',
                  backgroundColor: 'rgba(208, 46, 46, 0.18)',
                  border: '1px solid #d02e2e',
                  color: '#fca5a5',
                  fontSize: 12.5,
                }}
              >
                {error}
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label
                htmlFor="kroma-login-email"
                style={{
                  fontFamily: 'var(--font-label)',
                  fontSize: 10.5,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                }}
              >
                CORREO ELECTRÓNICO
              </label>
              <input
                id="kroma-login-email"
                type="email"
                required
                autoFocus
                className="modal-input"
                placeholder="correo@ejemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="pdp-atc-btn"
              style={{ backgroundColor: '#ffffff', color: '#000000', marginTop: 4 }}
            >
              CONTINUAR
            </button>
          </form>
        ) : (
          <form
            onSubmit={handlePasswordSubmit}
            style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
          >
            <button
              type="button"
              onClick={() => {
                setStep('email');
                setPassword('');
                setError(null);
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 12,
                color: 'rgba(255,255,255,0.68)',
                width: 'fit-content',
              }}
            >
              <ArrowLeft size={13} />
              <span>{email.trim()}</span>
            </button>

            <h2
              style={{
                fontFamily: 'var(--font-heading)',
                fontWeight: 700,
                fontStyle: 'italic',
                fontSize: 22,
                textTransform: 'uppercase',
              }}
            >
              {isRegisterMode ? 'CREA TU CONTRASEÑA' : 'INGRESA TU CONTRASEÑA'}
            </h2>

            {infoMessage && (
              <div
                role="status"
                style={{
                  padding: '9px 12px',
                  backgroundColor: 'rgba(225, 255, 0, 0.12)',
                  border: '1px solid #e1ff00',
                  color: '#e1ff00',
                  fontSize: 12.5,
                }}
              >
                {infoMessage}
              </div>
            )}

            {error && (
              <div
                role="alert"
                style={{
                  padding: '9px 12px',
                  backgroundColor: 'rgba(208, 46, 46, 0.18)',
                  border: '1px solid #d02e2e',
                  color: '#fca5a5',
                  fontSize: 12.5,
                }}
              >
                {error}
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label
                htmlFor="kroma-login-password"
                style={{
                  fontFamily: 'var(--font-label)',
                  fontSize: 10.5,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                }}
              >
                CONTRASEÑA
              </label>
              <input
                id="kroma-login-password"
                type="password"
                required
                autoFocus
                minLength={6}
                className="modal-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="pdp-atc-btn"
              style={{ backgroundColor: '#ffffff', color: '#000000', marginTop: 4 }}
            >
              {submitting
                ? 'VERIFICANDO...'
                : isRegisterMode
                  ? 'CREAR CUENTA'
                  : 'INICIAR SESIÓN'}
            </button>

            <button
              type="button"
              onClick={() => {
                setIsRegisterMode((prev) => !prev);
                setError(null);
                setInfoMessage(null);
              }}
              style={{
                fontSize: 12,
                color: 'rgba(255,255,255,0.62)',
                textDecoration: 'underline',
                textUnderlineOffset: 3,
                marginTop: 2,
              }}
            >
              {isRegisterMode
                ? 'Ya tengo cuenta · Iniciar sesión'
                : '¿Nuevo en KROMA? Crear cuenta con este correo'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
   POLICY MODAL
   ============================================================================ */
export const PolicyModal: React.FC<{
  policyKey: string | null;
  onClose: () => void;
}> = ({ policyKey, onClose }) => {
  if (!policyKey) return null;
  const content = POLICY_CONTENT[policyKey];
  if (!content) return null;

  return (
    <div
      className="drawer-backdrop drawer-backdrop--center"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={content.title}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 18,
          }}
        >
          <h2
            style={{
              fontFamily: 'var(--font-heading)',
              fontWeight: 700,
              fontStyle: 'italic',
              fontSize: 22,
              textTransform: 'uppercase',
            }}
          >
            {content.title}
          </h2>
          <button
            type="button"
            className="drawer-close"
            onClick={onClose}
            aria-label="Close policy dialog"
          >
            <X size={20} />
          </button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 13.5, lineHeight: 1.65, color: '#222222' }}>
          {content.body.map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   EXPRESS CHECKOUT MODAL
   ============================================================================ */
export const CheckoutModal: React.FC<{
  open: boolean;
  items: CartItem[];
  currency: CurrencyOption;
  onClose: () => void;
  onOrderComplete: () => void;
}> = ({ open, items, currency, onClose, onOrderComplete }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [orderRef, setOrderRef] = useState<string | null>(null);

  if (!open) return null;

  const subtotalCop = items.reduce((sum, item) => sum + item.priceCop * item.quantity, 0);
  const shippingCop = subtotalCop >= FREE_SHIPPING_THRESHOLD_COP ? 0 : STANDARD_SHIPPING_COP;
  const totalCop = subtotalCop + shippingCop;

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const randomCode = `KRM-${Math.floor(100000 + Math.random() * 900000)}`;
    setOrderRef(randomCode);
    onOrderComplete();
  };

  return (
    <div
      className="drawer-backdrop drawer-backdrop--center"
      onClick={() => {
        setOrderRef(null);
        onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="KROMA Express Checkout"
    >
      <div
        className="modal-card"
        style={{ maxWidth: 520 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 20,
          }}
        >
          <span
            style={{
              fontFamily: 'var(--font-heading)',
              fontWeight: 700,
              fontStyle: 'italic',
              fontSize: 22,
              textTransform: 'uppercase',
            }}
          >
            {orderRef ? 'ORDER CONFIRMED' : 'KROMA CHECKOUT'}
          </span>
          <button
            type="button"
            className="drawer-close"
            onClick={() => {
              setOrderRef(null);
              onClose();
            }}
            aria-label="Close checkout"
          >
            <X size={20} />
          </button>
        </div>

        {orderRef ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, padding: '8px 0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#000000' }}>
              <CheckCircle2 size={24} />
              <span
                style={{
                  fontFamily: 'var(--font-label)',
                  fontSize: 12,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                }}
              >
                REFERENCE #{orderRef}
              </span>
            </div>
            <p style={{ fontSize: 13.5, lineHeight: 1.6, color: '#333333' }}>
              Thank you, <strong>{name || 'Client'}</strong>. Your KROMA order has been reserved
              and a confirmation receipt has been dispatched to{' '}
              <strong>{email || 'your email'}</strong>.
            </p>
            <button
              type="button"
              className="pdp-atc-btn"
              onClick={() => {
                setOrderRef(null);
                onClose();
              }}
            >
              RETURN TO STORE
            </button>
          </div>
        ) : (
          <form onSubmit={handlePlaceOrder} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div
              style={{
                backgroundColor: '#f7f7f7',
                padding: 14,
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
                fontSize: 13,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Items ({items.reduce((s, i) => s + i.quantity, 0)})</span>
                <span>{formatPrice(subtotalCop, currency)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Express Shipping</span>
                <span>{shippingCop === 0 ? 'FREE' : formatPrice(shippingCop, currency)}</span>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontWeight: 700,
                  paddingTop: 8,
                  borderTop: '1px solid #e2e2e2',
                }}
              >
                <span>TOTAL ({currency.code})</span>
                <span>{formatPrice(totalCop, currency)}</span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label className="pdp-label" htmlFor="chk-name">
                FULL NAME
              </label>
              <input
                id="chk-name"
                required
                className="modal-input"
                placeholder="Jordan Mercer"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label className="pdp-label" htmlFor="chk-email">
                EMAIL
              </label>
              <input
                id="chk-email"
                type="email"
                required
                className="modal-input"
                placeholder="jordan@kroma-archive.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label className="pdp-label" htmlFor="chk-address">
                SHIPPING ADDRESS
              </label>
              <input
                id="chk-address"
                required
                className="modal-input"
                placeholder="48 Mercer St, New York, NY 10013"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>

            <button type="submit" className="pdp-atc-btn" style={{ marginTop: 6 }}>
              PLACE ORDER • {formatPrice(totalCop, currency)}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
