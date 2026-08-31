import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { formatPrice } from '../utils/formatPrice';
const categories = ['Flower', 'Edibles', 'Topicals'];
const strains = ['Sativa', 'Indica', 'Hybrid'];

const emptyProductForm = {
  name: '',
  type: 'Flower',
  strain: 'Hybrid',
  price: '',
  thcContent: '',
  cbdContent: '0%',
  effects: '',
  weightOptions: '',
  description: '',
  image: '',
  inStock: true,
};

const tabs = [
  { key: 'products', label: 'Manage Products', icon: '📦' },
  { key: 'settings', label: 'Manage Settings & Rates', icon: '⚙️' },
  { key: 'orders', label: 'Customer Orders', icon: '🛒' },
  { key: 'users', label: 'Manage Users', icon: '👥' },
];

export default function AdminPage() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('products');

  useEffect(() => {
    if (!isAdmin) navigate('/');
  }, [isAdmin, navigate]);

  if (!isAdmin) return null;

  return (
    <div className="flex h-screen flex-col bg-gray-50">
      {/* Top Navbar */}
      <header className="flex h-14 items-center justify-between border-b border-gray-200 bg-white px-6">
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-white">
            W
          </span>
          <span className="text-sm font-semibold text-text">Admin Dashboard</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-xs text-gray-600">{user?.name}</span>
          <button
            onClick={() => { logout(); navigate('/'); }}
            className="rounded-md px-3 py-1.5 text-xs font-medium text-warning transition hover:bg-warning/5"
          >
            Logout
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="flex w-56 flex-col border-r border-gray-200 bg-white p-4">
          <nav className="space-y-1">
            {tabs.map(({ key, label, icon }) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition ${
                  tab === key
                    ? 'bg-primary text-white'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800'
                }`}
              >
                <span className="text-base">{icon}</span>
                {label}
              </button>
            ))}
          </nav>
        </aside>

        {/* Content */}
        <main className="flex-1 overflow-auto p-8">
          {tab === 'products' && <ProductsTab />}
          {tab === 'settings' && <SettingsTab />}
          {tab === 'orders' && <OrdersTab />}
          {tab === 'users' && <UsersTab />}
        </main>
      </div>
    </div>
  );
}

/* ============================================================
   PRODUCTS TAB
   ============================================================ */
function ProductsTab() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ ...emptyProductForm });
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/admin/products', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setProducts(data.products || []);
    } catch {
      console.error('Failed to fetch products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProducts(); }, []);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const resetForm = () => {
    setForm({ ...emptyProductForm });
    setEditingId(null);
    setError('');
  };

  const handleEdit = (p) => {
    setEditingId(p._id);
    setForm({
      name: p.name || '',
      type: p.type || 'Flower',
      strain: p.strain || 'Hybrid',
      price: String(p.price || ''),
      thcContent: p.thcContent || '',
      cbdContent: p.cbdContent || '0%',
      effects: (p.effects || []).join(', '),
      weightOptions: (p.weightOptions || []).join(', '),
      description: p.description || '',
      image: p.image || '',
      inStock: p.inStock !== false,
    });
    setError('');
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return;
    try {
      const token = localStorage.getItem('token');
      await fetch(`/api/admin/products/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      setProducts((prev) => prev.filter((p) => p._id !== id));
    } catch {
      console.error('Failed to delete product');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim() || !form.price) {
      setError('Name and price are required');
      return;
    }
    setSaving(true);
    try {
      const token = localStorage.getItem('token');
      const body = {
        name: form.name.trim(),
        type: form.type,
        strain: form.strain,
        price: Number(form.price),
        thcContent: form.thcContent,
        cbdContent: form.cbdContent,
        effects: form.effects.split(',').map((s) => s.trim()).filter(Boolean),
        weightOptions: form.weightOptions
          ? form.weightOptions.split(',').map((s) => Number(s.trim())).filter((n) => !isNaN(n))
          : [],
        description: form.description.trim(),
        image: form.image.trim(),
        inStock: form.inStock,
      };

      const url = editingId
        ? `/api/admin/products/${editingId}`
        : '/api/admin/products';
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to save product');
      }
      resetForm();
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
      await fetchProducts();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div>
      <h2 className="mb-6 text-xl font-bold text-text">Manage Products ({products.length})</h2>

      <div className="grid gap-8 xl:grid-cols-3">
        {/* Product List */}
        <div className="xl:col-span-2">
          {products.length === 0 ? (
            <p className="text-gray-600">No products yet.</p>
          ) : (
            <div className="space-y-3">
              {products.map((p) => (
                <div key={p._id} className="flex items-center gap-4 rounded-lg border border-gray-100 bg-white p-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-accent-light/50 text-2xl">
                    🌿
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-text">{p.name}</p>
                    <p className="text-xs text-gray-600">
                      {p.type} &middot; {p.strain} &middot; {formatPrice(p.price)}
                      {p.type === 'Flower' ? '/g' : ''}
                      {!p.inStock ? ' (Out of Stock)' : ''}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(p)}
                      className="rounded-md px-3 py-1 text-xs font-medium text-primary transition hover:bg-primary/10"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(p._id)}
                      className="rounded-md px-3 py-1 text-xs font-medium text-warning transition hover:bg-warning/5"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Add / Edit Form */}
        <div className="rounded-lg border border-gray-100 bg-white p-5">
          <h3 className="mb-4 font-semibold text-text">
            {editingId ? 'Edit Product' : 'Add New Product'}
          </h3>

          {error && (
            <div className="mb-4 rounded-lg border border-warning/20 bg-warning/5 p-3 text-sm text-warning">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-text">Name *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => handleChange('name', e.target.value)}
                className="w-full rounded-lg border border-gray-200 p-2.5 text-sm focus:border-primary focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-sm font-medium text-text">Category</label>
                <select
                  value={form.type}
                  onChange={(e) => handleChange('type', e.target.value)}
                  className="w-full rounded-lg border border-gray-200 p-2.5 text-sm focus:border-primary focus:outline-none"
                >
                  {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-text">Strain</label>
                <select
                  value={form.strain}
                  onChange={(e) => handleChange('strain', e.target.value)}
                  className="w-full rounded-lg border border-gray-200 p-2.5 text-sm focus:border-primary focus:outline-none"
                >
                  {strains.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-text">Price (MMK) *</label>
              <input
                type="number"
                value={form.price}
                onChange={(e) => handleChange('price', e.target.value)}
                placeholder="e.g. 54000"
                className="w-full rounded-lg border border-gray-200 p-2.5 text-sm focus:border-primary focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-sm font-medium text-text">THC Content</label>
                <input
                  type="text"
                  value={form.thcContent}
                  onChange={(e) => handleChange('thcContent', e.target.value)}
                  placeholder="e.g. 22%"
                  className="w-full rounded-lg border border-gray-200 p-2.5 text-sm focus:border-primary focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-text">CBD Content</label>
                <input
                  type="text"
                  value={form.cbdContent}
                  onChange={(e) => handleChange('cbdContent', e.target.value)}
                  placeholder="e.g. 0.3%"
                  className="w-full rounded-lg border border-gray-200 p-2.5 text-sm focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-text">Effects (comma-separated)</label>
              <input
                type="text"
                value={form.effects}
                onChange={(e) => handleChange('effects', e.target.value)}
                placeholder="e.g. Relaxing, Euphoric"
                className="w-full rounded-lg border border-gray-200 p-2.5 text-sm focus:border-primary focus:outline-none"
              />
            </div>

            {form.type === 'Flower' && (
              <div>
                <label className="mb-1 block text-sm font-medium text-text">Weight Options (g, comma-separated)</label>
                <input
                  type="text"
                  value={form.weightOptions}
                  onChange={(e) => handleChange('weightOptions', e.target.value)}
                  placeholder="e.g. 1, 3.5, 7, 14, 28"
                  className="w-full rounded-lg border border-gray-200 p-2.5 text-sm focus:border-primary focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="mb-1 block text-sm font-medium text-text">Description</label>
              <textarea
                value={form.description}
                onChange={(e) => handleChange('description', e.target.value)}
                rows={3}
                className="w-full rounded-lg border border-gray-200 p-2.5 text-sm focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-text">Image URL</label>
              <input
                type="text"
                value={form.image}
                onChange={(e) => handleChange('image', e.target.value)}
                placeholder="https://..."
                className="w-full rounded-lg border border-gray-200 p-2.5 text-sm focus:border-primary focus:outline-none"
              />
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.inStock}
                onChange={(e) => handleChange('inStock', e.target.checked)}
                className="accent-primary"
              />
              <span className="font-medium text-text">In Stock</span>
            </label>

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={saving}
                className={`flex-1 rounded-lg px-6 py-2.5 text-sm font-semibold transition ${
                  saving
                    ? 'cursor-not-allowed bg-gray-200 text-gray-400'
                    : 'bg-primary text-white hover:bg-primary-dark'
                }`}
              >
                {saving ? 'Saving...' : editingId ? 'Update Product' : 'Add Product'}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          {saved && <p className="mt-3 text-sm text-sativa">Product saved!</p>}
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   SETTINGS TAB — Pure MMK, KBZ Pay only
   ============================================================ */
function SettingsTab() {
  const { settings, refreshSettings } = useSettings();
  const [form, setForm] = useState({
    kbzPayName: '',
    kbzPayPhone: '',
    kbzPayQRCodeUrl: '/kpay.JPG',
    kbzPayInstructions: '',
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (settings) {
      setForm({
        kbzPayName: settings.kbzPayName || '',
        kbzPayPhone: settings.kbzPayPhone || '',
        kbzPayQRCodeUrl: settings.kbzPayQRCodeUrl || '',
        kbzPayInstructions: settings.kbzPayInstructions || '',
      });
    }
  }, [settings]);

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);
    try {
      const token = localStorage.getItem('token');
      await fetch('/api/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });
      await refreshSettings();
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch {
      console.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (!settings) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div>
      <h2 className="mb-6 text-xl font-bold text-text">Store Settings</h2>

      <div className="max-w-xl space-y-6">
        <section className="rounded-lg border border-gray-100 bg-white p-5">
          <h3 className="mb-2 font-semibold text-text">Currency</h3>
          <p className="text-sm text-gray-600">
            All prices are displayed in Myanmar Kyat (MMK / Ks). Currency is not configurable.
          </p>
        </section>

        <section className="rounded-lg border border-gray-100 bg-white p-5">
          <h3 className="mb-4 font-semibold text-text">KBZ Pay Details</h3>
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-text">Account Name</label>
                <input
                  type="text"
                  value={form.kbzPayName}
                  onChange={(e) => setForm({ ...form, kbzPayName: e.target.value })}
                  className="w-full rounded-lg border border-gray-200 p-2.5 text-sm focus:border-primary focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-text">Phone Number</label>
                <input
                  type="text"
                  value={form.kbzPayPhone}
                  onChange={(e) => setForm({ ...form, kbzPayPhone: e.target.value })}
                  className="w-full rounded-lg border border-gray-200 p-2.5 text-sm focus:border-primary focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-text">QR Code</label>
              <input
                type="text"
                value={form.kbzPayQRCodeUrl}
                onChange={(e) => setForm({ ...form, kbzPayQRCodeUrl: e.target.value })}
                placeholder="/kpay.JPG"
                className="w-full rounded-lg border border-gray-200 p-2.5 text-sm focus:border-primary focus:outline-none"
              />
              {form.kbzPayQRCodeUrl && (
                <div className="mt-2 flex items-center gap-2">
                  <img
                    src={form.kbzPayQRCodeUrl}
                    alt="KBZ Pay QR Code"
                    className="h-16 w-16 rounded-md object-contain border border-gray-200 bg-gray-50"
                  />
                  <span className="text-xs text-gray-600 truncate max-w-xs">{form.kbzPayQRCodeUrl}</span>
                </div>
              )}
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-text">Payment Instructions</label>
              <textarea
                value={form.kbzPayInstructions}
                onChange={(e) => setForm({ ...form, kbzPayInstructions: e.target.value })}
                rows={3}
                className="w-full rounded-lg border border-gray-200 p-2.5 text-sm focus:border-primary focus:outline-none"
              />
            </div>
          </div>
        </section>

        <div className="flex items-center gap-3">
          <button
            onClick={handleSave}
            disabled={saving}
            className={`rounded-lg px-6 py-2.5 text-sm font-semibold transition ${
              saving
                ? 'cursor-not-allowed bg-gray-200 text-gray-400'
                : 'bg-primary text-white hover:bg-primary-dark'
            }`}
          >
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
          {saved && <span className="text-sm text-sativa">Settings saved!</span>}
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   USERS TAB
   ============================================================ */
function UsersTab() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ordersModal, setOrdersModal] = useState(null);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('/api/admin/users', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) {
          console.error('Failed to fetch users:', res.status);
          return;
        }
        const data = await res.json();
        setUsers(data.users || []);
      } catch {
        console.error('Failed to fetch users');
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const deleteUser = async (id) => {
    if (!confirm('Delete this user account?')) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/admin/users/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const data = await res.json();
        alert(data.error);
        return;
      }
      setUsers((prev) => prev.filter((u) => u._id !== id));
    } catch {
      console.error('Failed to delete user');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div>
      <h2 className="mb-6 text-xl font-bold text-text">Manage Users ({users.length})</h2>
      {users.length === 0 ? (
        <p className="text-gray-600">No users yet.</p>
      ) : (
        <div className="space-y-3">
          {users.map((u) => (
            <div key={u._id} className="flex items-center gap-4 rounded-lg border border-gray-100 bg-white p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                {u.name?.charAt(0)?.toUpperCase() || '?'}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-text">{u.name}</p>
                <p className="text-xs text-gray-600">{u.email}</p>
                {u.phone && <p className="text-xs text-gray-600">{u.phone}</p>}
              </div>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${u.role === 'admin' ? 'bg-primary/10 text-primary' : 'bg-gray-100 text-gray-600'}`}>
                {u.role}
              </span>
              <span className="text-xs text-gray-600">
                {new Date(u.createdAt).toLocaleDateString()}
              </span>
              <div className="flex gap-2">
                {u.role !== 'admin' && (
                  <button
                    onClick={() => setOrdersModal(u)}
                    className="rounded-md px-3 py-1 text-xs font-medium text-primary transition hover:bg-primary/10"
                  >
                    View Orders
                  </button>
                )}
                {u.role !== 'admin' && (
                  <button
                    onClick={() => deleteUser(u._id)}
                    className="rounded-md px-3 py-1 text-xs font-medium text-warning transition hover:bg-warning/5"
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {ordersModal && (
        <UserOrdersModal user={ordersModal} onClose={() => setOrdersModal(null)} />
      )}
    </div>
  );
}

/* ============================================================
   USER ORDERS MODAL
   ============================================================ */
function UserOrdersModal({ user, onClose }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const overlayRef = useRef(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`/api/admin/users/${user._id}/orders`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) {
          const data = await res.json();
          setError(data.error || 'Failed to load orders');
          return;
        }
        const data = await res.json();
        setOrders(data.orders || []);
      } catch {
        setError('Failed to load orders');
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [user._id]);

  const handleOverlayClick = (e) => {
    if (e.target === overlayRef.current) onClose();
  };

  useEffect(() => {
    const handleEsc = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const statusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-sativa/10 text-sativa';
      case 'confirmed': return 'bg-primary/10 text-primary';
      case 'cancelled': return 'bg-warning/10 text-warning';
      case 'pending': return 'bg-gray-100 text-gray-600';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  const paymentColor = (status) => {
    switch (status) {
      case 'confirmed': return 'text-sativa';
      case 'failed': return 'text-warning';
      default: return 'text-gray-600';
    }
  };

  return (
    <div
      ref={overlayRef}
      onClick={handleOverlayClick}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div className="relative max-h-[90vh] w-full max-w-2xl overflow-auto rounded-xl bg-white p-6 shadow-xl">
        <button
          onClick={onClose}
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full text-gray-600 transition hover:bg-gray-100 hover:text-text"
        >
          ✕
        </button>

        <div className="mb-5">
          <h3 className="text-lg font-bold text-text">Purchase History</h3>
          <p className="text-sm text-gray-600">
            {user.name} &middot; {user.email}
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          </div>
        ) : error ? (
          <p className="py-8 text-center text-sm text-warning">{error}</p>
        ) : orders.length === 0 ? (
          <p className="py-8 text-center text-sm text-gray-600">No orders found for this user.</p>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order._id} className="rounded-lg border border-gray-100 p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-mono font-bold text-primary">{order.orderNumber}</p>
                    <p className="text-xs text-gray-600">
                      {new Date(order.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${statusColor(order.status)}`}>
                      {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                    </span>
                    <span className={`text-xs font-medium ${paymentColor(order.paymentStatus)}`}>
                      Payment: {order.paymentStatus.charAt(0).toUpperCase() + order.paymentStatus.slice(1)}
                    </span>
                  </div>
                </div>

                <div className="mb-3 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-gray-100 text-gray-600">
                        <th className="pb-1 pr-4 font-medium">Product</th>
                        <th className="pb-1 pr-4 font-medium">Type</th>
                        <th className="pb-1 pr-4 font-medium">Strain</th>
                        <th className="pb-1 pr-4 font-medium text-right">Weight</th>
                        <th className="pb-1 pr-4 font-medium text-right">Qty</th>
                        <th className="pb-1 font-medium text-right">Price</th>
                      </tr>
                    </thead>
                    <tbody>
                      {order.items.map((item, i) => (
                        <tr key={i} className="border-b border-gray-50">
                          <td className="py-1.5 pr-4 font-medium text-text">{item.name}</td>
                          <td className="py-1.5 pr-4 text-gray-600">{item.type}</td>
                          <td className="py-1.5 pr-4 text-gray-600">{item.strain || '-'}</td>
                          <td className="py-1.5 pr-4 text-right text-gray-600">
                            {item.type === 'Flower' ? `${item.weight}g` : '-'}
                          </td>
                          <td className="py-1.5 pr-4 text-right text-gray-600">{item.quantity}</td>
                          <td className="py-1.5 text-right text-gray-600">{formatPrice(item.price)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">
                    {order.fulfillment === 'pickup' ? `Pickup: ${order.timeSlot}` : 'Delivery'}
                    &middot; {order.paymentMethod === 'kbzpay' ? 'KBZ Pay' : 'Cash'}
                  </span>
                  <span className="font-bold text-text">Total: {formatPrice(order.total)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================
   ORDERS TAB — with payment receipt modal
   ============================================================ */
function OrdersTab() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [receiptOrder, setReceiptOrder] = useState(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('/api/admin/orders', {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        setOrders(data.orders || []);
      } catch {
        console.error('Failed to fetch orders');
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const deleteOrder = async (id) => {
    if (!confirm('Delete this order?')) return;
    try {
      const token = localStorage.getItem('token');
      await fetch(`/api/admin/orders/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      setOrders((prev) => prev.filter((o) => o._id !== id));
    } catch {
      console.error('Failed to delete order');
    }
  };

  const updateOrder = async (id, updates) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/admin/orders/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updates),
      });
      const data = await res.json();
      setOrders((prev) => prev.map((o) => (o._id === id ? data.order : o)));
    } catch {
      console.error('Failed to update order');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="py-20 text-center text-gray-600">
        <p className="text-lg">No orders yet</p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="mb-6 text-xl font-bold text-text">Customer Orders ({orders.length})</h2>
      <div className="space-y-4">
        {orders.map((order) => (
          <div key={order._id} className="rounded-lg border border-gray-100 bg-white p-5">
            <div className="mb-3 flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="font-mono font-bold text-primary">{order.orderNumber}</p>
                <p className="text-xs text-gray-600">
                  {new Date(order.createdAt).toLocaleString()}
                </p>
              </div>
              <div className="flex gap-2">
                <select
                  value={order.status}
                  onChange={(e) => updateOrder(order._id, { status: e.target.value })}
                  className="rounded border border-gray-200 px-2 py-1 text-xs focus:border-primary focus:outline-none"
                >
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
                <button
                  onClick={() => deleteOrder(order._id)}
                  className="rounded-md px-3 py-1 text-xs font-medium text-warning transition hover:bg-warning/5"
                >
                  Delete
                </button>
              </div>
            </div>

            <div className="grid gap-4 text-sm md:grid-cols-4">
              <div>
                <p className="mb-1 font-medium text-text">Customer</p>
                <p className="text-gray-600">{order.user?.name || 'N/A'}</p>
                <p className="text-gray-600">{order.user?.email || ''}</p>
                {order.address && <p className="text-gray-600">{order.address}</p>}
              </div>
              <div>
                <p className="mb-1 font-medium text-text">Items</p>
                {order.items.map((item, i) => (
                  <p key={i} className="text-gray-600">
                    {item.name} x{item.quantity}
                    {item.type === 'Flower' ? ` (${item.weight}g)` : ''}
                  </p>
                ))}
              </div>
              <div>
                <p className="mb-1 font-medium text-text">Payment</p>
                <p className="text-gray-600">
                  {order.paymentMethod === 'kbzpay' ? 'KBZ Pay' : 'Cash'}
                </p>
                <p className={`font-medium ${order.paymentStatus === 'confirmed' ? 'text-sativa' : order.paymentStatus === 'failed' ? 'text-warning' : 'text-gray-600'}`}>
                  {order.paymentStatus.charAt(0).toUpperCase() + order.paymentStatus.slice(1)}
                </p>
                <p className="mt-1 text-xs text-gray-600">
                  {order.fulfillment === 'pickup' ? `Pickup: ${order.timeSlot}` : 'Delivery'}
                </p>
                <p className="font-semibold text-text">{formatPrice(order.total)}</p>
              </div>
              <div>
                <p className="mb-1 font-medium text-text">Receipt</p>
                {order.paymentScreenshot ? (
                  <div className="flex items-center gap-3">
                    <img
                      src={`/uploads/${order.paymentScreenshot}`}
                      alt="Receipt thumbnail"
                      className="h-12 w-12 rounded-md border border-gray-200 object-cover cursor-pointer"
                      onClick={() => setReceiptOrder(order)}
                    />
                    <button
                      onClick={() => setReceiptOrder(order)}
                      className="rounded-md border border-primary/20 bg-primary/5 px-3 py-1.5 text-xs font-medium text-primary transition hover:bg-primary/10"
                    >
                      View Full
                    </button>
                  </div>
                ) : (
                  <p className="text-xs text-gray-600">No screenshot</p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {receiptOrder && (
        <ReceiptModal
          order={receiptOrder}
          onClose={() => setReceiptOrder(null)}
        />
      )}
    </div>
  );
}

/* ============================================================
   RECEIPT MODAL
   ============================================================ */
function ReceiptModal({ order, onClose }) {
  const overlayRef = useRef(null);
  const [imgError, setImgError] = useState(false);

  const handleOverlayClick = (e) => {
    if (e.target === overlayRef.current) onClose();
  };

  useEffect(() => {
    const handleEsc = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  return (
    <div
      ref={overlayRef}
      onClick={handleOverlayClick}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div className="relative max-h-[90vh] w-full max-w-lg overflow-auto rounded-xl bg-white p-6 shadow-xl">
        <button
          onClick={onClose}
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full text-gray-600 transition hover:bg-gray-100 hover:text-text"
        >
          ✕
        </button>

        <h3 className="mb-2 text-lg font-bold text-text">Payment Receipt</h3>
        <p className="mb-4 text-xs text-gray-600">
          Order: <span className="font-mono font-bold text-primary">{order.orderNumber}</span>
          &nbsp;&middot;&nbsp;{formatPrice(order.total)}
        </p>

        <div className="flex items-center justify-center rounded-lg border border-gray-200 bg-gray-50 p-4">
          {imgError ? (
            <div className="flex flex-col items-center gap-2 py-8 text-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.41a2.25 2.25 0 013.182 0l2.909 2.91M3.75 21h16.5A2.25 2.25 0 0022.5 18.75V5.25A2.25 2.25 0 0020.25 3H3.75A2.25 2.25 0 001.5 5.25v13.5A2.25 2.25 0 003.75 21z" />
              </svg>
              <p className="text-sm text-gray-600">Receipt image not available</p>
            </div>
          ) : (
            <img
              src={`/uploads/${order.paymentScreenshot}`}
              alt="KBZ Pay receipt"
              className="max-h-[60vh] rounded-md object-contain"
              onError={() => setImgError(true)}
            />
          )}
        </div>

        <p className="mt-4 text-center text-xs text-gray-600">
          Uploaded by {order.user?.name || 'customer'}
        </p>
      </div>
    </div>
  );
}
