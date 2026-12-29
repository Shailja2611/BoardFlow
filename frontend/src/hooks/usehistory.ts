import { useCallback, useState } from "react";

export function useHistory<T>(initial: T) {
  const [state, setState] = useState({ past: [] as T[], present: initial, future: [] as T[] });

  // Save a new version; this clears anything that could be redone
  const commit = useCallback((update: (current: T) => T) => {
    setState((s) => ({ past: [...s.past, s.present], present: update(s.present), future: [] }));
  }, []);

  const undo = useCallback(() => {
    setState((s) => s.past.length === 0 ? s : {
      past: s.past.slice(0, -1),
      present: s.past[s.past.length - 1],
      future: [s.present, ...s.future],
    });
  }, []);

  const redo = useCallback(() => {
    setState((s) => s.future.length === 0 ? s : {
      past: [...s.past, s.present],
      present: s.future[0],
      future: s.future.slice(1),
    });
  }, []);

  return {
    present: state.present, commit, undo, redo,
    canUndo: state.past.length > 0, canRedo: state.future.length > 0,
  };
}