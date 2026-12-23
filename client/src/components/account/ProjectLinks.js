import React from "react";

const external = { target: "_blank", rel: "noopener noreferrer" };

const ProjectLinks = ({ project, about, className = "", children }) => {
  const context = about && <span className="sr-only"> for {about}</span>;

  return (
    <p className={`flex flex-wrap gap-x-5 gap-y-2 ${className}`}>
      {project.github_repo_url && (
        <a href={project.github_repo_url} className="link" {...external}>
          Code{context}
        </a>
      )}
      {project.github_live_demo_url && (
        <a href={project.github_live_demo_url} className="link" {...external}>
          Live page{context}
        </a>
      )}
      {children}
    </p>
  );
};

export default ProjectLinks;
