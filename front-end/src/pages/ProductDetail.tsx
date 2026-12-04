import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { content } from '@/core/services';
import { passport } from '@/core/passport';
import { useAsync } from '@/core/useAsync';
import { usd } from '@/core/format';
import { StatePanel } from '@/components/StatePanel';
import { StampEarned } from '@/components/StampEarned';

export default function ProductDetail() {
  const { id = '' } = useParams();
  const { data: product, loading } = useAsync(() => content.product(id), [id]);
  useEffect(() => { if (product) passport.stamp('products'); }, [product]);

  return (
    <div className="container section">
      <Link to="/products">‹ Back to catalogue</Link>
      {loading ? <StatePanel />
        : product ? (
          <>
            <article className="card">
              <span className="badge">{product.category}</span>
              <h1 className="product-title">{product.name}</h1>
              <p className="lead">{product.description}</p>
              <p><strong>{usd(product.price)}</strong></p>
              <h2>Specifications</h2>
              <dl>
                {Object.entries(product.specs).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
              </dl>
              <div className="chips">{product.tags.map(t => <span key={t} className="badge">{t}</span>)}</div>
            </article>
            <StampEarned stampId="products" />
          </>
        )
        : <StatePanel message="We could not find that product." />}
    </div>
  );
}
