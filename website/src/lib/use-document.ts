import { useEffect, useState } from "react";

export interface DocumentState {
  text: string | null;
  loading: boolean;
  error: Error | null;
}

/** Fetch a seeded markdown document; null path = skip. */
export function useDocument(path: string | null): DocumentState {
  const [state, setState] = useState<DocumentState>({ text: null, loading: Boolean(path), error: null });

  useEffect(() => {
    if (!path) {
      setState({ text: null, loading: false, error: null });
      return;
    }
    let cancelled = false;
    setState({ text: null, loading: true, error: null });
    const base = import.meta.env.BASE_URL.endsWith("/") ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`;
    fetch(`${base}${path.startsWith("/") ? path.slice(1) : path}`)
      .then(async (res) => {
        if (!res.ok) throw new Error(`Could not load "${path}" (HTTP ${res.status}).`);
        return res.text();
      })
      .then((text) => {
        if (!cancelled) setState({ text, loading: false, error: null });
      })
      .catch((err: Error) => {
        if (!cancelled) setState({ text: null, loading: false, error: err });
      });
    return () => {
      cancelled = true;
    };
  }, [path]);

  return state;
}
