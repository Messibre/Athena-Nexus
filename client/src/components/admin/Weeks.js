import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  selectAdminSubmissions,
  selectAdminWeeks,
} from "../../redux/selectors/adminSelectors";
import { deleteAdminWeek } from "../../redux/thunks/adminThunks";
import { formatDate, isPast } from "../../utils/dates";
import { Button, EmptyState, StatusTag } from "../ui";
import DeleteDialog from "./DeleteDialog";
import {
  DoneNotice,
  RowActions,
  RowList,
  SectionHeader,
  rowClass,
} from "./parts";
import { idOf, plural } from "./records";
import WeekForm from "./WeekForm";
import { weekName } from "../../utils/weeks";

const datesOf = ({ startDate, deadlineDate }) => {
  const start = formatDate(startDate);
  const end = formatDate(deadlineDate);
  if (start && end) return `${start} to ${end}`;
  if (end) return `Until ${end}`;
  return start ? `From ${start}, no deadline` : "No dates yet";
};

const Weeks = () => {
  const dispatch = useDispatch();
  const weeks = useSelector(selectAdminWeeks);
  const submissions = useSelector(selectAdminSubmissions);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [done, setDone] = useState("");

  const sorted = [...weeks].sort((a, b) => b.week_number - a.week_number);
  const submissionsOf = (week) =>
    submissions.filter((sub) => idOf(sub.week_id) === week._id).length;

  const remove = async () => {
    await dispatch(deleteAdminWeek(deleting._id)).unwrap();
    setDone(`${weekName(deleting)} is deleted.`);
    setDeleting(null);
  };

  return (
    <>
      <SectionHeader
        title="Weeks"
        actions={<Button onClick={() => setEditing({})}>Add week</Button>}
      />
      <DoneNotice onClose={() => setDone("")}>{done}</DoneNotice>

      {sorted.length ? (
        <RowList items={sorted} label="Weeks">
          {(week) => (
            <li
              key={week._id}
              className={`${rowClass} grid items-center gap-x-8 gap-y-2 lg:grid-cols-[minmax(0,1fr)_10rem_auto]`}
            >
              <div className="min-w-0">
                <h2 className="text-lg font-normal">{weekName(week)}</h2>
                <p>{datesOf(week)}</p>
                <p className="text-sm text-muted">
                  {plural(submissionsOf(week), "submission")}
                </p>
              </div>
              <div>
                {week.isActive &&
                  (isPast(week.deadlineDate) ? (
                    <StatusTag label="Active, but closed" tone="text-wait" />
                  ) : (
                    <StatusTag label="Active" tone="text-ok" />
                  ))}
              </div>
              <RowActions
                name={weekName(week)}
                onEdit={() => setEditing(week)}
                onDelete={() => setDeleting(week)}
              />
            </li>
          )}
        </RowList>
      ) : (
        <EmptyState title="No weeks yet" />
      )}

      {editing && (
        <WeekForm
          week={editing}
          weeks={sorted}
          onClose={() => setEditing(null)}
          onSaved={(message) => {
            setEditing(null);
            setDone(message);
          }}
        />
      )}
      {deleting && (
        <DeleteDialog
          name={weekName(deleting)}
          blocked={
            submissionsOf(deleting) > 0 &&
            `This week has ${plural(submissionsOf(deleting), "submission")}. A week with submissions cannot be deleted, so no team loses its work.`
          }
          onDelete={remove}
          onClose={() => setDeleting(null)}
        >
          This removes the week with its description, dates and helpful links. No
          team has submitted a project for it. You cannot undo this.
        </DeleteDialog>
      )}
    </>
  );
};

export default Weeks;
