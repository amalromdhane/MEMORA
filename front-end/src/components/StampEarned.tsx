import { Link } from 'react-router-dom';
import { usePassport } from '@/core/passport';

/** Shows a small notice once a stamp is earned. */
export function StampEarned({ stampId }: { stampId: string }) {
  const p = usePassport();
  const label = p.definitions.find(d => d.id === stampId)?.label ?? '';
  return (
    <div role="status" aria-live="polite">
      {p.has(stampId) && <p className="badge ok">Stamp earned: {label}. <Link to="/passport">View passport</Link></p>}
    </div>
  );
}
