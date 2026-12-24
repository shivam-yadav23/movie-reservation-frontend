"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type State<T> = { data?: T; error?: string; loading: boolean };

export function useLoad<T>(load: () => Promise<T>, key: string) {
  const [state, setState] = useState<State<T>>({ loading: true });
  const latest = useRef(load);
  const run = useRef(0);
  latest.current = load;

  const reload = useCallback(async () => {
    const current = ++run.current;
    setState((previous) => ({ ...previous, error: undefined, loading: true }));
    try {
      const data = await latest.current();
      if (current === run.current) setState({ data, loading: false });
    } catch (error) {
      if (current === run.current) {
        setState({ error: error instanceof Error ? error.message : "Something went wrong.", loading: false });
      }
    }
  }, []);

  useEffect(() => {
    void reload();
    return () => {
      run.current++;
    };
  }, [key, reload]);

  return { ...state, reload };
}
