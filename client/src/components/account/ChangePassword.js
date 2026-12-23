import React, { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useDispatch } from "react-redux";
import { Button } from "../ui";
import { changePassword } from "../../redux/thunks/authThunks";
import FormMessage from "./FormMessage";
import { showErrors } from "./formHelpers";
import PasswordField from "./PasswordField";
import { passwordError, passwordHint } from "./passwordRule";

const empty = { currentPassword: "", newPassword: "", confirmPassword: "" };

const findErrors = ({ currentPassword, newPassword, confirmPassword }) => {
  const errors = {};
  if (!currentPassword) errors.currentPassword = "Type your current password.";
  if (passwordError(newPassword)) errors.newPassword = passwordError(newPassword);
  if (newPassword !== confirmPassword) {
    errors.confirmPassword = "The two new passwords are not the same.";
  }
  return errors;
};

const ChangePassword = ({ username }) => {
  const dispatch = useDispatch();
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);
  const messageRef = useRef(null);

  const field = (name) => ({
    name,
    value: values[name],
    onChange: (event) => {
      const { value } = event.target;
      setValues((current) => ({ ...current, [name]: value }));
      setErrors((current) => ({ ...current, [name]: "" }));
    },
    error: errors[name],
    required: true,
  });

  const tell = (tone, text) => {
    flushSync(() => setMessage({ tone, text }));
    messageRef.current.focus();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    setMessage(null);

    const found = findErrors(values);
    showErrors(form, setErrors, found);
    if (Object.keys(found).length) return;

    setBusy(true);
    try {
      await dispatch(
        changePassword({
          currentPassword: values.currentPassword,
          newPassword: values.newPassword,
        }),
      ).unwrap();
      setValues(empty);
      tell(
        "ok",
        "Your password is changed. Tell your team, because everyone needs the new one to log in.",
      );
    } catch (reason) {
      if (/current password is incorrect/i.test(reason)) {
        showErrors(form, setErrors, {
          currentPassword: "This is not your current password. Try it again.",
        });
      } else {
        tell(
          "bad",
          "We could not change your password. The old one still works. Check your connection and try again.",
        );
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="max-w-md space-y-6 [&_.control]:scroll-mt-32">
      <input
        type="text"
        name="username"
        autoComplete="username"
        value={username || ""}
        readOnly
        hidden
      />
      <PasswordField
        label="Current password"
        autoComplete="current-password"
        {...field("currentPassword")}
      />
      <PasswordField
        label="New password"
        hint={passwordHint}
        autoComplete="new-password"
        {...field("newPassword")}
      />
      <PasswordField
        label="Repeat the new password"
        autoComplete="new-password"
        {...field("confirmPassword")}
      />
      {message && (
        <FormMessage ref={messageRef} tone={message.tone}>
          {message.text}
        </FormMessage>
      )}
      <Button
        type="submit"
        variant="secondary"
        busy={busy}
        busyLabel="Changing the password"
      >
        Change the password
      </Button>
    </form>
  );
};

export default ChangePassword;
