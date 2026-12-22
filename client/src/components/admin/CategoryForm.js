import React from "react";
import { useDispatch } from "react-redux";
import {
  createAdminMilestoneCategory,
  updateAdminMilestoneCategory,
} from "../../redux/thunks/adminThunks";
import { Field } from "../ui";
import FormDialog from "./FormDialog";
import { CheckField } from "./parts";

const CategoryForm = ({ category, onSaved, onClose }) => {
  const dispatch = useDispatch();
  const isNew = !category._id;

  const initial = {
    key: category.key || "",
    name: category.name || "",
    description: category.description || "",
    order: String(category.order ?? ""),
    isActive: category.isActive !== false,
  };

  const validate = (values) => ({
    ...(!values.name.trim() && { name: "Give the category a name." }),
    ...(!values.key.trim() && { key: "Write a short key, like frontend." }),
  });

  const save = async (values) => {
    const payload = {
      ...values,
      order: values.order ? parseInt(values.order, 10) : 0,
    };
    const record = await dispatch(
      isNew
        ? createAdminMilestoneCategory(payload)
        : updateAdminMilestoneCategory({ id: category._id, payload }),
    ).unwrap();
    onSaved(record, `${payload.name} is saved.`);
  };

  return (
    <FormDialog
      title={isNew ? "Add a category" : `Edit ${category.name}`}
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
          <div className="grid gap-6 sm:grid-cols-2">
            <Field
              {...field("key")}
              label="Key"
              hint="A short name without spaces. No two categories share one."
            />
            <Field
              {...field("order")}
              type="number"
              label="Place in the list"
              hint="Lower numbers come first."
              optional
            />
          </div>
          <CheckField
            label="Teams can see it"
            hint="Turn this off to hide the category and keep everything in it."
            checked={values.isActive}
            onChange={(checked) => set("isActive", checked)}
          />
        </>
      )}
    </FormDialog>
  );
};

export default CategoryForm;
