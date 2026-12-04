import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/PageHeader';

export default function NotFound() {
  return (
    <div className="container">
      <PageHeader title="Page not found" lead="This corridor leads nowhere yet." />
      <Link className="btn primary" to="/">Back to the lobby</Link>
    </div>
  );
}
