import { useEffect, useState } from "react";

// Loads once when the component appears, and again after retry(). To load
// something else, give the component a new key, so old data is never shown for it.
export const useLoad = (load) => {
  const [state, setState] = useState({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let wanted = true;
    setState({ status: "loading" });
    load().then(
      (data) => wanted && setState({ status: "ready", data }),
      (error) => wanted && setState({ status: "failed", error }),
    );
    return () => {
      wanted = false;
    };
  }, [attempt]);

  return { ...state, retry: () => setAttempt((count) => count + 1) };
};
