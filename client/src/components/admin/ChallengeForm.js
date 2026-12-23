import React from "react";
import { useDispatch } from "react-redux";
import {
  createAdminMilestoneChallenge,
  updateAdminMilestoneChallenge,
} from "../../redux/thunks/adminThunks";
import { Field } from "../ui";
import FormDialog from "./FormDialog";
import { CheckField } from "./parts";
import { fromLines, idOf, levelName, toLines } from "./records";

const ChallengeForm = ({
  challenge,
  categories,
  levelsOf,
  onSaved,
  onClose,
}) => {
  const dispatch = useDispatch();
  const isNew = !challenge._id;

  const initial = {
    categoryId: idOf(challenge.categoryId),
    levelId: idOf(challenge.levelId),
    title: challenge.title || "",
    description: challenge.description || "",
    requirements: toLines(challenge.requirements),
    resources: toLines(challenge.resources),
    tags: toLines(challenge.tags),
    difficulty: challenge.difficulty || "beginner",
    isActive: challenge.isActive !== false,
  };

  const validate = (values) => ({
    ...(!values.title.trim() && { title: "Give the challenge a title." }),
  });

  const save = async (values) => {
    const payload = {
      ...values,
      requirements: fromLines(values.requirements, challenge.requirements),
      resources: fromLines(values.resources, challenge.resources),
      tags: fromLines(values.tags, challenge.tags),
    };
    const record = await dispatch(
      isNew
        ? createAdminMilestoneChallenge(payload)
        : updateAdminMilestoneChallenge({ id: challenge._id, payload }),
    ).unwrap();
    onSaved(record, `${payload.title} is saved.`);
  };

  return (
    <FormDialog
      title={isNew ? "Add a challenge" : `Edit ${challenge.title}`}
      initial={initial}
      validate={validate}
      onSave={save}
      onClose={onClose}
    >
      {({ field, values, set }) => (
        <>
          <div className="grid gap-6 sm:grid-cols-2">
            <Field
              {...field("categoryId")}
              as="select"
              label="Category"
              disabled
            >
              <option value="">No category</option>
              {categories.map(({ _id, name }) => (
                <option key={_id} value={_id}>
                  {name}
                </option>
              ))}
            </Field>
            <Field
              {...field("levelId")}
              as="select"
              label="Level"
              hint="A challenge cannot move to another level."
              disabled
            >
              <option value="">No level</option>
              {levelsOf(values.categoryId).map((level) => (
                <option key={level._id} value={level._id}>
                  {levelName(level)}
                </option>
              ))}
            </Field>
          </div>
          <Field
            {...field("title")}
            label="Title"
            data-autofocus={isNew || undefined}
          />
          <Field
            {...field("description")}
            as="textarea"
            rows={5}
            label="Description"
            optional
          />
          <Field
            {...field("requirements")}
            as="textarea"
            rows={4}
            label="Requirements"
            hint="One per line."
            optional
          />
          <Field
            {...field("resources")}
            as="textarea"
            rows={4}
            label="Resources"
            hint="One per line."
            optional
          />
          <div className="grid gap-6 sm:grid-cols-2">
            <Field
              {...field("tags")}
              as="textarea"
              rows={3}
              label="Tags"
              hint="One per line."
              optional
            />
            <Field {...field("difficulty")} as="select" label="Difficulty">
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </Field>
          </div>
          <CheckField
            label="Teams can see it"
            hint="Turn this off to hide the challenge and keep the submissions."
            checked={values.isActive}
            onChange={(checked) => set("isActive", checked)}
          />
        </>
      )}
    </FormDialog>
  );
};

export default ChallengeForm;
