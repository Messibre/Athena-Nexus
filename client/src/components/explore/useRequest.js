import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";

// Sends a request when "key" is set, and again when it changes. The data goes to
// the store. The status is "idle", "loading", "ready" or "failed".
const useRequest = (key, request) => {
  const dispatch = useDispatch();
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState({ run: null, status: "idle" });
  const run = key ? `${key}#${attempt}` : null;

  useEffect(() => {
    if (!run) return undefined;

    let current = true;
    const finish = (status) => () => {
      if (current) setResult({ run, status });
    };
    dispatch(request()).unwrap().then(finish("ready"), finish("failed"));
    return () => {
      current = false;
    };
  }, [dispatch, run]);

  const pending = run ? "loading" : "idle";
  return {
    status: result.run === run ? result.status : pending,
    retry: () => setAttempt((count) => count + 1),
  };
};

export default useRequest;
