import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { selectLeaderboard } from "../../redux/selectors/weeksSelectors";
import { fetchLeaderboard } from "../../redux/thunks/weeksThunks";

const SHOWN = 5;

// Nothing is shown when the ranking is empty or did not load.
const Ranking = ({ username }) => {
  const dispatch = useDispatch();
  const teams = useSelector(selectLeaderboard);

  useEffect(() => {
    dispatch(fetchLeaderboard());
  }, [dispatch]);

  if (!teams.length) return null;

  const rows = teams.filter(
    (team, index) => index < SHOWN || team.username === username,
  );

  return (
    <section aria-labelledby="ranking" className="self-start">
      <h2 id="ranking" className="text-xl font-light">
        Most approved projects
      </h2>
      <ol className="mt-3 border-t border-line">
        {rows.map((team) => {
          const isOwn = team.username === username;
          return (
            <li
              key={team.userId}
              className={`flex items-baseline gap-3 border-b border-line py-3 ${isOwn ? "font-normal text-strong" : ""}`}
            >
              <span className="w-6 shrink-0 tabular-nums">{team.rank}</span>
              <span className="min-w-0 flex-1 break-words">
                {team.displayName}
                {isOwn && " (you)"}
              </span>
              <span className="shrink-0 text-right tabular-nums">
                {team.projectCount}
                <span className="sr-only"> approved projects</span>
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
};

export default Ranking;
