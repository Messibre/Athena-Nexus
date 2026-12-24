import React, { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Button } from "../ui";
import ProjectCard from "./ProjectCard";

const PAGE = 12;

// Most weeks have only a few projects, so they share one grid. Each project says
// which challenge it belongs to.
const ProjectList = ({ projects }) => {
  const [limit, setLimit] = useState(PAGE);
  const listRef = useRef(null);
  const more = Math.min(projects.length - limit, PAGE);

  const showMore = () => {
    flushSync(() => setLimit(limit + PAGE));
    listRef.current.querySelectorAll("h2")[limit]?.focus();
  };

  return (
    <div ref={listRef} className="space-y-10">
      <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {projects.slice(0, limit).map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </ul>
      {more > 0 && (
        <Button variant="secondary" onClick={showMore}>
          Show {more} more
        </Button>
      )}
    </div>
  );
};

export default ProjectList;
