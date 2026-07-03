import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  LayoutDashboard, ShoppingCart, Package, Users, UtensilsCrossed, ShoppingBag,
  Plus, Minus, Search, AlertTriangle, Phone, CreditCard, Banknote, Smartphone,
  Trash2, Check, TrendingUp, Clock, X, ChevronRight, PackageMinus, ChefHat,
  Receipt, CircleAlert, UserCheck, Sparkles
} from 'lucide-react';

// ---------- Seed data ----------
const SEED_INVENTORY = [
  { id: 'inv1', name: 'Burger Bun', unit: 'pcs', stock: 50, lowStock: 10 },
  { id: 'inv2', name: 'Patty', unit: 'pcs', stock: 40, lowStock: 10 },
  { id: 'inv3', name: 'Cheese Slice', unit: 'pcs', stock: 60, lowStock: 15 },
  { id: 'inv4', name: 'Potato (Fries)', unit: 'kg', stock: 15, lowStock: 3 },
  { id: 'inv5', name: 'Cola Bottle', unit: 'pcs', stock: 30, lowStock: 8 },
  { id: 'inv6', name: 'Lemon', unit: 'pcs', stock: 20, lowStock: 5 },
];

const SEED_MENU = [
  { id: 'm1', name: 'Classic Burger', category: 'Burger', price: 120, ingredients: [{ invId: 'inv1', qty: 1 }, { invId: 'inv2', qty: 1 }] },
  { id: 'm2', name: 'Cheese Burger', category: 'Burger', price: 150, ingredients: [{ invId: 'inv1', qty: 1 }, { invId: 'inv2', qty: 1 }, { invId: 'inv3', qty: 1 }] },
  { id: 'm3', name: 'Regular Fries', category: 'Fries', price: 80, ingredients: [{ invId: 'inv4', qty: 0.15 }] },
  { id: 'm4', name: 'Peri Peri Fries', category: 'Fries', price: 100, ingredients: [{ invId: 'inv4', qty: 0.15 }] },
  { id: 'm5', name: 'Cold Drink', category: 'Beverages', price: 40, ingredients: [{ invId: 'inv5', qty: 1 }] },
  { id: 'm6', name: 'Fresh Lime Soda', category: 'Beverages', price: 60, ingredients: [{ invId: 'inv6', qty: 1 }] },
];

const uid = (p) => `${p}${Date.now()}${Math.floor(Math.random() * 1000)}`;
const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
const todayStr = () => new Date().toISOString().slice(0, 10);

const FONT_STYLE = `
  @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,500;0,600;0,700;1,500&family=Manrope:wght@400;500;600;700;800&family=IBM+Plex+Mono:wght@500;600;700&display=swap');
  .zk-display { font-family: 'Fraunces', serif; }
  .zk-body { font-family: 'Manrope', sans-serif; }
  .zk-mono { font-family: 'IBM Plex Mono', monospace; font-variant-numeric: tabular-nums; }
  .zk-scroll::-webkit-scrollbar { width: 6px; }
  .zk-scroll::-webkit-scrollbar-thumb { background: #D8CFBE; border-radius: 4px; }
  .zk-ticket { background-image: repeating-linear-gradient(-45deg, #FFFFFF 0 10px, #FBF8F1 10px 20px); }
  @keyframes zk-pop { 0% { transform: scale(0.9); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }
  .zk-pop { animation: zk-pop 0.18s ease-out; }
`;

const INK = '#241C15';
const CHILI = '#C1421A';
const TURMERIC = '#E8A93A';
const CREAM = '#FAF7F1';
const STONE = '#E7E0D3';
const MUTED = '#8A7F6D';
const GREEN = '#4C7A4C';
const RED = '#B23A3A';

