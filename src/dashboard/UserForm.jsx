// Add / edit window
import { useEffect, useRef, useState } from 'react';
import { Store } from '../store.js';
import { INTERESTS, Options, ROLES, SEMESTERS, STATUSES } from './parts.jsx';

const LEVELS = [
  ['beginner', 'Beginner'],
  ['advanced', 'Advanced'],
];

export default function UserForm({ me, user, role, onSaved, onClose }) {
  const dialog = useRef(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal();
  }, []);

  const own = user?.id === me.id;
  const start = user || {
    semester: 1,
    interest: Store.INTERESTS[0],
    level: 'beginner',
    skill: 5,
    colour: '#6C5CE7',
    role,
    status: 'active',
  };
  const title = own
    ? 'Edit my profile'
    : user
      ? `Edit ${user.name}`
      : role === 'admin'
        ? 'Add user'
        : 'Add student';

  // These are plain functions, not components, so the fields keep what is typed
  const input = (key, label, type, extra) => (
    <div className="field">
      <label htmlFor={`f-${key}`}>{label}</label>
      <input
        id={`f-${key}`}
        name={key}
        type={type}
        defaultValue={type === 'password' ? undefined : start[key]}
        {...extra}
      />
    </div>
  );
  const select = (key, label, list) => (
    <div className="field">
      <label htmlFor={`f-${key}`}>{label}</label>
      <select id={`f-${key}`} name={key} defaultValue={start[key]}>
        <Options list={list} />
      </select>
    </div>
  );

  async function handleSubmit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setError('');
    setBusy(true);
    try {
      if (user) await Store.update(user.id, values);
      else await Store.add(values);
      onSaved(user ? 'Changes saved.' : `${values.name.trim()} added.`);
      dialog.current.close();
    } catch (problem) {
      setError(problem.message);
      setBusy(false);
    }
  }

  return (
    <dialog ref={dialog} id="formDialog" aria-labelledby="formTitle" onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <h2 id="formTitle">{title}</h2>
        <div className="form-grid">
          {input('name', 'Full name', 'text', { required: true, minLength: 3, maxLength: 40 })}
          {input('email', 'Email', 'email', { required: true })}
          {own &&
            input('currentPassword', 'Current password (only to change it)', 'password', {
              autoComplete: 'current-password',
            })}
          {input(
            'password',
            user ? 'New password (blank = no change)' : 'Password (min 8 characters)',
            'password',
            { minLength: 8, autoComplete: 'new-password', required: !user },
          )}
          {!own && select('role', 'Role', ROLES)}
          {!own && select('status', 'Status', STATUSES)}
          {select(
            'semester',
            'Semester',
            SEMESTERS.map((n) => [n, n]),
          )}
          {select('interest', 'Interest', INTERESTS)}
          {select('level', 'Level', LEVELS)}
          {input('skill', 'Skill level (1 to 10)', 'number', { min: 1, max: 10, required: true })}
          {input('dob', 'Date of birth', 'date')}
          {input('time', 'Preferred meeting time', 'time')}
          {input('site', 'GitHub / website', 'url', { placeholder: 'https://' })}
          {input('colour', 'Favourite colour', 'color')}
          <div className="field full">
            <label htmlFor="f-why">Why do you want to join?</label>
            <textarea id="f-why" name="why" rows="3" maxLength="200" defaultValue={start.why} />
          </div>
        </div>
        <p className="form-error" role="alert">
          {error}
        </p>
        <div className="dialog-buttons">
          <button type="button" className="btn-light" onClick={() => dialog.current.close()}>
            Cancel
          </button>
          <button type="submit" className="btn" disabled={busy}>
            Save
          </button>
        </div>
      </form>
    </dialog>
  );
}
