import React, { useEffect, useRef } from "react";
import { Button, PageHeader } from "../ui";

const ProjectSent = ({ status, edited }) => {
  const messageRef = useRef(null);

  useEffect(() => {
    messageRef.current.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, []);

  return (
    <div ref={messageRef} tabIndex={-1} className="shell pb-20 outline-none">
      <PageHeader
        title={edited ? "Your changes are saved" : "Your project is submitted"}
      >
        {status === "approved"
          ? "The gallery shows your changes now."
          : "The result of the review appears on your dashboard."}
      </PageHeader>
      <Button to="/dashboard">Open dashboard</Button>
    </div>
  );
};

export default ProjectSent;
