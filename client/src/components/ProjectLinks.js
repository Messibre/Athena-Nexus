import React from "react";
import OutLink from "./explore/OutLink";

// "about" tells screen readers whose links these are.
const ProjectLinks = ({
  repoUrl,
  liveUrl,
  about,
  className = "",
  children,
}) => (
  <p className={`flex flex-wrap gap-x-6 ${className}`}>
    {repoUrl && (
      <OutLink
        href={repoUrl}
        about={about}
        className="inline-flex min-h-touch items-center"
      >
        Code
      </OutLink>
    )}
    {liveUrl && (
      <OutLink
        href={liveUrl}
        about={about}
        className="inline-flex min-h-touch items-center"
      >
        Live site
      </OutLink>
    )}
    {children}
  </p>
);

export default ProjectLinks;
