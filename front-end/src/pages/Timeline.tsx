import { useEffect, useMemo, useState } from 'react';
import { content } from '@/core/services';
import { passport } from '@/core/passport';
import { useAsync } from '@/core/useAsync';
import { PageHeader } from '@/components/PageHeader';
import { StatePanel } from '@/components/StatePanel';
import { StampEarned } from '@/components/StampEarned';

const CATEGORIES = ['all', 'science', 'society', 'planet', 'culture'];

export default function Timeline() {
  const { data, loading } = useAsync(() => content.timeline(), []);
  const [filter, setFilter] = useState('all');
  useEffect(() => { passport.stamp('timeline'); }, []);
  const visible = useMemo(
    () => [...(data ?? [])].sort((a, b) => a.year - b.year).filter(e => filter === 'all' || e.category === filter),
    [data, filter]
  );

  return (
    <div className="container">
      <PageHeader title="Timeline" lead="Twenty years, eight turning points." />
      <div className="chips" role="group" aria-label="Filter by category">
        {CATEGORIES.map(c => (
          <button key={c} type="button" className="chip" aria-pressed={filter === c} onClick={() => setFilter(c)}>{c}</button>
        ))}
      </div>
      {loading ? <StatePanel />
        : visible.length === 0 ? <StatePanel message="No events in this category yet." />
        : (
          <ol className="tl">
            {visible.map(e => (
              <li key={e.id}>
                <span className="year">{e.year}</span>
                <div className="card"><h2>{e.title}</h2><p>{e.summary}</p><span className="badge">{e.category}</span></div>
              </li>
            ))}
          </ol>
        )}
      <StampEarned stampId="timeline" />
    </div>
  );
}
