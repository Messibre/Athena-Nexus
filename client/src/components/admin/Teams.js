import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  selectAdminMilestoneSubmissions,
  selectAdminSubmissions,
  selectAdminUsers,
} from "../../redux/selectors/adminSelectors";
import { deleteAdminUser } from "../../redux/thunks/adminThunks";
import { formatDate } from "../../utils/dates";
import { Button, EmptyState, Field } from "../ui";
import DeleteDialog from "./DeleteDialog";
import {
  DoneNotice,
  RowActions,
  RowButton,
  RowList,
  SectionHeader,
  rowClass,
} from "./parts";
import PasswordForm from "./PasswordForm";
import { idOf, matches, plural, teamName } from "./records";
import TeamForm from "./TeamForm";

const memberNames = (team) =>
  (team.members || [])
    .map((member) => member?.name)
    .filter(Boolean)
    .join(", ");

const Teams = ({ reload }) => {
  const dispatch = useDispatch();
  const teams = useSelector(selectAdminUsers);
  const submissions = useSelector(selectAdminSubmissions);
  const milestoneSubmissions = useSelector(selectAdminMilestoneSubmissions);
  const [search, setSearch] = useState("");
  // What is open: { kind: "edit" | "password" | "delete", team } or null.
  const [open, setOpen] = useState(null);
  const [done, setDone] = useState("");

  const found = teams.filter((team) =>
    matches(
      search,
      team.username,
      team.displayName,
      team.email,
      team.contactEmail,
      memberNames(team),
    ),
  );
  const weeklyOf = (team) =>
    submissions.filter((sub) => idOf(sub.user_id) === team._id).length;
  const milestonesOf = (team) =>
    milestoneSubmissions.filter((sub) => idOf(sub.userId) === team._id).length;

  const close = () => setOpen(null);
  const finish = (message) => {
    setOpen(null);
    setDone(message);
  };

  const remove = async () => {
    await dispatch(deleteAdminUser(open.team._id)).unwrap();
    finish(`${teamName(open.team)} is deleted.`);
  };

  const describe = (team) =>
    [
      plural(weeklyOf(team), "weekly submission"),
      milestonesOf(team) > 0 &&
        plural(milestonesOf(team), "milestone submission"),
    ]
      .filter(Boolean)
      .join(", ");

  return (
    <>
      <SectionHeader
        title="Teams"
        actions={
          <Button onClick={() => setOpen({ kind: "edit", team: {} })}>
            Add a team
          </Button>
        }
      />
      <DoneNotice onClose={() => setDone("")}>{done}</DoneNotice>

      {teams.length ? (
        <>
          <Field
            type="search"
            label="Search"
            placeholder="Team, member or email"
            className="max-w-text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <p role="status" className="py-4 text-muted">
            {found.length ? plural(found.length, "team") : "No team matches."}
          </p>
          {found.length > 0 && (
            <RowList items={found} label="Teams">
              {(team) => (
                <li
                  key={team._id}
                  className={`${rowClass} grid items-center gap-x-8 gap-y-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]`}
                >
                  <div className="min-w-0">
                    <h2 className="text-lg font-normal">{teamName(team)}</h2>
                    <p>
                      {team.username}
                      {team.created_at &&
                        `, joined ${formatDate(team.created_at)}`}
                    </p>
                    <p className="text-sm text-muted">{describe(team)}</p>
                  </div>
                  <div className="min-w-0">
                    <p>
                      {memberNames(team) || (
                        <span className="text-muted">No members listed</span>
                      )}
                    </p>
                    <p className="text-sm text-muted">
                      {team.contactEmail || team.email || "No email"}
                    </p>
                  </div>
                  <RowActions
                    name={teamName(team)}
                    onEdit={() => setOpen({ kind: "edit", team })}
                    onDelete={() => setOpen({ kind: "delete", team })}
                  >
                    <RowButton
                      onClick={() => setOpen({ kind: "password", team })}
                    >
                      New password
                      <span className="sr-only"> for {teamName(team)}</span>
                    </RowButton>
                  </RowActions>
                </li>
              )}
            </RowList>
          )}
        </>
      ) : (
        <EmptyState title="No teams yet">
          Teams show up here when they register. You can also add one yourself.
        </EmptyState>
      )}

      {open?.kind === "edit" && (
        <TeamForm
          team={open.team}
          onClose={close}
          onSaved={(message) => {
            finish(message);
            if (!open.team._id) reload("users");
          }}
        />
      )}
      {open?.kind === "password" && (
        <PasswordForm team={open.team} onClose={close} onSaved={finish} />
      )}
      {open?.kind === "delete" && (
        <DeleteDialog
          name={teamName(open.team)}
          blocked={
            weeklyOf(open.team) > 0 &&
            `This team has ${plural(weeklyOf(open.team), "weekly submission")}. A team with weekly submissions cannot be deleted, so its work is not lost.`
          }
          onDelete={remove}
          onClose={close}
        >
          <p>
            This removes the account {open.team.username}, its profile and{" "}
            {memberNames(open.team)
              ? `its members: ${memberNames(open.team)}`
              : "its members"}
            . They can no longer log in. You cannot undo this.
          </p>
          {milestonesOf(open.team) > 0 && (
            <p className="mt-3">
              Its {plural(milestonesOf(open.team), "milestone submission")} will
              stay, but without a team name.
            </p>
          )}
        </DeleteDialog>
      )}
    </>
  );
};

export default Teams;
