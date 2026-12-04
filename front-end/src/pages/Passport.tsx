import { passport, usePassport } from '@/core/passport';
import { PageHeader } from '@/components/PageHeader';

export default function Passport() {
  const p = usePassport();
  return (
    <div className="container">
      <PageHeader title="Visitor passport" lead="Stamps are saved in this browser. Connect an account later to keep them everywhere." />
      <div className="card stack">
        <div>
          <label htmlFor="name">Visitor name</label>
          <input id="name" type="text" key={p.name} defaultValue={p.name} onBlur={e => passport.setName(e.target.value)} placeholder="Your name" />
        </div>
        <div>
          <p id="prog" className="flush">{p.earned.length} of {p.definitions.length} stamps</p>
          <div className="progress" role="progressbar" aria-labelledby="prog" aria-valuemin={0} aria-valuemax={100} aria-valuenow={p.progress}><span style={{ width: `${p.progress}%` }} /></div>
        </div>
      </div>
      <ul className="grid stamps">
        {p.definitions.map(s => (
          <li key={s.id} className={`card${p.has(s.id) ? ' on' : ''}`}>
            <h2>{s.label}</h2>
            <p className="muted">{s.hint}</p>
            <span className={`badge${p.has(s.id) ? ' ok' : ''}`}>{p.has(s.id) ? 'Collected' : 'Not yet'}</span>
          </li>
        ))}
      </ul>
      <button className="btn" type="button" onClick={() => passport.reset()}>Reset stamps</button>
    </div>
  );
}
