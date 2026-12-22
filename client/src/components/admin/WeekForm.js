import React from "react";
import { useDispatch } from "react-redux";
import {
  createAdminWeek,
  updateAdminWeek,
} from "../../redux/thunks/adminThunks";
import { Field } from "../ui";
import FormDialog from "./FormDialog";
import { CheckField } from "./parts";
import {
  fromDateField,
  fromLines,
  timeOf,
  toDateField,
  toLines,
  weekName,
} from "./records";

const WeekForm = ({ week, weeks, onSaved, onClose }) => {
  const dispatch = useDispatch();
  const isNew = !week._id;
  const activeWeek = weeks.find(
    (other) => other.isActive && other._id !== week._id,
  );
  const nextNumber = Math.max(0, ...weeks.map((one) => one.week_number || 0)) + 1;

  const initial = {
    week_number: String(isNew ? nextNumber : week.week_number ?? ""),
    title: week.title || "",
    description: week.description || "",
    startDate: toDateField(week.startDate),
    deadlineDate: toDateField(week.deadlineDate),
    resources: toLines(week.resources),
    isActive: Boolean(week.isActive),
  };

  const validate = (values) => ({
    ...(isNew &&
      !(parseInt(values.week_number, 10) > 0) && {
        week_number: "Write a number, 1 or higher.",
      }),
    ...(isNew &&
      weeks.some(
        (one) => one.week_number === parseInt(values.week_number, 10),
      ) && {
        week_number: "There is already a week with this number.",
      }),
    ...(!values.title.trim() && { title: "Give the week a title." }),
    ...(values.startDate &&
      values.deadlineDate &&
      timeOf(values.deadlineDate) <= timeOf(values.startDate) && {
        deadlineDate: "The deadline must be after the start.",
      }),
  });

  const save = async (values) => {
    const payload = {
      week_number: values.week_number
        ? parseInt(values.week_number, 10)
        : undefined,
      title: values.title,
      description: values.description,
      startDate: fromDateField(values.startDate, week.startDate),
      deadlineDate: fromDateField(values.deadlineDate, week.deadlineDate),
      resources: fromLines(values.resources, week.resources),
      isActive: values.isActive,
    };
    await dispatch(
      isNew
        ? createAdminWeek(payload)
        : updateAdminWeek({ id: week._id, payload }),
    ).unwrap();
    onSaved(
      isNew
        ? `Week ${payload.week_number} is saved. Edit it to make it this week's challenge.`
        : `Week ${payload.week_number} is saved.`,
    );
  };

  return (
    <FormDialog
      title={isNew ? "Add a week" : `Edit week ${week.week_number}`}
      initial={initial}
      validate={validate}
      onSave={save}
      onClose={onClose}
    >
      {({ field, values, set }) => (
        <>
          <div className="grid gap-6 sm:grid-cols-[8rem_minmax(0,1fr)]">
            <Field
              {...field("week_number")}
              label="Number"
              type="number"
              min={1}
              disabled={!isNew}
            />
            <Field
              {...field("title")}
              label="Title"
              data-autofocus={isNew || undefined}
            />
          </div>
          <Field
            {...field("description")}
            as="textarea"
            rows={6}
            label="Description"
            optional
          />
          <div className="grid gap-6 sm:grid-cols-2">
            <Field
              {...field("startDate")}
              type="datetime-local"
              label="Start"
              hint="In the time of this device."
              optional
            />
            <Field
              {...field("deadlineDate")}
              type="datetime-local"
              label="Deadline"
              hint="After this, teams cannot submit or change a project."
              optional
            />
          </div>
          <Field
            {...field("resources")}
            as="textarea"
            rows={4}
            label="Resources"
            hint="One link per line."
            optional
          />
          {isNew ? (
            <p className="text-muted">
              Teams see the week in the list of challenges as soon as you save
              it. To make it this week&apos;s challenge, save it and then edit
              it.
            </p>
          ) : (
            <CheckField
              label="This week's challenge"
              hint={
                activeWeek
                  ? `Only one week can be this. Now it is ${weekName(activeWeek)}. Turn it off there first.`
                  : "Teams see this week first when they open the challenges or submit a project."
              }
              disabled={Boolean(activeWeek) && !week.isActive}
              checked={values.isActive}
              onChange={(checked) => set("isActive", checked)}
            />
          )}
        </>
      )}
    </FormDialog>
  );
};

export default WeekForm;
