import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useSearchParams } from "react-router-dom";
import EditProject from "../components/account/EditProject";
import NewProject from "../components/account/NewProject";
import ProjectSent from "../components/account/ProjectSent";
import { useLoad } from "../components/account/useLoad";
import { Button, Loading, Notice, PageHeader } from "../components/ui";
import {
  selectAuthLoading,
  selectUser,
} from "../redux/selectors/authSelectors";
import { fetchWeeks } from "../redux/thunks/weeksThunks";

const Guest = () => (
  <div className="shell pb-20">
    <PageHeader title="Submit a project">
      Log in with your team's account first. Then you come back here.
    </PageHeader>
    <div className="flex flex-wrap gap-3">
      <Button to="/login">Log in</Button>
      <Button to="/signup" variant="secondary">
        Register your team
      </Button>
    </div>
    <p className="mt-8 max-w-text">
      No team yet? A team is three people. You build one project together for a
      weekly challenge, and we review it before it appears in the gallery.
    </p>
  </div>
);

const Submit = () => {
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const { key: visit } = useLocation();
  const user = useSelector(selectUser);
  const checkingAccount = useSelector(selectAuthLoading);
  const weeks = useLoad(() => dispatch(fetchWeeks()).unwrap());
  const [sent, setSent] = useState(null);

  const editId = searchParams.get("edit");

  if (!user && !checkingAccount) return <Guest />;
  if (!user || weeks.status === "loading") {
    return <Loading className="min-h-[70vh]" />;
  }
  if (weeks.status === "failed") {
    return (
      <div className="shell pb-20">
        <PageHeader title="Submit a project" />
        <Notice
          tone="bad"
          className="max-w-text"
          action={
            <Button variant="secondary" onClick={weeks.retry}>
              Try again
            </Button>
          }
        >
          We could not load the challenges.
        </Notice>
      </div>
    );
  }
  // Opening the page again, also from the menu, starts with an empty form.
  if (sent?.visit === visit) return <ProjectSent {...sent} />;

  const form = {
    user,
    weeks: Array.isArray(weeks.data) ? weeks.data : [],
    onSent: (result) => setSent({ ...result, visit }),
  };
  return editId ? (
    <EditProject key={editId} id={editId} {...form} />
  ) : (
    <NewProject {...form} />
  );
};

export default Submit;