export default function RestaurantPOS() {
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState('dashboard');
  const [menuItems, setMenuItems] = useState(SEED_MENU);
  const [inventory, setInventory] = useState(SEED_INVENTORY);
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [wastageLog, setWastageLog] = useState([]);
  const [toast, setToast] = useState(null);

  // ---------- Load from storage ----------
  useEffect(() => {
    (async () => {
      try {
        const load = async (key, setter, fallback) => {
          try {
            const r = await window.storage.get(key, true);
            setter(r ? JSON.parse(r.value) : fallback);
            if (!r) await window.storage.set(key, JSON.stringify(fallback), true);
          } catch {
            setter(fallback);
            try { await window.storage.set(key, JSON.stringify(fallback), true); } catch {}
          }
        };
        await Promise.all([
          load('zk-menu-items', setMenuItems, SEED_MENU),
          load('zk-inventory', setInventory, SEED_INVENTORY),
          load('zk-customers', setCustomers, []),
          load('zk-orders', setOrders, []),
          load('zk-wastage', setWastageLog, []),
        ]);
      } finally {
        setReady(true);
      }
    })();
  }, []);

  const persist = async (key, value) => {
    try { await window.storage.set(key, JSON.stringify(value), true); } catch {}
  };

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => setToast(null), 2600);
  };

  // ---------- Derived ----------
  const lowStockItems = useMemo(() => inventory.filter(i => i.stock <= i.lowStock), [inventory]);
  const todaysOrders = useMemo(() => orders.filter(o => o.date === todayStr()), [orders]);
  const todaysRevenue = useMemo(() => todaysOrders.reduce((s, o) => s + o.total, 0), [todaysOrders]);

  if (!ready) {
    return (
      <div className="zk-body" style={{ padding: '3rem', textAlign: 'center', color: MUTED }}>
        Loading Zaika POS…
      </div>
    );
  }

  return (
    <div className="zk-body" style={{ background: CREAM, minHeight: '100vh', color: INK, display: 'flex', width: '100%' }}>
      <style>{FONT_STYLE}</style>

      <Sidebar tab={tab} setTab={setTab} lowStockCount={lowStockItems.length} />

      <div style={{ flex: 1, minWidth: 0, padding: '28px 32px', maxWidth: 1180 }}>
        {tab === 'dashboard' && (
          <Dashboard
            todaysOrders={todaysOrders}
            todaysRevenue={todaysRevenue}
            lowStockItems={lowStockItems}
            orders={orders}
            customers={customers}
          />
        )}
        {tab === 'order' && (
          <NewOrder
            menuItems={menuItems}
            inventory={inventory}
            customers={customers}
            setInventory={(v) => { setInventory(v); persist('zk-inventory', v); }}
            setCustomers={(v) => { setCustomers(v); persist('zk-customers', v); }}
            setOrders={(v) => { setOrders(v); persist('zk-orders', v); }}
            orders={orders}
            showToast={showToast}
          />
        )}
        {tab === 'menu' && (
          <MenuManager
            menuItems={menuItems}
            inventory={inventory}
            setMenuItems={(v) => { setMenuItems(v); persist('zk-menu-items', v); }}
            showToast={showToast}
          />
        )}
        {tab === 'inventory' && (
          <InventoryManager
            inventory={inventory}
            setInventory={(v) => { setInventory(v); persist('zk-inventory', v); }}
            wastageLog={wastageLog}
            setWastageLog={(v) => { setWastageLog(v); persist('zk-wastage', v); }}
            showToast={showToast}
          />
        )}
        {tab === 'customers' && <CustomersView customers={customers} orders={orders} />}
      </div>

      {toast && (
        <div className="zk-pop" style={{
          position: 'absolute', top: 24, right: 32, zIndex: 50,
          background: toast.type === 'error' ? RED : INK, color: '#fff',
          padding: '12px 18px', borderRadius: 10, fontSize: 14, fontWeight: 600,
          display: 'flex', alignItems: 'center', gap: 8, boxShadow: '0 6px 20px rgba(0,0,0,0.18)'
        }}>
          {toast.type === 'error' ? <CircleAlert size={16} /> : <Check size={16} />}
          {toast.msg}
        </div>
      )}
    </div>
  );
}

