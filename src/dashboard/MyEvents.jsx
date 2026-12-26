// Upcoming events: a student can join or leave them
import { useState } from 'react';
import { Store } from '../store.js';
import { showDate } from './parts.jsx';

export default function MyEvents() {
  const [mine, setMine] = useState(() => Store.myEvents());

  const toggle = (id) => {
    Store.toggleEvent(id);
    setMine(Store.myEvents());
  };

  const card = (event) => {
    const joined = mine.includes(event.id);
    return (
      <li key={event.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, padding: '12px 0', borderTop: '1px solid rgba(128,128,128,0.25)' }}>
        <div>
          <strong>{event.title}</strong>
          <div>{showDate(event.date)} · {event.place}</div>
        </div>
        <button type="button" onClick={() => toggle(event.id)} style={{ padding: '8px 18px', borderRadius: 8, border: '1px solid #6C5CE7', cursor: 'pointer', background: joined ? 'transparent' : '#6C5CE7', color: joined ? '#6C5CE7' : '#fff' }}>
          {joined ? 'Leave' : 'Join'}
        </button>
      </li>
    );
  };

  const enrolled = Store.EVENTS.filter((e) => mine.includes(e.id));
  const others = Store.EVENTS.filter((e) => !mine.includes(e.id));

  return (
    <>
      <section className="panel">
        <h2>My events ({enrolled.length})</h2>
        {enrolled.length ? <ul style={{ listStyle: 'none', padding: 0 }}>{enrolled.map(card)}</ul> : <p>You have not joined any event yet.</p>}
      </section>
      <section className="panel">
        <h2>More upcoming events</h2>
        {others.length ? <ul style={{ listStyle: 'none', padding: 0 }}>{others.map(card)}</ul> : <p>You have joined every event.</p>}
      </section>
    </>
  );
}
