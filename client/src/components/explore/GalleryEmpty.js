import React from "react";
import { Button, EmptyState, Loading, Notice } from "../ui";
import { isFiltering } from "./GalleryFilters";

const EmptyWeek = ({ week, loadWeek, onShowAll }) => {
  if (!week && loadWeek.status === "loading") {
    return <Loading label="Loading the week" shape="cards" />;
  }
  return (
    <EmptyState
      title={
        week
          ? `No projects from week ${week.week_number} yet`
          : "We could not find this week"
      }
      action={
        <Button variant="secondary" onClick={onShowAll}>
          Show all projects
        </Button>
      }
    />
  );
};

// What the gallery says when there is no project to show, and why.
const GalleryEmpty = ({
  load,
  filters,
  onShowAll,
  week,
  loadWeek,
  isEmpty,
}) => {
  if (load.status === "loading") {
    return <Loading label="Loading the projects" shape="cards" />;
  }
  if (load.status === "failed") {
    return (
      <Notice
        tone="bad"
        title="We could not load the projects"
        action={
          <Button variant="secondary" onClick={load.retry}>
            Try again
          </Button>
        }
      >
        Check your connection, then try again.
      </Notice>
    );
  }
  const onlyWeek = !isFiltering({ ...filters, week: "all" });
  if (filters.week !== "all" && onlyWeek) {
    return <EmptyWeek week={week} loadWeek={loadWeek} onShowAll={onShowAll} />;
  }
  if (isEmpty) {
    return <EmptyState title="No projects yet" />;
  }
  return (
    <EmptyState
      title="No project matches"
      action={
        <Button variant="secondary" onClick={onShowAll}>
          Show all projects
        </Button>
      }
    />
  );
};

export default GalleryEmpty;
