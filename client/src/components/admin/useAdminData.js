import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import {
  fetchAdminFeedback,
  fetchAdminMilestoneCategories,
  fetchAdminMilestoneChallenges,
  fetchAdminMilestoneLevels,
  fetchAdminMilestoneSubmissions,
  fetchAdminStats,
  fetchAdminSubmissions,
  fetchAdminUsers,
  fetchAdminWeeks,
} from "../../redux/thunks/adminThunks";
import { errorText } from "./records";

const loaders = {
  stats: fetchAdminStats,
  weeks: fetchAdminWeeks,
  users: fetchAdminUsers,
  submissions: fetchAdminSubmissions,
  milestoneSubmissions: fetchAdminMilestoneSubmissions,
  feedback: fetchAdminFeedback,
  categories: fetchAdminMilestoneCategories,
  levels: fetchAdminMilestoneLevels,
  challenges: fetchAdminMilestoneChallenges,
};

// The menu shows how much waits in each of these, so every section needs them.
const ALWAYS = ["submissions", "milestoneSubmissions", "feedback"];

// Loads each list once, when a section first needs it. A whole school can share
// one address and the API allows it 100 calls per 15 minutes.
const useAdminData = (needs) => {
  const dispatch = useDispatch();
  const asked = useRef(new Set());
  // One entry per list: "loading", "ready" or { error }.
  const [states, setStates] = useState({});

  const load = useCallback(
    async (name) => {
      asked.current.add(name);
      const update = (next) =>
        setStates((current) => ({ ...current, [name]: next }));
      setStates((current) =>
        current[name] === "ready"
          ? current
          : { ...current, [name]: "loading" },
      );
      try {
        await dispatch(loaders[name]()).unwrap();
        update("ready");
      } catch (error) {
        update({ error: errorText(error) });
      }
    },
    [dispatch],
  );

  useEffect(() => {
    [...new Set([...ALWAYS, ...needs])]
      .filter((name) => name === "stats" || !asked.current.has(name))
      .forEach(load);
  }, [needs, load]);

  return { states, load };
};

export default useAdminData;
