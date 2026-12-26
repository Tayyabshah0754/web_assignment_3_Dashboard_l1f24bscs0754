import { Store } from '../store.js';
import {
  FilterBar,
  List,
  matches,
  Options,
  PageHead,
  Person,
  ROLES,
  RowButtons,
  showDate,
  STATUSES,
  StatusBadge,
} from './parts.jsx';

const HEADS = ['User', 'Member ID', 'Joined', 'Role', 'Status', 'Actions'];
const SELECTS = [
  ['role', 'All roles', ROLES],
  ['status', 'Any status', STATUSES],
];

export default function Users({ me, actions, filter, setFilter }) {
  const all = Store.list();
  const shown = all.filter((u) => matches(u, filter));
  const access = (user, key, label, list) => (
    <select
      value={user[key]}
      aria-label={`${label} of ${user.name}`}
      onChange={(e) => actions.setAccess(user, key, e.target.value)}
    >
      <Options list={list} />
    </select>
  );
  return (
    <>
      <PageHead title="Users & Roles" button="Add user" onClick={() => actions.add('admin')} />
      <p className="muted">
        Admins manage everything here. Students can only see and update their own profile.
      </p>
      <FilterBar filter={filter} setFilter={setFilter} selects={SELECTS} />
      <List heads={HEADS} shown={shown.length} total={all.length} noun="users">
        {shown.map((u) => {
          const own = u.id === me.id;
          return (
            <tr key={u.id}>
              <td>
                <Person user={u} detail={u.email} />
              </td>
              <td>{u.id}</td>
              <td>{showDate(u.joined)}</td>
              <td>{own ? 'Admin (you)' : access(u, 'role', 'Role', ROLES)}</td>
              <td>{own ? <StatusBadge user={u} /> : access(u, 'status', 'Status', STATUSES)}</td>
              <td>
                <RowButtons user={u} me={me} actions={actions} />
              </td>
            </tr>
          );
        })}
      </List>
    </>
  );
}
