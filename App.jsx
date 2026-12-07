import { useEffect, useState } from 'react';
import './index.css';

const API = 'http://localhost:5000/api';

const DEMO_ACCOUNTS = [
  { label: 'Admin', email: 'admin@medicare.in' },
  { label: 'Doctor', email: 'dr.rao@medicare.in' },
  { label: 'Pharmacist', email: 'pharma@medicare.in' },
  { label: 'Patient', email: 'patient1@medicare.in' },
];

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('medicare_token') || '');
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('medicare_user') || 'null');
    } catch {
      return null;
    }
  });

  const [email, setEmail] = useState('admin@medicare.in');
  const [password, setPassword] = useState('Password@123');
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState('dashboard');
  const [toast, setToast] = useState('');

  const [stats, setStats] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [orders, setOrders] = useState([]);
  const [labTests, setLabTests] = useState([]);
  const [labBookings, setLabBookings] = useState([]);

  const [apptForm, setApptForm] = useState({
    doctor_id: '',
    appointment_date: '2026-12-08',
    slot_time: '10:00',
    symptoms: '',
  });
  const [medSearch, setMedSearch] = useState('');
  const [cart, setCart] = useState([]);
  const [labForm, setLabForm] = useState({
    lab_test_id: '',
    booking_date: '2026-12-08',
    slot_time: '09:00',
  });
  const [rxForm, setRxForm] = useState({
    appointment_id: '',
    diagnosis: '',
    medicine_name: 'Paracetamol 500mg',
    dosage: '1 tab twice daily',
    instructions: 'Take after meals',
  });

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const apiFetch = async (path, options = {}, customToken = token) => {
    const res = await fetch(`${API}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(customToken ? { Authorization: `Bearer ${customToken}` } : {}),
        ...(options.headers || {}),
      },
    });
    const text = await res.text();
    let data = {};
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      data = { error: text || `HTTP ${res.status}` };
    }
    if (!res.ok) {
      throw new Error(data.error || data.message || `HTTP ${res.status}`);
    }
    return data;
  };

  const handleLogin = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setAuthError('');
    setLoading(true);
    try {
      const data = await apiFetch(
        '/auth/login',
        {
          method: 'POST',
          body: JSON.stringify({ email: email.trim(), password }),
        },
        ''
      );
      setToken(data.token);
      setUser(data.user);
      localStorage.setItem('medicare_token', data.token);
      localStorage.setItem('medicare_user', JSON.stringify(data.user));
      setTab('dashboard');
      notify(`Welcome, ${data.user.full_name}`);
    } catch (err) {
      setAuthError(err.message || 'Sign in failed');
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setToken('');
    setUser(null);
    localStorage.removeItem('medicare_token');
    localStorage.removeItem('medicare_user');
  };

  const loadAllData = async () => {
    if (!token || !user) return;
    try {
      const [docs, appts, rxs, meds, ords, tests, bookings] = await Promise.all([
        apiFetch(`/doctors?date=${apptForm.appointment_date}`),
        apiFetch('/appointments'),
        apiFetch('/prescriptions'),
        apiFetch(`/medicines${medSearch ? `?search=${encodeURIComponent(medSearch)}` : ''}`),
        apiFetch('/orders'),
        apiFetch('/lab-tests'),
        apiFetch('/lab-bookings'),
      ]);
      setDoctors(Array.isArray(docs) ? docs : []);
      if (Array.isArray(docs) && docs.length && !apptForm.doctor_id) {
        setApptForm((f) => ({ ...f, doctor_id: String(docs[0].id) }));
      }
      setAppointments(Array.isArray(appts) ? appts : []);
      if (Array.isArray(appts) && appts.length && !rxForm.appointment_id) {
        setRxForm((f) => ({ ...f, appointment_id: String(appts[0].id) }));
      }
      setPrescriptions(Array.isArray(rxs) ? rxs : []);
      setMedicines(Array.isArray(meds) ? meds : []);
      setOrders(Array.isArray(ords) ? ords : []);
      setLabTests(Array.isArray(tests) ? tests : []);
      if (Array.isArray(tests) && tests.length && !labForm.lab_test_id) {
        setLabForm((f) => ({ ...f, lab_test_id: String(tests[0].id) }));
      }
      setLabBookings(Array.isArray(bookings) ? bookings : []);

      if (user.role === 'ADMIN') {
        const s = await apiFetch('/admin/stats');
        setStats(s);
      }
    } catch (err) {
      if (err.message === 'Invalid or expired token' || err.message === 'Unauthorized') {
        logout();
      } else {
        notify(err.message);
      }
    }
  };

  useEffect(() => {
    loadAllData();
  }, [token, user?.id, medSearch, apptForm.appointment_date]);

  const bookAppointment = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/appointments', {
        method: 'POST',
        body: JSON.stringify({
          ...apptForm,
          doctor_id: Number(apptForm.doctor_id),
        }),
      });
      notify('Appointment booked!');
      setApptForm((f) => ({ ...f, symptoms: '' }));
      loadAllData();
    } catch (err) {
      notify(err.message);
    }
  };

  const updateApptStatus = async (id, status) => {
    try {
      await apiFetch(`/appointments/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      notify(`Appointment marked ${status}`);
      loadAllData();
    } catch (err) {
      notify(err.message);
    }
  };

  const createPrescription = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/prescriptions', {
        method: 'POST',
        body: JSON.stringify({
          appointment_id: Number(rxForm.appointment_id),
          diagnosis: rxForm.diagnosis,
          medicines_json: [{ name: rxForm.medicine_name, dosage: rxForm.dosage }],
          instructions: rxForm.instructions,
        }),
      });
      notify('Prescription saved!');
      setRxForm((f) => ({ ...f, diagnosis: '' }));
      loadAllData();
    } catch (err) {
      notify(err.message);
    }
  };

  const addToCart = (med) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.medicine_id === med.id);
      if (existing) {
        return prev.map((i) => (i.medicine_id === med.id ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [...prev, { medicine_id: med.id, name: med.name, price: Number(med.price), quantity: 1 }];
    });
    notify(`Added ${med.name} to order`);
  };

  const placeOrder = async () => {
    if (!cart.length) return;
    try {
      await apiFetch('/orders', {
        method: 'POST',
        body: JSON.stringify({
          items: cart.map((c) => ({ medicine_id: c.medicine_id, quantity: c.quantity })),
          delivery_address: 'Hospital Counter Pickup',
        }),
      });
      setCart([]);
      notify('Pharmacy order placed & stock updated!');
      loadAllData();
    } catch (err) {
      notify(err.message);
    }
  };

  const updateOrderStatus = async (id, status) => {
    try {
      await apiFetch(`/orders/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      notify(`Order updated to ${status}`);
      loadAllData();
    } catch (err) {
      notify(err.message);
    }
  };

  const bookLabTest = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/lab-bookings', {
        method: 'POST',
        body: JSON.stringify({
          lab_test_id: Number(labForm.lab_test_id),
          booking_date: labForm.booking_date,
          slot_time: labForm.slot_time,
        }),
      });
      notify('Lab test booked!');
      loadAllData();
    } catch (err) {
      notify(err.message);
    }
  };

  if (!token || !user) {
    return (
      <div className="login-wrap">
        <div className="card login-card">
          <h1>MediCare</h1>
          <p className="muted">Smart Hospital & Pharmacy Management System</p>
          <div className="demo-pills">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                type="button"
                className="pill-btn"
                onClick={() => {
                  setEmail(acc.email);
                  setPassword('Password@123');
                  setAuthError('');
                }}
              >
                {acc.label}
              </button>
            ))}
          </div>
          <form onSubmit={handleLogin} className="stack">
            <label>
              Email
              <input value={email} onChange={(e) => setEmail(e.target.value)} required />
            </label>
            <label>
              Password
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </label>
            {authError && <div className="error-text">{authError}</div>}
            <button type="submit" className="primary-btn" disabled={loading}>
              {loading ? 'Signing In...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">MediCare</div>
        <div className="role-chip">{user.role}</div>
        <div className="user-info">{user.full_name}</div>
        <nav className="nav-list">
          {['dashboard', 'appointments', 'prescriptions', 'pharmacy', 'labs'].map((item) => (
            <button
              key={item}
              className={`nav-btn ${tab === item ? 'active' : ''}`}
              onClick={() => setTab(item)}
            >
              {item.charAt(0).toUpperCase() + item.slice(1)}
            </button>
          ))}
        </nav>
        <button className="logout-btn" onClick={logout}>Logout</button>
      </aside>

      <main className="main-content">
        {toast && <div className="toast">{toast}</div>}

        {tab === 'dashboard' && (
          <section className="stack">
            <h2>Overview</h2>
            {user.role === 'ADMIN' && stats ? (
              <div className="grid-4">
                <div className="card stat"><div className="muted">Users</div><div className="stat-val">{stats.total_users}</div></div>
                <div className="card stat"><div className="muted">Appointments</div><div className="stat-val">{stats.total_appointments}</div></div>
                <div className="card stat"><div className="muted">Pharmacy Orders</div><div className="stat-val">{stats.total_orders}</div></div>
                <div className="card stat"><div className="muted">Revenue</div><div className="stat-val">₹{stats.pharmacy_revenue}</div></div>
              </div>
            ) : (
              <div className="grid-3">
                <div className="card stat"><div className="muted">Appointments</div><div className="stat-val">{appointments.length}</div></div>
                <div className="card stat"><div className="muted">Prescriptions</div><div className="stat-val">{prescriptions.length}</div></div>
                <div className="card stat"><div className="muted">Pharmacy Orders</div><div className="stat-val">{orders.length}</div></div>
              </div>
            )}

            <div className="card">
              <h3>Recent Appointments</h3>
              <table>
                <thead>
                  <tr><th>Patient</th><th>Doctor</th><th>Date</th><th>Slot</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {appointments.slice(0, 6).map((a) => (
                    <tr key={a.id}>
                      <td>{a.patient_name}</td>
                      <td>{a.doctor_name} ({a.specialization})</td>
                      <td>{String(a.appointment_date).slice(0, 10)}</td>
                      <td>{a.slot_time}</td>
                      <td><span className={`badge ${a.status.toLowerCase()}`}>{a.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {tab === 'appointments' && (
          <section className="stack">
            <h2>Appointments</h2>
            <form onSubmit={bookAppointment} className="card grid-form">
              <select
                value={apptForm.doctor_id}
                onChange={(e) => setApptForm({ ...apptForm, doctor_id: e.target.value })}
              >
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.full_name} — {d.specialization} (₹{d.consultation_fee})
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={apptForm.appointment_date}
                onChange={(e) => setApptForm({ ...apptForm, appointment_date: e.target.value })}
              />
              <input
                value={apptForm.slot_time}
                onChange={(e) => setApptForm({ ...apptForm, slot_time: e.target.value })}
                placeholder="10:00"
              />
              <input
                value={apptForm.symptoms}
                onChange={(e) => setApptForm({ ...apptForm, symptoms: e.target.value })}
                placeholder="Symptoms / Reason"
              />
              <button type="submit" className="primary-btn">Book Slot</button>
            </form>

            <div className="card">
              <table>
                <thead>
                  <tr><th>ID</th><th>Patient</th><th>Doctor</th><th>Date</th><th>Slot</th><th>Status</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {appointments.map((a) => (
                    <tr key={a.id}>
                      <td>#{a.id}</td>
                      <td>{a.patient_name}</td>
                      <td>{a.doctor_name}</td>
                      <td>{String(a.appointment_date).slice(0, 10)}</td>
                      <td>{a.slot_time}</td>
                      <td><span className={`badge ${a.status.toLowerCase()}`}>{a.status}</span></td>
                      <td className="row-actions">
                        {a.status === 'BOOKED' && (
                          <>
                            <button className="mini-btn" onClick={() => updateApptStatus(a.id, 'COMPLETED')}>Complete</button>
                            <button className="mini-btn danger" onClick={() => updateApptStatus(a.id, 'CANCELLED')}>Cancel</button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {tab === 'prescriptions' && (
          <section className="stack">
            <h2>Prescriptions</h2>
            {(user.role === 'DOCTOR' || user.role === 'ADMIN') && (
              <form onSubmit={createPrescription} className="card grid-form">
                <select
                  value={rxForm.appointment_id}
                  onChange={(e) => setRxForm({ ...rxForm, appointment_id: e.target.value })}
                >
                  {appointments.map((a) => (
                    <option key={a.id} value={a.id}>
                      Appt #{a.id} — {a.patient_name} ({String(a.appointment_date).slice(0, 10)})
                    </option>
                  ))}
                </select>
                <input
                  value={rxForm.diagnosis}
                  onChange={(e) => setRxForm({ ...rxForm, diagnosis: e.target.value })}
                  placeholder="Diagnosis"
                  required
                />
                <input
                  value={rxForm.medicine_name}
                  onChange={(e) => setRxForm({ ...rxForm, medicine_name: e.target.value })}
                  placeholder="Medicine"
                />
                <input
                  value={rxForm.dosage}
                  onChange={(e) => setRxForm({ ...rxForm, dosage: e.target.value })}
                  placeholder="Dosage"
                />
                <button type="submit" className="primary-btn">Issue Rx</button>
              </form>
            )}

            <div className="stack">
              {prescriptions.map((rx) => (
                <div key={rx.id} className="card">
                  <div className="rx-header">
                    <strong>Rx #{rx.id} — {rx.diagnosis}</strong>
                    <span className="muted">Dr. {rx.doctor_name} → {rx.patient_name}</span>
                  </div>
                  <div className="muted">{rx.instructions}</div>
                  <pre className="json-box">{JSON.stringify(rx.medicines_json, null, 2)}</pre>
                </div>
              ))}
            </div>
          </section>
        )}

        {tab === 'pharmacy' && (
          <section className="stack">
            <div className="row-between">
              <h2>Pharmacy Inventory & Orders</h2>
              <input
                value={medSearch}
                onChange={(e) => setMedSearch(e.target.value)}
                placeholder="Search medicine or category..."
                className="search-input"
              />
            </div>

            {cart.length > 0 && (
              <div className="card cart-bar">
                <div>
                  <strong>Order Cart ({cart.length} items):</strong>{' '}
                  {cart.map((c) => `${c.name} x${c.quantity}`).join(', ')} —{' '}
                  <strong>₹{cart.reduce((s, c) => s + c.price * c.quantity, 0).toFixed(2)}</strong>
                </div>
                <button className="primary-btn" onClick={placeOrder}>Place Order</button>
              </div>
            )}

            <div className="card">
              <h3>Medicines</h3>
              <table>
                <thead>
                  <tr><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Action</th></tr>
                </thead>
                <tbody>
                  {medicines.map((m) => (
                    <tr key={m.id}>
                      <td>{m.name}</td>
                      <td>{m.category}</td>
                      <td>₹{m.price}</td>
                      <td>{m.stock_quantity}</td>
                      <td>
                        <button
                          className="mini-btn"
                          disabled={m.stock_quantity <= 0}
                          onClick={() => addToCart(m)}
                        >
                          Add
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="card">
              <h3>Orders</h3>
              <table>
                <thead>
                  <tr><th>Order ID</th><th>Patient</th><th>Total</th><th>Status</th><th>Action</th></tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td>#{o.id}</td>
                      <td>{o.patient_name}</td>
                      <td>₹{o.total_amount}</td>
                      <td><span className={`badge ${o.status.toLowerCase()}`}>{o.status}</span></td>
                      <td>
                        {(user.role === 'PHARMACIST' || user.role === 'ADMIN') && o.status === 'PENDING' && (
                          <button className="mini-btn" onClick={() => updateOrderStatus(o.id, 'DISPENSED')}>
                            Dispense
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {tab === 'labs' && (
          <section className="stack">
            <h2>Diagnostic Lab</h2>
            <form onSubmit={bookLabTest} className="card grid-form">
              <select
                value={labForm.lab_test_id}
                onChange={(e) => setLabForm({ ...labForm, lab_test_id: e.target.value })}
              >
                {labTests.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.test_name} (₹{t.price})
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={labForm.booking_date}
                onChange={(e) => setLabForm({ ...labForm, booking_date: e.target.value })}
              />
              <input
                value={labForm.slot_time}
                onChange={(e) => setLabForm({ ...labForm, slot_time: e.target.value })}
              />
              <button type="submit" className="primary-btn">Book Lab Test</button>
            </form>

            <div className="card">
              <table>
                <thead>
                  <tr><th>Test</th><th>Patient</th><th>Date</th><th>Slot</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {labBookings.map((b) => (
                    <tr key={b.id}>
                      <td>{b.test_name}</td>
                      <td>{b.patient_name}</td>
                      <td>{String(b.booking_date).slice(0, 10)}</td>
                      <td>{b.slot_time}</td>
                      <td><span className={`badge ${b.status.toLowerCase()}`}>{b.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
