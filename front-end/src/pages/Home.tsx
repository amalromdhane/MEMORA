import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { NAV_ITEMS } from '@/core/nav';

export default function Home() {
  // False on first paint so the year digits roll into place once.
  const [armed, setArmed] = useState(false);
  useEffect(() => { const t = setTimeout(() => setArmed(true), 350); return () => clearTimeout(t); }, []);

  return (
    <>
      <section className="hero container">
        <div className="copy">
          <h1>What will we <em>carry forward?</em></h1>
          <p className="lead">HUMANITY 2046 is a museum about the decades between now and then: what changed, who changed it, and what you would keep.</p>
          <div className="row">
            <Link className="btn primary" to="/exhibitions">Plan your visit</Link>
            <Link className="btn" to="/detective">Find your path</Link>
          </div>

        </div>
        <div className="era-art" aria-hidden="true">
          <div className="era-orbit" />
          <div className="era-year" aria-hidden="true">20<span className="roll"><span className={`reel${armed ? '' : ' pre'}`}><i>26</i><i>46</i></span></span></div>
        </div>
      </section>
      <section className="container section" aria-labelledby="explore">
        <h2 id="explore">Explore the museum</h2>
        <ul className="dir">
          {NAV_ITEMS.map(item => (
            <li key={item.path}><Link to={item.path}><span className="t">{item.label}</span><span className="b">{item.blurb}</span></Link></li>
          ))}
        </ul>
      </section>
    </>
  );
}
