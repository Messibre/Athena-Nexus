import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";

const WAIT = 250;

const read = (params, defaults) =>
  Object.fromEntries(
    Object.entries(defaults).map(([name, value]) => [
      name,
      params.get(name) ?? value,
    ]),
  );

// Keeps filters in the address, so a refresh or a shared link shows the same
// view. The address follows a moment after typing, because browsers limit how
// often it may change.
const useUrlState = (defaults) => {
  const [params, setParams] = useSearchParams();
  const [state, setState] = useState(() => read(params, defaults));
  const address = params.toString();
  const written = useRef(address);
  const latest = useRef(params);
  latest.current = params;

  // A link or the back button changed the address.
  useEffect(() => {
    if (address === written.current) return;
    written.current = address;
    setState(read(params, defaults));
  }, [address]);

  useEffect(() => {
    const timer = setTimeout(() => {
      const next = new URLSearchParams(latest.current);
      Object.entries(state).forEach(([name, value]) =>
        value === defaults[name] ? next.delete(name) : next.set(name, value),
      );
      if (next.toString() === written.current) return;
      written.current = next.toString();
      setParams(next, { replace: true });
    }, WAIT);
    return () => clearTimeout(timer);
  }, [state]);

  return [state, setState];
};

export default useUrlState;
