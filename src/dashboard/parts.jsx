/* eslint-disable react-refresh/only-export-components */
// Small pieces used in several dashboard views
import { Store } from '../store.js';

export const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];
export const ROLES = [
  ['student', 'Student'],
  ['admin', 'Admin'],
];
export const STATUSES = [
  ['active', 'Active'],
  ['blocked', 'Blocked'],
];
export const INTERESTS = Store.INTERESTS.map((i) => [i, i]);

export const showDate = (iso) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
export const showLevel = (user) => (user.level === 'advanced' ? 'Advanced' : 'Beginner');

export const Options = ({ list }) =>
  list.map(([value, label]) => (
    <option key={value} value={value}>
      {label}
    </option>
  ));

export function Person({ user, detail }) {
  const letters = user.name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
  return (
    <div className="person">
      <span className="avatar" style={{ borderColor: user.colour }} aria-hidden="true">
        {letters}
      </span>
      <span>
        <strong>{user.name}</strong>
        <small>{detail}</small>
      </span>
    </div>
  );
}

export const StatusBadge = ({ user }) => (
  <span className={`badge ${user.status}`}>{user.status === 'active' ? 'Active' : 'Blocked'}</span>
);

export const PageHead = ({ title, button, onClick }) => (
  <div className="page-head">
    <h1>{title}</h1>
    <button type="button" className="btn" onClick={onClick}>
      {button}
    </button>
  </div>
);

export function RowButtons({ user, me, actions }) {
  return (
    <div className="row-buttons">
      <button
        type="button"
        className="btn-light"
        aria-label={`Edit ${user.name}`}
        onClick={() => actions.edit(user)}
      >
        Edit
      </button>
      {user.id !== me.id && (
        <button
          type="button"
          className="btn-remove"
          aria-label={`Remove ${user.name}`}
          onClick={() => actions.remove(user)}
        >
          Remove
        </button>
      )}
    </div>
  );
}

// selects: [key, label, options]
export function FilterBar({ filter, setFilter, selects }) {
  const change = (key) => (event) => setFilter({ ...filter, [key]: event.target.value });
  return (
    <div className="filters">
      <input
        type="search"
        aria-label="Search"
        placeholder="Search name, email or ID"
        value={filter.search}
        onChange={change('search')}
      />
      {selects.map(([key, label, list]) => (
        <select key={key} aria-label={label} value={filter[key]} onChange={change(key)}>
          <Options list={[['', label], ...list]} />
        </select>
      ))}
    </div>
  );
}

export function matches(user, filter) {
  const text = `${user.name} ${user.email} ${user.id}`.toLowerCase();
  return (
    text.includes(filter.search.trim().toLowerCase()) &&
    Object.keys(filter).every(
      (key) => key === 'search' || filter[key] === '' || String(user[key]) === filter[key],
    )
  );
}

// children: the table rows
export function List({ heads, shown, total, noun, children }) {
  if (!shown) return <p className="empty">{total ? `No ${noun} match your search.` : `No ${noun} yet.`}</p>;
  return (
    <>
      <p className="muted">
        Showing {shown} of {total}
      </p>
      <div className="table-wrap">
        <table className="list">
          <thead>
            <tr>
              {heads.map((h) => (
                <th scope="col" key={h}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>{children}</tbody>
        </table>
      </div>
    </>
  );
}
