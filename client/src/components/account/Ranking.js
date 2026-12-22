import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { selectLeaderboard } from "../../redux/selectors/weeksSelectors";
import { fetchLeaderboard } from "../../redux/thunks/weeksThunks";

const SHOWN = 5;

const projectsText = (count) =>
  `${count} approved project${count === 1 ? "" : "s"}`;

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
    <section aria-labelledby="ranking" className="mt-16">
      <h2 id="ranking" className="text-2xl font-extralight">
        Teams with the most approved projects
      </h2>
      <ol className="mt-4 border-t border-line">
        {rows.map((team) => {
          const isOwn = team.username === username;
          return (
            <li
              key={team.userId}
              className={`flex items-baseline gap-4 border-b border-line py-4 ${isOwn ? "font-normal text-strong" : ""}`}
            >
              <span className="w-8 shrink-0">{team.rank}</span>
              <span className="min-w-0 flex-1 break-words">
                {team.displayName}
                {isOwn && " (you)"}
              </span>
              <span className="shrink-0 text-right">
                {projectsText(team.projectCount)}
              </span>
            </li>
          );
        })}
      </ol>
      <p className="mt-3 text-sm text-muted">
        Weekly challenges and milestones count the same.
      </p>
    </section>
  );
};

export default Ranking;
