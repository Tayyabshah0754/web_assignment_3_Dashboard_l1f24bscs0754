import MyEvents from './MyEvents.jsx';
import { PageHead, Person, showDate, showLevel } from './parts.jsx';

export default function Profile({ me, actions }) {
  const details = [
    ['Member ID', me.id],
    ['Email', me.email],
    ['Semester', me.semester],
    ['Interest', me.interest],
    ['Level', showLevel(me)],
    ['Skill level', `${me.skill} of 10`],
    ['Date of birth', me.dob ? showDate(me.dob) : 'Not given'],
    ['Meeting time', me.time || 'Not given'],
    ['GitHub / website', me.site || 'Not given'],
    ['Joined', showDate(me.joined)],
  ];
  return (
    <>
      <PageHead title="My Profile" button="Edit profile" onClick={() => actions.edit(me)} />
      <section className="panel">
        <Person user={me} detail={me.role === 'admin' ? 'Admin' : 'Student'} />
        <dl className="details">
          {details.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>
      {me.role === 'student' && <MyEvents />}
    </>
  );
}
