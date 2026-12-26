import React, { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useNavigate, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { signup } from "../redux/thunks/authThunks";
import FormMessage from "../components/account/FormMessage";
import PasswordField from "../components/account/PasswordField";
import ProviderButtons from "../components/account/ProviderButtons";
import { isEmail, showErrors } from "../components/account/formHelpers";
import { passwordError, passwordHint } from "../utils/password";
import { Button, Field } from "../components/ui";
import { selectAuthActionLoading } from "../redux/selectors/authSelectors";
import { readItem } from "../utils/storage";

const LAST_ROUTE_KEY = "lastRoute.v1";

const findErrors = ({ username, password, confirmPassword, email }) => {
  const errors = {
    username: username ? "" : "Choose a username.",
    password: passwordError(password),
    confirmPassword:
      password === confirmPassword ? "" : "The two passwords are not the same.",
    email:
      !email || isEmail(email)
        ? ""
        : "Write a full email address, like team@example.com.",
  };
  return Object.fromEntries(
    Object.entries(errors).filter(([, message]) => message),
  );
};

const Signup = () => {
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    confirmPassword: "",
    displayName: "",
    email: "",
    members: "",
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const actionLoading = useSelector(selectAuthActionLoading);
  const messageRef = useRef(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((data) => ({ ...data, [name]: value }));
    setFieldErrors((errors) => ({ ...errors, [name]: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    setError("");

    const errors = findErrors(formData);
    showErrors(form, setFieldErrors, errors);
    if (Object.keys(errors).length) return;

    try {
      await dispatch(
        signup({
          username: formData.username,
          password: formData.password,
          displayName: formData.displayName || formData.username,
          email: formData.email,
          members: formData.members,
        }),
      ).unwrap();
      const lastRoute = readItem(LAST_ROUTE_KEY);
      navigate(lastRoute || "/dashboard");
    } catch (err) {
      if (/username already exists/i.test(err)) {
        showErrors(form, setFieldErrors, {
          username:
            "Another team has this username. Please choose a different one.",
        });
        return;
      }
      flushSync(() =>
        setError(
          /^server/i.test(err)
            ? "We have a problem on our side. Please try again in a few minutes."
            : err || "Failed to create account",
        ),
      );
      messageRef.current?.focus();
    }
  };

  const handleOAuthSignup = async (provider) => {
    setError("");

    const returnTo = readItem(LAST_ROUTE_KEY) || "/dashboard";
    const apiBase = process.env.REACT_APP_API_URL || "";
    window.location.href = `${apiBase}/api/auth/oauth/${provider}/start?returnTo=${encodeURIComponent(returnTo)}`;
  };

  const field = (name) => ({
    name,
    value: formData[name],
    onChange: handleChange,
    error: fieldErrors[name],
  });

  return (
    <div className="shell pb-20 pt-8 sm:pt-10">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-3xl font-light">Register your team</h1>
        <p className="mb-6 mt-2">
          One account for your team of three. Already have one?{" "}
          <Link to="/login" className="link">
            Log in
          </Link>
        </p>
        <ProviderButtons
          onSelect={handleOAuthSignup}
          className="sm:grid-cols-2"
        />
        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-6 space-y-5 border-t border-line pt-6 [&_.control]:scroll-mt-32"
        >
          <div className="grid items-start gap-5 sm:grid-cols-2">
            <Field
              label="Team username"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              required
              {...field("username")}
            />
            <Field
              label="Team name"
              optional
              hint="Shown in the gallery."
              autoComplete="organization"
              {...field("displayName")}
            />
            <PasswordField
              label="Password"
              hint={passwordHint}
              autoComplete="new-password"
              required
              {...field("password")}
            />
            <PasswordField
              label="Repeat the password"
              autoComplete="new-password"
              required
              {...field("confirmPassword")}
            />
            <Field
              label="Contact email"
              type="email"
              optional
              autoComplete="email"
              {...field("email")}
            />
            <Field
              label="Members"
              optional
              hint="Names, separated by commas."
              autoComplete="off"
              {...field("members")}
            />
          </div>
          {error && (
            <FormMessage ref={messageRef} tone="bad">
              {error}
            </FormMessage>
          )}
          <Button
            type="submit"
            className="w-full"
            busy={actionLoading}
            busyLabel="Creating your account"
          >
            Register team
          </Button>
        </form>
        <p className="mt-4 text-sm text-muted">
          Read our{" "}
          <Link to="/privacy" className="link">
            privacy
          </Link>{" "}
          and{" "}
          <Link to="/terms" className="link">
            terms
          </Link>{" "}
          pages.
        </p>
      </div>
    </div>
  );
};

export default Signup;
