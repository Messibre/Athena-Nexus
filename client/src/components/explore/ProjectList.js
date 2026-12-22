import React, { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Button } from "../ui";
import ProjectRow from "./ProjectRow";

const PAGE = 12;

const groupUp = (projects) =>
  projects.reduce((groups, project) => {
    const last = groups[groups.length - 1];
    if (last?.id === project.groupId) last.projects.push(project);
    else {
      groups.push({
        id: project.groupId,
        title: project.groupTitle,
        note: project.groupNote,
        projects: [project],
      });
    }
    return groups;
  }, []);

const ProjectList = ({ projects }) => {
  const [limit, setLimit] = useState(PAGE);
  const listRef = useRef(null);
  const more = Math.min(projects.length - limit, PAGE);

  const showMore = () => {
    flushSync(() => setLimit(limit + PAGE));
    listRef.current.querySelectorAll("h3")[limit]?.focus();
  };

  return (
    <div ref={listRef} className="space-y-20">
      {groupUp(projects.slice(0, limit)).map((group) => (
        <section key={group.id} aria-labelledby={`group-${group.id}`}>
          <h2
            id={`group-${group.id}`}
            className="mb-6 text-3xl font-extralight"
          >
            {group.title || group.note}
            {group.title && (
              <span className="mt-1 block text-lg font-light text-ink">
                {group.note}
              </span>
            )}
          </h2>
          <ul className="border-b border-line">
            {group.projects.map((project) => (
              <ProjectRow key={project.id} project={project} />
            ))}
          </ul>
        </section>
      ))}
      {more > 0 && (
        <Button variant="secondary" onClick={showMore}>
          Show {more} more
        </Button>
      )}
    </div>
  );
};

export default ProjectList;
