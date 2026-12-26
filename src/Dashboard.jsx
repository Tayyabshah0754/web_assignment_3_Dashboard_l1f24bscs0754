// The dashboard frame: menu, current view, pop-up windows and messages
import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { Store } from './store.js';
import { Person } from './dashboard/parts.jsx';
import Overview from './dashboard/Overview.jsx';
import Students from './dashboard/Students.jsx';
import Users from './dashboard/Users.jsx';
import Profile from './dashboard/Profile.jsx';
import UserForm from './dashboard/UserForm.jsx';
import ConfirmDialog from './dashboard/ConfirmDialog.jsx';

const VIEWS = {
  overview: { label: 'Overview', admin: true, View: Overview },
  students: { label: 'Students', admin: true, View: Students },
  users: { label: 'Users & Roles', admin: true, View: Users },
  profile: { label: 'My Profile', admin: false, View: Profile },
};

export default function Dashboard() {
  const navigate = useNavigate();
  const { view } = useParams();
  const [, setVersion] = useState(0); // changing it draws the page again with fresh data
  const [form, setForm] = useState(null); // { user } to edit, { role } to add
  const [question, setQuestion] = useState(null); // { title, text, button, action }
  const [toast, setToast] = useState({ text: '', show: false });
  const [filters, setFilters] = useState({
    students: { search: '', semester: '', interest: '', status: '' },
    users: { search: '', role: '', status: '' },
  });
  const refresh = () => setVersion((v) => v + 1);
  const say = (text) => setToast({ text, show: true });

  // Data changed in another tab. Wait if a window is open here.
  const windowOpen = !!(form || question);
  useEffect(() => {
    if (windowOpen) return;
    const onStorage = (event) => event.key === Store.DATA_KEY && refresh();
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [windowOpen]);

  useEffect(() => {
    if (!toast.show) return;
    const timer = setTimeout(() => setToast((t) => ({ ...t, show: false })), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const me = Store.currentUser();
  if (!me) return <Navigate to="/login" replace />;

  const isAdmin = me.role === 'admin';
  const allowed = Object.keys(VIEWS).filter((key) => isAdmin || !VIEWS[key].admin);
  const current = allowed.includes(view) ? view : allowed[0];
  const { View } = VIEWS[current];

  // Runs a change, shows its message, and draws the page again
  function run(action, message) {
    try {
      action();
      say(message);
    } catch (error) {
      say(error.message);
    }
    refresh();
  }

  const actions = {
    add: (role) => setForm({ role }),
    edit: (user) => setForm({ user }),
    remove: (user) =>
      setQuestion({
        title: `Remove ${user.name}?`,
        text: 'Their account and details will be deleted. This cannot be undone.',
        button: 'Remove',
        action: () => run(() => Store.remove(user.id), `${user.name} removed.`),
      }),
    setAccess: (user, key, value) => {
      const next = { role: user.role, status: user.status, [key]: value };
      const save = () => run(() => Store.setAccess(user.id, next.role, next.status), `${user.name} updated.`);
      if (key === 'status') return save();
      const admin = value === 'admin';
      setQuestion({
        title: `Make ${user.name} ${admin ? 'an admin?' : 'a student?'}`,
        text: admin
          ? 'They will be able to manage all students, users and roles.'
          : 'They will lose access to managing students and users.',
        button: 'Change role',
        action: save,
      });
    },
  };

  function logout() {
    Store.logout();
    navigate('/login');
  }

  return (
    <div className="page-dashboard">
      <div className="dashboard-page">
        <aside className="sidebar">
          <div className="brand">
            <span className="logo-mark">AI</span> AI &amp; Code Society
          </div>
          <nav id="menu" aria-label="Dashboard">
            {allowed.map((key) => (
              <Link
                key={key}
                to={`/dashboard/${key}`}
                className={key === current ? 'active' : undefined}
                aria-current={key === current ? 'page' : undefined}
              >
                {VIEWS[key].label}
              </Link>
            ))}
          </nav>
          <div className="account">
            <Person user={me} detail={isAdmin ? 'Admin' : 'Student'} />
            <button type="button" className="btn-light" onClick={logout}>
              Log out
            </button>
          </div>
        </aside>

        <main id="view">
          <View
            me={me}
            actions={actions}
            filter={filters[current]}
            setFilter={(filter) => setFilters((all) => ({ ...all, [current]: filter }))}
          />
        </main>
      </div>

      {form && (
        <UserForm
          me={me}
          user={form.user}
          role={form.role}
          onSaved={(message) => {
            say(message);
            refresh();
          }}
          onClose={() => {
            setForm(null);
            refresh();
          }}
        />
      )}
      {question && (
        <ConfirmDialog
          {...question}
          onClose={() => {
            setQuestion(null);
            refresh();
          }}
        />
      )}
      <div id="toast" role="status" className={toast.show ? 'show' : ''}>
        {toast.text}
      </div>
    </div>
  );
}
