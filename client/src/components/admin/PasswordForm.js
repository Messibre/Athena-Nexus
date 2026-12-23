import React from "react";
import { useDispatch } from "react-redux";
import { resetAdminUserPassword } from "../../redux/thunks/adminThunks";
import { Field } from "../ui";
import FormDialog from "./FormDialog";
import { PASSWORD_HINT, passwordError } from "./password";
import { teamName } from "./records";

const PasswordForm = ({ team, onSaved, onClose }) => {
  const dispatch = useDispatch();

  const validate = ({ newPassword }) => {
    const message = passwordError(newPassword);
    return message ? { newPassword: message } : {};
  };

  const save = async ({ newPassword }) => {
    await dispatch(
      resetAdminUserPassword({ id: team._id, payload: { newPassword } }),
    ).unwrap();
    onSaved(`${teamName(team)} has a new password.`);
  };

  return (
    <FormDialog
      title={`New password for ${teamName(team)}`}
      initial={{ newPassword: "" }}
      validate={validate}
      onSave={save}
      onClose={onClose}
      saveLabel="Set the password"
    >
      {({ field }) => (
        <>
          <p>
            The old password stops working at once. Send the new one to the
            team yourself.
          </p>
          <Field
            {...field("newPassword")}
            label="New password"
            hint={PASSWORD_HINT}
            autoComplete="off"
            spellCheck={false}
            data-autofocus
          />
        </>
      )}
    </FormDialog>
  );
};

export default PasswordForm;
