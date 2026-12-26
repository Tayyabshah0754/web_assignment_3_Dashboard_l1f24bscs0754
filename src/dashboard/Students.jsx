import { Store } from '../store.js';
import {
  FilterBar,
  INTERESTS,
  List,
  matches,
  PageHead,
  Person,
  RowButtons,
  SEMESTERS,
  showLevel,
  STATUSES,
  StatusBadge,
} from './parts.jsx';

const HEADS = ['Student', 'Member ID', 'Semester', 'Interest', 'Level', 'Status', 'Actions'];
const SELECTS = [
  ['semester', 'All semesters', SEMESTERS.map((n) => [n, `Semester ${n}`])],
  ['interest', 'All interests', INTERESTS],
  ['status', 'Any status', STATUSES],
];

export default function Students({ me, actions, filter, setFilter }) {
  const all = Store.list().filter((u) => u.role === 'student');
  const shown = all.filter((u) => matches(u, filter));
  return (
    <>
      <PageHead title="Students" button="Add student" onClick={() => actions.add('student')} />
      <FilterBar filter={filter} setFilter={setFilter} selects={SELECTS} />
      <List heads={HEADS} shown={shown.length} total={all.length} noun="students">
        {shown.map((s) => (
          <tr key={s.id}>
            <td>
              <Person user={s} detail={s.email} />
            </td>
            <td>{s.id}</td>
            <td>{s.semester}</td>
            <td>{s.interest}</td>
            <td>{showLevel(s)}</td>
            <td>
              <StatusBadge user={s} />
            </td>
            <td>
              <RowButtons user={s} me={me} actions={actions} />
            </td>
          </tr>
        ))}
      </List>
    </>
  );
}
