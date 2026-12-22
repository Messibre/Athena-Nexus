import React, { useEffect, useRef } from "react";
import { Button, PageHeader } from "../ui";
import { formatDateTime } from "../../utils/dates";

const ProjectSent = ({ week, status, edited }) => {
  const messageRef = useRef(null);

  useEffect(() => {
    messageRef.current.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, []);

  const live = status === "approved";
  const deadline = formatDateTime(week.deadlineDate);

  return (
    <div ref={messageRef} tabIndex={-1} className="shell pb-20 outline-none">
      <PageHeader
        title={edited ? "Your changes are saved" : "Your project is sent"}
      >
        {live
          ? "Your project is already in the gallery, and it shows your changes now."
          : "Now we review it. When it is approved, it appears in the gallery."}
      </PageHeader>
      <p className="max-w-text">
        {!live && "You can see the answer on your dashboard. "}
        {deadline && `You can change your project until ${deadline}.`}
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button to="/dashboard">Open your dashboard</Button>
        <Button to="/gallery" variant="secondary">
          Look at the gallery
        </Button>
      </div>
    </div>
  );
};

export default ProjectSent;
