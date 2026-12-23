import React from "react";
import { useDispatch } from "react-redux";
import {
  createAdminUser,
  updateAdminUser,
} from "../../redux/thunks/adminThunks";
import { Field } from "../ui";
import FormDialog from "./FormDialog";
import MembersField, { membersToSend, toMemberRows } from "./MembersField";
import { PASSWORD_HINT, passwordError } from "./password";
import { teamName } from "./records";

const emailError = (value) =>
  value.trim() &&
  !/^\S+@\S+$/.test(value.trim()) &&
  "Write a full email address, like name@example.com.";

const TeamForm = ({ team, onSaved, onClose }) => {
  const dispatch = useDispatch();
  const isNew = !team._id;

  const initial = {
    username: "",
    password: "",
    displayName: team.displayName || team.username || "",
    email: team.email || "",
    contactEmail: team.contactEmail || "",
    members: toMemberRows(team.members),
  };

  const validate = (values) =>
    Object.fromEntries(
      Object.entries({
        username:
          isNew && !values.username.trim() && "Write a username to log in with.",
        password: isNew && passwordError(values.password),
        email: emailError(values.email),
        contactEmail: emailError(values.contactEmail),
      }).filter(([, message]) => message),
    );

  const save = async (values) => {
    const username = isNew ? values.username : team.username;
    const profile = {
      displayName: values.displayName || username || "",
      email: values.email,
      contactEmail: values.contactEmail || values.email,
      members: membersToSend(values.members),
    };
    await dispatch(
      isNew
        ? createAdminUser({ username, password: values.password, ...profile })
        : updateAdminUser({ id: team._id, payload: profile }),
    ).unwrap();
    onSaved(`${profile.displayName} is saved.`);
  };

  return (
    <FormDialog
      title={isNew ? "Add a team" : `Edit ${teamName(team)}`}
      initial={initial}
      validate={validate}
      onSave={save}
      onClose={onClose}
    >
      {({ field, values, set }) => (
        <>
          <div className="grid gap-6 sm:grid-cols-2">
            {isNew ? (
              <>
                <Field
                  {...field("username")}
                  label="Username"
                  hint="The team logs in with it. It cannot change later."
                  autoComplete="off"
                  data-autofocus
                />
                <Field
                  {...field("password")}
                  label="Password"
                  hint={PASSWORD_HINT}
                  autoComplete="off"
                  spellCheck={false}
                />
              </>
            ) : (
              <Field
                label="Username"
                hint="It cannot change."
                value={team.username || ""}
                disabled
              />
            )}
            <Field
              {...field("displayName")}
              label="Team name"
              hint="Shown on the site. Empty means the username."
              optional
            />
            <Field {...field("email")} type="email" label="Email" optional />
            <Field
              {...field("contactEmail")}
              type="email"
              label="Contact email"
              hint="Empty means the same as the email."
              optional
            />
          </div>
          <MembersField
            members={values.members}
            onChange={(members) => set("members", members)}
          />
        </>
      )}
    </FormDialog>
  );
};

export default TeamForm;
