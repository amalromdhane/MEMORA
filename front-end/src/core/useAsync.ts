import { useEffect, useState } from 'react';

/** Runs `load` whenever `deps` change and ignores results from stale runs. */
export function useAsync<T>(load: () => Promise<T>, deps: unknown[]): { data: T | null; loading: boolean } {
  const [state, setState] = useState<{ data: T | null; loading: boolean }>({ data: null, loading: true });
  useEffect(() => {
    let live = true;
    setState(s => ({ ...s, loading: true }));
    load().then(
      data => { if (live) setState({ data, loading: false }); },
      () => { if (live) setState({ data: null, loading: false }); }
    );
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return state;
}
