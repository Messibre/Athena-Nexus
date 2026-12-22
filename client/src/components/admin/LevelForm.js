import React from "react";
import { useDispatch } from "react-redux";
import {
  createAdminMilestoneLevel,
  updateAdminMilestoneLevel,
} from "../../redux/thunks/adminThunks";
import { Field } from "../ui";
import FormDialog from "./FormDialog";
import { CheckField } from "./parts";
import { idOf, levelName } from "./records";

const LevelForm = ({ level, categories, levels, onSaved, onClose }) => {
  const dispatch = useDispatch();
  const isNew = !level._id;

  const nextNumber = (categoryId) =>
    Math.max(
      0,
      ...levels
        .filter((one) => idOf(one.categoryId) === categoryId)
        .map((one) => one.levelNumber || 0),
    ) + 1;

  const initial = {
    categoryId: idOf(level.categoryId),
    levelNumber: String(
      isNew ? nextNumber(idOf(level.categoryId)) : level.levelNumber,
    ),
    title: level.title || "",
    description: level.description || "",
    isActive: level.isActive !== false,
  };

  const validate = (values) => ({
    ...(!(parseInt(values.levelNumber, 10) > 0) && {
      levelNumber: "Write a number, 1 or higher.",
    }),
    ...(!values.title.trim() && { title: "Give the level a title." }),
  });

  const save = async (values) => {
    const payload = {
      ...values,
      levelNumber: parseInt(values.levelNumber, 10),
    };
    const record = await dispatch(
      isNew
        ? createAdminMilestoneLevel(payload)
        : updateAdminMilestoneLevel({ id: level._id, payload }),
    ).unwrap();
    onSaved(record, `${levelName(payload)} is saved.`);
  };

  return (
    <FormDialog
      title={isNew ? "Add a level" : `Edit ${levelName(level)}`}
      initial={initial}
      validate={validate}
      onSave={save}
      onClose={onClose}
    >
      {({ field, values, set }) => (
        <>
          <Field
            {...field("categoryId")}
            as="select"
            label="Category"
            hint="A level cannot move to another category."
            disabled
          >
            <option value="">No category</option>
            {categories.map(({ _id, name }) => (
              <option key={_id} value={_id}>
                {name}
              </option>
            ))}
          </Field>
          <div className="grid gap-6 sm:grid-cols-[8rem_minmax(0,1fr)]">
            <Field
              {...field("levelNumber")}
              type="number"
              min={1}
              label="Number"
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
            rows={4}
            label="Description"
            optional
          />
          <CheckField
            label="Teams can see it"
            hint="Turn this off to hide the level and keep everything in it."
            checked={values.isActive}
            onChange={(checked) => set("isActive", checked)}
          />
        </>
      )}
    </FormDialog>
  );
};

export default LevelForm;
