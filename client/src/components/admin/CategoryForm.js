import React from "react";
import { useDispatch } from "react-redux";
import {
  createAdminMilestoneCategory,
  updateAdminMilestoneCategory,
} from "../../redux/thunks/adminThunks";
import { Field } from "../ui";
import FormDialog from "./FormDialog";
import { CheckField } from "./parts";

// The server wants a unique key for every topic. Nobody sees it, so it is made
// from the name.
const keyFrom = (name) =>
  name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || `topic-${Date.now()}`;

const CategoryForm = ({ category, lastPlace, onSaved, onClose }) => {
  const dispatch = useDispatch();
  const isNew = !category._id;

  const initial = {
    name: category.name || "",
    description: category.description || "",
    // A new topic is still empty, so it goes last.
    order: String(category.order ?? (isNew ? lastPlace + 1 : "")),
    isActive: category.isActive !== false,
  };

  const validate = (values) => ({
    ...(!values.name.trim() && { name: "Give the topic a name." }),
  });

  const save = async (values) => {
    const payload = {
      ...values,
      key: category.key || keyFrom(values.name),
      order: values.order ? parseInt(values.order, 10) : 0,
    };
    const record = await dispatch(
      isNew
        ? createAdminMilestoneCategory(payload)
        : updateAdminMilestoneCategory({ id: category._id, payload }),
    )
      .unwrap()
      .catch((reason) => {
        throw /key already exists/i.test(reason)
          ? "Another topic has almost the same name. Choose a different one."
          : reason;
      });
    onSaved(record, `${payload.name} is saved.`);
  };

  return (
    <FormDialog
      title={isNew ? "Add topic" : `Edit ${category.name}`}
      initial={initial}
      validate={validate}
      onSave={save}
      onClose={onClose}
    >
      {({ field, values, set }) => (
        <>
          <Field
            {...field("name")}
            label="Name"
            data-autofocus={isNew || undefined}
          />
          <Field
            {...field("description")}
            as="textarea"
            rows={4}
            label="Description"
            optional
          />
          <Field
            {...field("order")}
            type="number"
            label="Place in the list"
            hint="Lower numbers come first."
            className="max-w-[16rem]"
            optional
          />
          <CheckField
            label="Teams can see it"
            checked={values.isActive}
            onChange={(checked) => set("isActive", checked)}
          />
        </>
      )}
    </FormDialog>
  );
};

export default CategoryForm;
