import React, { memo, useState } from "react";
import { ProjectImage } from "../ui";
import OutLink from "./OutLink";

// Many projects have no picture. Then the team name takes its place in large type.
const ProjectRow = ({ project }) => {
  const [broken, setBroken] = useState(false);
  const { team, text, tags, repoUrl, liveUrl, picture } = project;
  const hasPicture = picture && !broken;

  const name = (
    <h3
      tabIndex={-1}
      className={`min-w-0 scroll-mt-24 focus:outline-none ${hasPicture ? "text-xl font-light" : "text-2xl font-extralight"}`}
    >
      {team}
    </h3>
  );

  return (
    <li className="grid gap-5 border-t border-line py-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:gap-16 lg:py-12">
      {hasPicture ? (
        <ProjectImage
          src={picture}
          alt={`The project by ${team}`}
          className="aspect-[16/10] w-full"
          onError={() => setBroken(true)}
        />
      ) : (
        name
      )}
      <div className="min-w-0 space-y-3">
        {hasPicture && name}
        {text ? (
          <p className="whitespace-pre-line">{text}</p>
        ) : (
          <p className="text-muted">This team did not write a description.</p>
        )}
        {tags.length > 0 && (
          <p className="text-sm text-muted">{tags.join(", ")}</p>
        )}
        <p className="flex flex-wrap gap-x-6">
          {repoUrl && (
            <OutLink
              href={repoUrl}
              about={`by ${team}`}
              className="inline-flex min-h-touch items-center"
            >
              Code
            </OutLink>
          )}
          {liveUrl && (
            <OutLink
              href={liveUrl}
              about={`by ${team}`}
              className="inline-flex min-h-touch items-center"
            >
              Live site
            </OutLink>
          )}
        </p>
      </div>
    </li>
  );
};

export default memo(ProjectRow);