// ============================================================
// SIDEBAR
// ============================================================
function Sidebar({ tab, setTab, lowStockCount }) {
  const items = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'order', label: 'Naya Order', icon: ShoppingCart },
    { id: 'menu', label: 'Menu', icon: ChefHat },
    { id: 'inventory', label: 'Inventory', icon: Package, badge: lowStockCount },
    { id: 'customers', label: 'Customers', icon: Users },
  ];
  return (
    <div style={{ width: 224, background: INK, minHeight: '100vh', padding: '24px 14px', flexShrink: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0 10px', marginBottom: 34 }}>
        <div style={{ width: 34, height: 34, borderRadius: 9, background: CHILI, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <UtensilsCrossed size={18} color="#fff" />
        </div>
        <div>
          <div className="zk-display" style={{ fontSize: 19, fontWeight: 700, color: '#fff', lineHeight: 1.1 }}>Zaika</div>
          <div style={{ fontSize: 10.5, color: '#B8AB94', letterSpacing: '0.06em', textTransform: 'uppercase' }}>Restaurant POS</div>
        </div>
      </div>

      <nav style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {items.map(it => {
          const Icon = it.icon;
          const active = tab === it.id;
          return (
            <button
              key={it.id}
              onClick={() => setTab(it.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: 11, padding: '10px 12px', borderRadius: 9,
                border: 'none', cursor: 'pointer', width: '100%', textAlign: 'left',
                background: active ? CHILI : 'transparent',
                color: active ? '#fff' : '#C9BEAA',
                fontSize: 14, fontWeight: 600, fontFamily: 'inherit', transition: 'background 0.15s',
                position: 'relative'
              }}
            >
              <Icon size={17} style={{ flexShrink: 0 }} />
              <span style={{ flex: 1 }}>{it.label}</span>
              {!!it.badge && (
                <span style={{
                  background: active ? 'rgba(255,255,255,0.25)' : TURMERIC,
                  color: active ? '#fff' : '#412402',
                  fontSize: 11, fontWeight: 800, borderRadius: 20, padding: '1px 7px'
                }}>{it.badge}</span>
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}

// ============================================================
// DASHBOARD
// ============================================================
function Dashboard({ todaysOrders, todaysRevenue, lowStockItems, orders, customers }) {
  const dineIn = todaysOrders.filter(o => o.type === 'dine-in').length;
  const takeaway = todaysOrders.filter(o => o.type === 'takeaway').length;
  const avgOrder = todaysOrders.length ? todaysRevenue / todaysOrders.length : 0;
  const recent = [...orders].slice(-6).reverse();

  const stat = (label, value, icon, accent) => {
    const Icon = icon;
    return (
      <div style={{ background: '#fff', border: `1px solid ${STONE}`, borderRadius: 12, padding: '16px 18px', flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <span style={{ fontSize: 12.5, color: MUTED, fontWeight: 600 }}>{label}</span>
          <Icon size={16} color={accent} />
        </div>
        <div className="zk-mono" style={{ fontSize: 24, fontWeight: 700, color: INK }}>{value}</div>
      </div>
    );
  };

  return (
    <div>
      <Header title="Dashboard" subtitle={new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })} />

      <div style={{ display: 'flex', gap: 14, marginBottom: 22 }}>
        {stat("Aaj ke orders", todaysOrders.length, Receipt, CHILI)}
        {stat("Aaj ki sale", money(todaysRevenue), TrendingUp, GREEN)}
        {stat("Avg order value", money(avgOrder.toFixed(0)), Sparkles, TURMERIC)}
        {stat("Dine-in / Takeaway", `${dineIn} / ${takeaway}`, UtensilsCrossed, INK)}
      </div>

      <div style={{ display: 'flex', gap: 18 }}>
        <div style={{ flex: 1.3, background: '#fff', border: `1px solid ${STONE}`, borderRadius: 12, padding: '18px 20px' }}>
          <div className="zk-display" style={{ fontSize: 16, fontWeight: 700, marginBottom: 14 }}>Recent Orders</div>
          {recent.length === 0 ? (
            <EmptyNote text="Abhi tak koi order nahi hua hai. Naya Order tab se shuru karein." />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {recent.map(o => (
                <div key={o.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 10px', borderRadius: 8, background: CREAM }}>
                  {o.type === 'dine-in' ? <UtensilsCrossed size={15} color={CHILI} /> : <ShoppingBag size={15} color={TURMERIC} />}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 700 }}>{o.customerName || 'Guest'} <span style={{ color: MUTED, fontWeight: 500 }}>· {o.customerPhone}</span></div>
                    <div style={{ fontSize: 12, color: MUTED }}>{o.items.length} item{o.items.length > 1 ? 's' : ''} · {o.payment}</div>
                  </div>
                  <div className="zk-mono" style={{ fontWeight: 700, fontSize: 14 }}>{money(o.total)}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ flex: 1, background: '#fff', border: `1px solid ${STONE}`, borderRadius: 12, padding: '18px 20px' }}>
          <div className="zk-display" style={{ fontSize: 16, fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
            <AlertTriangle size={16} color={RED} /> Low Stock Alerts
          </div>
          {lowStockItems.length === 0 ? (
            <EmptyNote text="Sab kuch stock mein hai. Koi item low nahi hai." />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {lowStockItems.map(i => (
                <div key={i.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '9px 10px', borderRadius: 8, background: '#FCEBEB' }}>
                  <span style={{ fontSize: 13.5, fontWeight: 600, color: '#791F1F' }}>{i.name}</span>
                  <span className="zk-mono" style={{ fontSize: 13, fontWeight: 700, color: '#791F1F' }}>{i.stock} {i.unit}</span>
                </div>
              ))}
            </div>
          )}
          <div style={{ marginTop: 14, fontSize: 12, color: MUTED }}>Total customers: <b style={{ color: INK }}>{customers.length}</b></div>
        </div>
      </div>
    </div>
  );
}

function EmptyNote({ text }) {
  return <div style={{ fontSize: 13, color: MUTED, padding: '14px 4px' }}>{text}</div>;
}

function Header({ title, subtitle }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <div className="zk-display" style={{ fontSize: 26, fontWeight: 700, color: INK }}>{title}</div>
      {subtitle && <div style={{ fontSize: 13, color: MUTED, marginTop: 2 }}>{subtitle}</div>}
    </div>
  );
}

// ============================================================
// NEW ORDER
// ============================================================
function NewOrder({ menuItems, inventory, customers, setInventory, setCustomers, setOrders, orders, showToast }) {
  const categories = useMemo(() => [...new Set(menuItems.map(m => m.category))], [menuItems]);
  const [activeCat, setActiveCat] = useState(categories[0] || '');
  const [orderType, setOrderType] = useState('dine-in');
  const [cart, setCart] = useState([]);
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [foundCustomer, setFoundCustomer] = useState(null);
  const [payment, setPayment] = useState('');

  useEffect(() => { if (!activeCat && categories.length) setActiveCat(categories[0]); }, [categories]);

  useEffect(() => {
    if (phone.length === 10) {
      const c = customers.find(c => c.phone === phone);
      if (c) { setFoundCustomer(c); setName(c.name); }
      else { setFoundCustomer(null); }
    } else {
      setFoundCustomer(null);
    }
  }, [phone, customers]);

  const addToCart = (item) => {
    setCart(prev => {
      const ex = prev.find(c => c.menuItemId === item.id);
      if (ex) return prev.map(c => c.menuItemId === item.id ? { ...c, qty: c.qty + 1 } : c);
      return [...prev, { menuItemId: item.id, name: item.name, price: item.price, qty: 1 }];
    });
  };
  const changeQty = (id, delta) => {
    setCart(prev => prev.map(c => c.menuItemId === id ? { ...c, qty: c.qty + delta } : c).filter(c => c.qty > 0));
  };
  const total = cart.reduce((s, c) => s + c.price * c.qty, 0);

  const resetOrderForm = () => {
    setCart([]); setPhone(''); setName(''); setFoundCustomer(null); setPayment('');
  };

  const placeOrder = async () => {
    if (cart.length === 0) return showToast('Cart khali hai, pehle items add karein.', 'error');
    if (phone.length !== 10) return showToast('10 digit ka valid mobile number daalein.', 'error');
    if (!name.trim()) return showToast('Customer ka naam daalein.', 'error');
    if (!payment) return showToast('Payment method select karein.', 'error');

    // compute ingredient deduction
    const needed = {};
    cart.forEach(c => {
      const mi = menuItems.find(m => m.id === c.menuItemId);
      (mi?.ingredients || []).forEach(ing => {
        needed[ing.invId] = (needed[ing.invId] || 0) + ing.qty * c.qty;
      });
    });
    const insufficient = Object.entries(needed).filter(([invId, qty]) => {
      const inv = inventory.find(i => i.id === invId);
      return inv && inv.stock < qty;
    });
    if (insufficient.length > 0) {
      const names = insufficient.map(([invId]) => inventory.find(i => i.id === invId)?.name).join(', ');
      showToast(`Stock kam hai: ${names}. Order place nahi ho saka.`, 'error');
      return;
    }

    const newInventory = inventory.map(inv => needed[inv.id] ? { ...inv, stock: +(inv.stock - needed[inv.id]).toFixed(2) } : inv);
    setInventory(newInventory);

    let newCustomers;
    if (foundCustomer) {
      newCustomers = customers.map(c => c.phone === phone ? { ...c, name, visits: c.visits + 1, lastOrder: todayStr() } : c);
    } else {
      newCustomers = [...customers, { phone, name, visits: 1, lastOrder: todayStr() }];
    }
    setCustomers(newCustomers);

    const order = {
      id: uid('ORD'), type: orderType, items: cart, customerPhone: phone, customerName: name,
      payment, total, date: todayStr(), time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
    };
    setOrders([...orders, order]);

    showToast(`Order place ho gaya — ${money(total)}`);
    resetOrderForm();
  };

  const itemsInCat = menuItems.filter(m => m.category === activeCat);

  return (
    <div>
      <Header title="Naya Order" subtitle="Item select karein, customer details bharein, aur order confirm karein" />

      <div style={{ display: 'flex', gap: 20 }}>
        {/* LEFT: menu browsing */}
        <div style={{ flex: 1.4, minWidth: 0 }}>
          <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
            {[{ id: 'dine-in', label: 'Dine-in', icon: UtensilsCrossed }, { id: 'takeaway', label: 'Takeaway / Parcel', icon: ShoppingBag }].map(t => {
              const Icon = t.icon; const active = orderType === t.id;
              return (
                <button key={t.id} onClick={() => setOrderType(t.id)} style={{
                  flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  padding: '11px 0', borderRadius: 10, cursor: 'pointer', fontWeight: 700, fontSize: 14,
                  border: `1.5px solid ${active ? CHILI : STONE}`, background: active ? CHILI : '#fff',
                  color: active ? '#fff' : INK, fontFamily: 'inherit'
                }}>
                  <Icon size={16} /> {t.label}
                </button>
              );
            })}
          </div>

          <div className="zk-scroll" style={{ display: 'flex', gap: 8, marginBottom: 16, overflowX: 'auto', paddingBottom: 4 }}>
            {categories.map(cat => (
              <button key={cat} onClick={() => setActiveCat(cat)} style={{
                padding: '8px 16px', borderRadius: 20, whiteSpace: 'nowrap', cursor: 'pointer', fontWeight: 700, fontSize: 13,
                border: `1.5px solid ${activeCat === cat ? TURMERIC : STONE}`,
                background: activeCat === cat ? '#FAEEDA' : '#fff', color: activeCat === cat ? '#633806' : MUTED,
                fontFamily: 'inherit'
              }}>{cat}</button>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 12 }}>
            {itemsInCat.map(item => (
              <button key={item.id} onClick={() => addToCart(item)} style={{
                textAlign: 'left', background: '#fff', border: `1px solid ${STONE}`, borderRadius: 12,
                padding: '14px', cursor: 'pointer', fontFamily: 'inherit', transition: 'border-color 0.15s'
              }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: INK, marginBottom: 6 }}>{item.name}</div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span className="zk-mono" style={{ fontSize: 15, fontWeight: 700, color: CHILI }}>{money(item.price)}</span>
                  <span style={{ width: 24, height: 24, borderRadius: 7, background: CREAM, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Plus size={14} color={INK} />
                  </span>
                </div>
              </button>
            ))}
            {itemsInCat.length === 0 && <EmptyNote text="Is category mein koi item nahi hai." />}
          </div>
        </div>

        {/* RIGHT: order ticket / cart */}
        <div className="zk-ticket" style={{ width: 340, flexShrink: 0, border: `1.5px dashed ${STONE}`, borderRadius: 12, padding: '18px 18px 16px', alignSelf: 'flex-start' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <Receipt size={17} color={INK} />
            <span className="zk-display" style={{ fontSize: 16, fontWeight: 700 }}>Order Ticket</span>
          </div>

          <div style={{ borderTop: `1px dashed ${STONE}`, paddingTop: 10, minHeight: 60, maxHeight: 220, overflowY: 'auto' }} className="zk-scroll">
            {cart.length === 0 ? (
              <EmptyNote text="Koi item add nahi hua. Left se items par click karein." />
            ) : cart.map(c => (
              <div key={c.menuItemId} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 0', borderBottom: `1px dashed ${STONE}` }}>
                <div style={{ flex: 1, fontSize: 13, fontWeight: 600 }}>{c.name}</div>
                <button onClick={() => changeQty(c.menuItemId, -1)} style={iconBtn}><Minus size={12} /></button>
                <span className="zk-mono" style={{ fontSize: 13, fontWeight: 700, width: 16, textAlign: 'center' }}>{c.qty}</span>
                <button onClick={() => changeQty(c.menuItemId, 1)} style={iconBtn}><Plus size={12} /></button>
                <span className="zk-mono" style={{ fontSize: 13, fontWeight: 700, width: 56, textAlign: 'right' }}>{money(c.price * c.qty)}</span>
              </div>
            ))}
          </div>

          <div style={{ borderTop: `1.5px dashed ${STONE}`, marginTop: 10, paddingTop: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 14, fontWeight: 700 }}>Total</span>
            <span className="zk-mono" style={{ fontSize: 20, fontWeight: 700, color: CHILI }}>{money(total)}</span>
          </div>

          <div style={{ borderTop: `1px dashed ${STONE}`, marginTop: 14, paddingTop: 14 }}>
            <label style={lbl}>Customer ka mobile number</label>
            <div style={{ position: 'relative', marginBottom: 8 }}>
              <Phone size={14} color={MUTED} style={{ position: 'absolute', left: 10, top: 11 }} />
              <input
                value={phone}
                onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="10 digit number"
                style={{ ...inputStyle, paddingLeft: 30 }}
              />
            </div>
            {foundCustomer && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, color: GREEN, fontWeight: 700, marginBottom: 8 }}>
                <UserCheck size={14} /> Welcome back, {foundCustomer.name}! ({foundCustomer.visits} visits)
              </div>
            )}
            <label style={lbl}>Customer ka naam</label>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="Naam likhein" style={{ ...inputStyle, marginBottom: 10 }} />

            <label style={lbl}>Payment method</label>
            <div style={{ display: 'flex', gap: 6, marginBottom: 14 }}>
              {[{ id: 'Cash', icon: Banknote }, { id: 'Card', icon: CreditCard }, { id: 'Online', icon: Smartphone }].map(p => {
                const Icon = p.icon; const active = payment === p.id;
                return (
                  <button key={p.id} onClick={() => setPayment(p.id)} style={{
                    flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, padding: '8px 0',
                    borderRadius: 8, cursor: 'pointer', border: `1.5px solid ${active ? INK : STONE}`,
                    background: active ? INK : '#fff', color: active ? '#fff' : MUTED, fontSize: 11, fontWeight: 700, fontFamily: 'inherit'
                  }}>
                    <Icon size={15} /> {p.id}
                  </button>
                );
              })}
            </div>

            <button onClick={placeOrder} style={{
              width: '100%', padding: '13px 0', borderRadius: 10, border: 'none', cursor: 'pointer',
              background: CHILI, color: '#fff', fontSize: 14.5, fontWeight: 800, fontFamily: 'inherit',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8
            }}>
              <Check size={16} /> Order Confirm Karein
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const iconBtn = { width: 20, height: 20, borderRadius: 5, border: `1px solid ${STONE}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' };
const lbl = { fontSize: 11.5, fontWeight: 700, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.03em', display: 'block', marginBottom: 4 };
const inputStyle = { width: '100%', boxSizing: 'border-box', padding: '9px 10px', borderRadius: 8, border: `1px solid ${STONE}`, fontSize: 13.5, fontFamily: 'inherit', outline: 'none' };

// ============================================================
// MENU MANAGER
// ============================================================
function MenuManager({ menuItems, inventory, setMenuItems, showToast }) {
  const categories = useMemo(() => [...new Set(menuItems.map(m => m.category))], [menuItems]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', category: '', price: '', ingredients: [] });

  const addIngredient = () => setForm(f => ({ ...f, ingredients: [...f.ingredients, { invId: inventory[0]?.id || '', qty: 1 }] }));
  const updateIngredient = (idx, key, val) => setForm(f => ({ ...f, ingredients: f.ingredients.map((ing, i) => i === idx ? { ...ing, [key]: val } : ing) }));
  const removeIngredient = (idx) => setForm(f => ({ ...f, ingredients: f.ingredients.filter((_, i) => i !== idx) }));

  const saveItem = () => {
    if (!form.name.trim() || !form.category.trim() || !form.price) return showToast('Naam, category aur price bharein.', 'error');
    const item = { id: uid('m'), name: form.name.trim(), category: form.category.trim(), price: Number(form.price), ingredients: form.ingredients.filter(i => i.invId) };
    setMenuItems([...menuItems, item]);
    setForm({ name: '', category: '', price: '', ingredients: [] });
    setShowForm(false);
    showToast('Menu item add ho gaya.');
  };

  const deleteItem = (id) => setMenuItems(menuItems.filter(m => m.id !== id));

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Header title="Menu" subtitle="Restaurant ke items category ke hisaab se manage karein" />
        <button onClick={() => setShowForm(s => !s)} style={primaryBtn}><Plus size={15} /> Naya Item</button>
      </div>

      {showForm && (
        <div style={{ background: '#fff', border: `1px solid ${STONE}`, borderRadius: 12, padding: 18, marginBottom: 20 }}>
          <div style={{ display: 'flex', gap: 10, marginBottom: 10 }}>
            <div style={{ flex: 1 }}>
              <label style={lbl}>Item ka naam</label>
              <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Paneer Burger" style={inputStyle} />
            </div>
            <div style={{ flex: 1 }}>
              <label style={lbl}>Category</label>
              <input value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} placeholder="e.g. Burger" list="cat-list" style={inputStyle} />
              <datalist id="cat-list">{categories.map(c => <option key={c} value={c} />)}</datalist>
            </div>
            <div style={{ width: 120 }}>
              <label style={lbl}>Price (₹)</label>
              <input type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} placeholder="0" style={inputStyle} />
            </div>
          </div>

          <label style={lbl}>Inventory se link karein (optional — auto stock deduct ke liye)</label>
          {form.ingredients.map((ing, idx) => (
            <div key={idx} style={{ display: 'flex', gap: 8, marginBottom: 6 }}>
              <select value={ing.invId} onChange={e => updateIngredient(idx, 'invId', e.target.value)} style={{ ...inputStyle, flex: 1 }}>
                {inventory.map(inv => <option key={inv.id} value={inv.id}>{inv.name} ({inv.unit})</option>)}
              </select>
              <input type="number" step="0.01" value={ing.qty} onChange={e => updateIngredient(idx, 'qty', Number(e.target.value))} style={{ ...inputStyle, width: 90 }} />
              <button onClick={() => removeIngredient(idx)} style={{ ...iconBtn, width: 34, height: 34 }}><Trash2 size={14} color={RED} /></button>
            </div>
          ))}
          <button onClick={addIngredient} style={{ ...secondaryBtn, marginTop: 4 }}><Plus size={13} /> Ingredient add karein</button>

          <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
            <button onClick={saveItem} style={primaryBtn}><Check size={15} /> Save Item</button>
            <button onClick={() => setShowForm(false)} style={secondaryBtn}>Cancel</button>
          </div>
        </div>
      )}

      {categories.map(cat => (
        <div key={cat} style={{ marginBottom: 22 }}>
          <div className="zk-display" style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 10, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{cat}</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 10 }}>
            {menuItems.filter(m => m.category === cat).map(item => (
              <div key={item.id} style={{ background: '#fff', border: `1px solid ${STONE}`, borderRadius: 10, padding: '12px 14px', position: 'relative' }}>
                <div style={{ fontSize: 13.5, fontWeight: 700 }}>{item.name}</div>
                <div className="zk-mono" style={{ fontSize: 14, fontWeight: 700, color: CHILI, marginTop: 4 }}>{money(item.price)}</div>
                {item.ingredients?.length > 0 && (
                  <div style={{ fontSize: 11, color: MUTED, marginTop: 4 }}>{item.ingredients.length} inventory link{item.ingredients.length > 1 ? 's' : ''}</div>
                )}
                <button onClick={() => deleteItem(item.id)} style={{ position: 'absolute', top: 10, right: 10, background: 'none', border: 'none', cursor: 'pointer' }}>
                  <Trash2 size={13} color={MUTED} />
                </button>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

const primaryBtn = { display: 'flex', alignItems: 'center', gap: 6, padding: '10px 16px', borderRadius: 9, border: 'none', background: CHILI, color: '#fff', fontSize: 13.5, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' };
const secondaryBtn = { display: 'flex', alignItems: 'center', gap: 6, padding: '10px 16px', borderRadius: 9, border: `1px solid ${STONE}`, background: '#fff', color: INK, fontSize: 13.5, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' };

// ============================================================
// INVENTORY MANAGER
// ============================================================
function InventoryManager({ inventory, setInventory, wastageLog, setWastageLog, showToast }) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', unit: 'pcs', stock: '', lowStock: '' });
  const [wasteFor, setWasteFor] = useState(null);
  const [wasteQty, setWasteQty] = useState('');
  const [wasteReason, setWasteReason] = useState('');

  const addInventory = () => {
    if (!form.name.trim() || form.stock === '') return showToast('Naam aur stock quantity bharein.', 'error');
    setInventory([...inventory, { id: uid('inv'), name: form.name.trim(), unit: form.unit, stock: Number(form.stock), lowStock: Number(form.lowStock || 0) }]);
    setForm({ name: '', unit: 'pcs', stock: '', lowStock: '' });
    setShowForm(false);
    showToast('Inventory item add ho gaya.');
  };

  const applyWastage = () => {
    if (!wasteFor || !wasteQty || Number(wasteQty) <= 0) return showToast('Valid quantity daalein.', 'error');
    const inv = inventory.find(i => i.id === wasteFor);
    const newStock = Math.max(0, +(inv.stock - Number(wasteQty)).toFixed(2));
    setInventory(inventory.map(i => i.id === wasteFor ? { ...i, stock: newStock } : i));
    setWastageLog([...wastageLog, { id: uid('w'), invId: wasteFor, name: inv.name, qty: Number(wasteQty), reason: wasteReason || 'Wastage', date: todayStr() }]);
    setWasteFor(null); setWasteQty(''); setWasteReason('');
    showToast(`${inv.name} stock update ho gaya.`);
  };

  const deleteInv = (id) => setInventory(inventory.filter(i => i.id !== id));

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Header title="Inventory" subtitle="Stock levels track karein aur wastage record karein" />
        <button onClick={() => setShowForm(s => !s)} style={primaryBtn}><Plus size={15} /> Naya Item</button>
      </div>

      {showForm && (
        <div style={{ background: '#fff', border: `1px solid ${STONE}`, borderRadius: 12, padding: 18, marginBottom: 20, display: 'flex', gap: 10, alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 140 }}>
            <label style={lbl}>Item ka naam</label>
            <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Tomato" style={inputStyle} />
          </div>
          <div style={{ width: 100 }}>
            <label style={lbl}>Unit</label>
            <select value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })} style={inputStyle}>
              <option value="pcs">pcs</option><option value="kg">kg</option><option value="g">g</option><option value="l">l</option><option value="ml">ml</option>
            </select>
          </div>
          <div style={{ width: 110 }}>
            <label style={lbl}>Stock qty</label>
            <input type="number" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} placeholder="0" style={inputStyle} />
          </div>
          <div style={{ width: 130 }}>
            <label style={lbl}>Low stock alert</label>
            <input type="number" value={form.lowStock} onChange={e => setForm({ ...form, lowStock: e.target.value })} placeholder="0" style={inputStyle} />
          </div>
          <button onClick={addInventory} style={primaryBtn}><Check size={15} /> Save</button>
          <button onClick={() => setShowForm(false)} style={secondaryBtn}>Cancel</button>
        </div>
      )}

      <div style={{ display: 'flex', gap: 18 }}>
        <div style={{ flex: 1.5, background: '#fff', border: `1px solid ${STONE}`, borderRadius: 12, overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
            <thead>
              <tr style={{ background: CREAM, textAlign: 'left' }}>
                <th style={th}>Item</th><th style={th}>Stock</th><th style={th}>Status</th><th style={th}></th>
              </tr>
            </thead>
            <tbody>
              {inventory.map(inv => {
                const low = inv.stock <= inv.lowStock;
                return (
                  <tr key={inv.id} style={{ borderTop: `1px solid ${STONE}` }}>
                    <td style={td}>{inv.name}</td>
                    <td style={{ ...td }} className="zk-mono">{inv.stock} {inv.unit}</td>
                    <td style={td}>
                      <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 9px', borderRadius: 20, background: low ? '#FCEBEB' : '#EAF3DE', color: low ? '#791F1F' : '#27500A' }}>
                        {low ? 'Low Stock' : 'OK'}
                      </span>
                    </td>
                    <td style={{ ...td, textAlign: 'right' }}>
                      <button onClick={() => setWasteFor(inv.id)} style={{ ...secondaryBtn, padding: '6px 10px', fontSize: 12 }}><PackageMinus size={13} /> Wastage</button>
                      <button onClick={() => deleteInv(inv.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', marginLeft: 6, verticalAlign: 'middle' }}><Trash2 size={13} color={MUTED} /></button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div style={{ flex: 1, background: '#fff', border: `1px solid ${STONE}`, borderRadius: 12, padding: 16 }}>
          <div className="zk-display" style={{ fontSize: 15, fontWeight: 700, marginBottom: 10 }}>Recent Wastage</div>
          {wastageLog.length === 0 ? <EmptyNote text="Koi wastage record nahi hai." /> : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[...wastageLog].reverse().slice(0, 8).map(w => (
                <div key={w.id} style={{ fontSize: 12.5, padding: '8px 10px', background: CREAM, borderRadius: 8 }}>
                  <div style={{ fontWeight: 700 }}>{w.name} <span className="zk-mono" style={{ color: RED }}>-{w.qty}</span></div>
                  <div style={{ color: MUTED, fontSize: 11.5 }}>{w.reason} · {w.date}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {wasteFor && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(36,28,21,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div className="zk-pop" style={{ background: '#fff', borderRadius: 14, padding: 22, width: 320 }}>
            <div className="zk-display" style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>Wastage Record Karein</div>
            <div style={{ fontSize: 12.5, color: MUTED, marginBottom: 14 }}>{inventory.find(i => i.id === wasteFor)?.name}</div>
            <label style={lbl}>Quantity kam karein</label>
            <input type="number" value={wasteQty} onChange={e => setWasteQty(e.target.value)} placeholder="0" style={{ ...inputStyle, marginBottom: 10 }} />
            <label style={lbl}>Reason (optional)</label>
            <input value={wasteReason} onChange={e => setWasteReason(e.target.value)} placeholder="e.g. Expired, Spilled" style={{ ...inputStyle, marginBottom: 16 }} />
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={applyWastage} style={{ ...primaryBtn, flex: 1, justifyContent: 'center' }}>Confirm</button>
              <button onClick={() => { setWasteFor(null); setWasteQty(''); setWasteReason(''); }} style={{ ...secondaryBtn, flex: 1, justifyContent: 'center' }}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const th = { padding: '10px 14px', fontSize: 11.5, fontWeight: 700, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.03em' };
const td = { padding: '10px 14px', verticalAlign: 'middle' };

// ============================================================
// CUSTOMERS
// ============================================================
function CustomersView({ customers, orders }) {
  const [q, setQ] = useState('');
  const filtered = customers.filter(c => c.phone.includes(q) || c.name.toLowerCase().includes(q.toLowerCase()));
  const sorted = [...filtered].sort((a, b) => b.visits - a.visits);

  return (
    <div>
      <Header title="Customers" subtitle="Repeat customers aur unki order history dekhein" />
      <div style={{ position: 'relative', marginBottom: 16, maxWidth: 320 }}>
        <Search size={15} color={MUTED} style={{ position: 'absolute', left: 11, top: 12 }} />
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Naam ya number se search karein" style={{ ...inputStyle, paddingLeft: 34, padding: '10px 10px 10px 34px' }} />
      </div>

      <div style={{ background: '#fff', border: `1px solid ${STONE}`, borderRadius: 12, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
          <thead>
            <tr style={{ background: CREAM, textAlign: 'left' }}>
              <th style={th}>Naam</th><th style={th}>Mobile</th><th style={th}>Visits</th><th style={th}>Last Order</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map(c => (
              <tr key={c.phone} style={{ borderTop: `1px solid ${STONE}` }}>
                <td style={{ ...td, fontWeight: 700 }}>{c.name}</td>
                <td style={{ ...td }} className="zk-mono">{c.phone}</td>
                <td style={td}>
                  <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 9px', borderRadius: 20, background: c.visits > 1 ? '#FAEEDA' : CREAM, color: c.visits > 1 ? '#633806' : MUTED }}>
                    {c.visits} visit{c.visits > 1 ? 's' : ''}
                  </span>
                </td>
                <td style={{ ...td, color: MUTED }}>{c.lastOrder}</td>
              </tr>
            ))}
            {sorted.length === 0 && (
              <tr><td colSpan={4} style={{ padding: 24 }}><EmptyNote text="Koi customer nahi mila." /></td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
