import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { content } from '@/core/services';
import { passport } from '@/core/passport';
import { useAsync } from '@/core/useAsync';
import { PageHeader } from '@/components/PageHeader';
import { StatePanel } from '@/components/StatePanel';
import { StampEarned } from '@/components/StampEarned';

export default function Exhibitions() {
  const { data, loading } = useAsync(() => content.exhibitions(), []);
  const [zone, setZone] = useState('All levels');
  const { hash } = useLocation();
  const items = data ?? [];
  const zones = useMemo(() => ['All levels', ...new Set(items.map(i => i.zone))], [items]);
  const visible = items.filter(i => zone === 'All levels' || i.zone === zone);

  useEffect(() => { passport.stamp('exhibitions'); }, []);
  // Detective result links here with #<exhibition id>.
  useEffect(() => {
    if (!loading && hash) document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'center' });
  }, [loading, hash]);

  return (
    <div className="container">
      <PageHeader title="Exhibitions" lead="Five galleries across three levels." />
      <div className="chips" role="group" aria-label="Filter by level">
        {zones.map(z => (
          <button key={z} type="button" className="chip" aria-pressed={zone === z} onClick={() => setZone(z)}>{z}</button>
        ))}
      </div>
      {loading ? <StatePanel /> : (
        <div className="grid list">
          {visible.map(e => (
            <article key={e.id} id={e.id} className="card">
              <h2>{e.title}</h2>
              <p>{e.summary}</p>
              <div className="row">
                <span className="badge">{e.zone}</span>
                <span className="badge">{e.durationMin} min</span>
                <span className={`badge ${e.accessible ? 'ok' : 'warn'}`}>{e.accessible ? 'Step-free' : 'Stairs only'}</span>
              </div>
            </article>
          ))}
        </div>
      )}
      <StampEarned stampId="exhibitions" />
    </div>
  );
}
