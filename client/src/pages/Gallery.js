import React, { useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import Choices from "../components/explore/Choices";
import GalleryEmpty from "../components/explore/GalleryEmpty";
import GalleryFilters, {
  isFiltering,
  noFilters,
} from "../components/explore/GalleryFilters";
import ProjectList from "../components/explore/ProjectList";
import {
  fromMilestone,
  fromWeekly,
  inGroupOrder,
  matches,
} from "../components/explore/projects";
import useRequest from "../components/explore/useRequest";
import { Button, PageHeader } from "../components/ui";
import useUrlState from "../utils/useUrlState";
import { weekName } from "../utils/weeks";
import { selectPublicMilestoneSubmissions } from "../redux/selectors/milestonesSelectors";
import { selectPublicSubmissions } from "../redux/selectors/submissionsSelectors";
import { selectWeekById } from "../redux/selectors/weeksSelectors";
import { fetchPublicMilestoneSubmissions } from "../redux/thunks/milestonesThunks";
import { fetchPublicSubmissions } from "../redux/thunks/submissionsThunks";
import { fetchWeekById } from "../redux/thunks/weeksThunks";

const views = [
  { value: "weekly", label: "Weekly challenges" },
  { value: "milestones", label: "Milestones" },
];

const count = (number) => `${number} project${number === 1 ? "" : "s"}`;

const weeksIn = (submissions) => {
  const weeks = new Map(
    submissions
      .filter(({ week_id }) => week_id?._id)
      .map(({ week_id }) => [week_id._id, week_id]),
  );
  return [...weeks.values()].sort((a, b) => b.week_number - a.week_number);
};

const Gallery = () => {
  const { weekId } = useParams();
  const [filters, setFilters] = useUrlState({
    ...noFilters,
    view: "weekly",
    week: weekId || "all",
  });
  const { view } = filters;
  const [milestonesOpened, setMilestonesOpened] = useState(
    view === "milestones",
  );
  const summaryRef = useRef(null);
  const isWeekly = view === "weekly";

  const weekly = useSelector(selectPublicSubmissions);
  const milestones = useSelector(selectPublicMilestoneSubmissions);
  const loadWeekly = useRequest("weekly", fetchPublicSubmissions);
  const loadMilestones = useRequest(
    milestonesOpened && "milestones",
    fetchPublicMilestoneSubmissions,
  );
  const load = isWeekly ? loadWeekly : loadMilestones;

  const projects = useMemo(
    () =>
      inGroupOrder(
        isWeekly ? weekly.map(fromWeekly) : milestones.map(fromMilestone),
      ),
    [isWeekly, weekly, milestones],
  );
  const shown = useMemo(
    () => projects.filter((project) => matches(project, filters)),
    [projects, filters],
  );
  const kinds = useMemo(
    () => [...new Set(projects.flatMap((project) => project.kinds))].sort(),
    [projects],
  );
  const listedWeeks = useMemo(() => weeksIn(weekly), [weekly]);

  // A week without projects is not in the list. Its name needs one more request.
  const linkedWeek = useSelector((state) => selectWeekById(state, weekId));
  const isEmptyWeek =
    weekId &&
    loadWeekly.status === "ready" &&
    !listedWeeks.some(({ _id }) => _id === weekId);
  const loadWeek = useRequest(
    isEmptyWeek && !linkedWeek && `week:${weekId}`,
    () => fetchWeekById(weekId),
  );
  const weekOptions = listedWeeks.map((week) => ({
    value: week._id,
    label: weekName(week),
  }));
  if (weekId && !weekOptions.some(({ value }) => value === weekId)) {
    weekOptions.unshift({
      value: weekId,
      label: linkedWeek ? weekName(linkedWeek) : "This week",
    });
  }

  const shownWeekId = useRef(weekId);
  useEffect(() => {
    if (shownWeekId.current === weekId) return;
    shownWeekId.current = weekId;
    setFilters((current) => ({ ...current, week: weekId || "all" }));
  }, [weekId]);

  const changeView = (nextView) => {
    if (nextView === "milestones") setMilestonesOpened(true);
    setFilters(({ search }) => ({
      ...noFilters,
      view: nextView,
      search,
      week: (nextView === "weekly" && weekId) || "all",
    }));
  };

  const showAll = () => {
    setFilters({ ...noFilters, view });
    summaryRef.current?.focus();
  };

  const summary = () => {
    if (!projects.length) return "";
    return isFiltering(filters)
      ? `${shown.length} of ${count(projects.length)}`
      : count(projects.length);
  };

  return (
    <div className="shell pb-20">
      <PageHeader
        title="Gallery"
        actions={
          <Button to="/submit" className="whitespace-nowrap">
            Submit project
          </Button>
        }
      />

      <Choices
        label="Kind of project"
        options={views}
        value={view}
        onChange={changeView}
      />
      <GalleryFilters
        filters={filters}
        onChange={setFilters}
        weekOptions={isWeekly ? weekOptions : undefined}
        kindLabel={isWeekly ? "Type" : "Topic"}
        kindOptions={kinds}
        summary={summary()}
        summaryRef={summaryRef}
        onClear={shown.length && isFiltering(filters) ? showAll : undefined}
      />

      <div className="mt-3">
        {shown.length > 0 ? (
          <ProjectList
            key={Object.values(filters).join(" ")}
            projects={shown}
          />
        ) : (
          <GalleryEmpty
            load={load}
            filters={filters}
            onShowAll={showAll}
            week={linkedWeek}
            loadWeek={loadWeek}
            isEmpty={!projects.length}
          />
        )}
      </div>
    </div>
  );
};

export default Gallery;
