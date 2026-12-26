import { useState } from 'react';
import { Store } from '../store.js';
import { PageHead, Person, SEMESTERS, showDate } from './parts.jsx';

function Chart({ title, rows, total }) {
  const max = Math.max(1, ...rows.map(([, count]) => count));
  return (
    <section className="panel">
      <h2>{title}</h2>
      <table className="bars">
        <tbody>
          {rows.map(([label, count]) => (
            <tr key={label} title={`${label}: ${count} of ${total} students`}>
              <th scope="row">{label}</th>
              <td>
                <span className="bar" style={{ width: `${(count / max) * 100}%` }} />
              </td>
              <td className="count">{count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export default function Overview({ actions }) {
  const users = Store.list();
  const students = users.filter((u) => u.role === 'student');
  const [weekAgo] = useState(() => Date.now() - 7 * 24 * 60 * 60 * 1000);
  const tiles = [
    ['Students', students.length],
    ['Joined in last 7 days', students.filter((s) => new Date(s.joined) >= weekAgo).length],
    ['Admins', users.length - students.length],
    ['Blocked accounts', users.filter((u) => u.status === 'blocked').length],
  ];
  const latest = [...students].sort((a, b) => b.joined.localeCompare(a.joined)).slice(0, 5);

  return (
    <>
      <PageHead title="Overview" button="Add student" onClick={() => actions.add('student')} />
      <div className="tiles">
        {tiles.map(([label, value]) => (
          <div className="tile" key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
      <div className="panels">
        <Chart
          title="Students by semester"
          total={students.length}
          rows={SEMESTERS.map((n) => [`Semester ${n}`, students.filter((s) => s.semester === n).length])}
        />
        <Chart
          title="Students by interest"
          total={students.length}
          rows={Store.INTERESTS.map((i) => [i, students.filter((s) => s.interest === i).length])}
        />
      </div>
      <section className="panel">
        <h2>Latest students</h2>
        {latest.length ? (
          <ul className="latest">
            {latest.map((s) => (
              <li key={s.id}>
                <Person user={s} detail={s.email} />
                <span className="muted">{showDate(s.joined)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted">No students yet. Click "Add student" to add the first one.</p>
        )}
      </section>
    </>
  );
}
