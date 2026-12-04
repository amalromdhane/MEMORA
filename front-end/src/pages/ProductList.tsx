import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { content } from '@/core/services';
import { useAsync } from '@/core/useAsync';
import { usd } from '@/core/format';
import { PageHeader } from '@/components/PageHeader';
import { StatePanel } from '@/components/StatePanel';

export default function ProductList() {
  const { data, loading } = useAsync(() => content.products(), []);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const products = data ?? [];
  const categories = useMemo(() => ['All', ...new Set(products.map(p => p.category))], [products]);
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter(p => (category === 'All' || p.category === category)
      && (!q || p.name.toLowerCase().includes(q) || p.tags.some(t => t.includes(q))));
  }, [products, query, category]);

  return (
    <div className="container">
      <PageHeader title="Catalogue" lead="Smart products from the museum shop." />
      <div className="row filters">
        <div><label htmlFor="q">Search</label><input id="q" type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Name or tag" /></div>
        <div className="chips" role="group" aria-label="Filter by category">
          {categories.map(c => <button key={c} type="button" className="chip" aria-pressed={category === c} onClick={() => setCategory(c)}>{c}</button>)}
        </div>
      </div>
      {loading ? <StatePanel />
        : visible.length === 0 ? <StatePanel message="No products match. Try another search." />
        : (
          <div className="grid list">
            {visible.map(p => (
              <Link key={p.id} className="card link" to={`/products/${p.id}`}>
                <span className="badge">{p.category}</span>
                <h2>{p.name}</h2><p className="muted">{p.summary}</p>
                <strong>{usd(p.price)}</strong>
              </Link>
            ))}
          </div>
        )}
    </div>
  );
}
