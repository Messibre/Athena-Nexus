import React, { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useNavigate, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { signup } from "../redux/thunks/authThunks";
import FormMessage from "../components/account/FormMessage";
import PasswordField from "../components/account/PasswordField";
import ProviderButtons from "../components/account/ProviderButtons";
import { isEmail, showErrors } from "../components/account/formHelpers";
import { passwordError, passwordHint } from "../components/account/passwordRule";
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
          username: "Another team has this username. Please choose a different one.",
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
    <div className="shell grid gap-10 pb-20 pt-10 sm:pt-16 lg:grid-cols-2 lg:gap-16">
      <div>
        <h1 className="text-3xl font-extralight">Register your team</h1>
        <p className="mt-3 max-w-text text-lg">
          A team is three people with one account. You all log in with the same
          username and password.
        </p>
        <p className="mt-6">
          Do you have an account?{" "}
          <Link to="/login" className="link">
            Log in
          </Link>
        </p>
        <div className="mt-8 max-w-md border-t border-line pt-6 lg:mt-12">
          <p className="mb-4">
            You can also start with Google or GitHub, and add your team in the
            settings later.
          </p>
          <ProviderButtons onSelect={handleOAuthSignup} />
        </div>
      </div>

      <div className="w-full max-w-md border-t border-line pt-10 lg:border-0 lg:pt-2">
        <form onSubmit={handleSubmit} noValidate className="space-y-6 [&_.control]:scroll-mt-32">
          <Field
            label="Team username"
            hint="You need this name to log in."
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            required
            {...field("username")}
          />
          <Field
            label="Team name"
            optional
            hint="Everyone sees this name in the gallery. If you leave it empty, we show your username."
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
            hint="So we can reach your team."
            autoComplete="email"
            {...field("email")}
          />
          <Field
            label="Names of your members"
            optional
            hint="Put a comma between the names. You can change them later."
            autoComplete="off"
            {...field("members")}
          />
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
            Create the account
          </Button>
        </form>
        <p className="mt-5 text-muted">
          Read what we store on the{" "}
          <Link to="/privacy" className="link">
            privacy
          </Link>{" "}
          page and the rules on the{" "}
          <Link to="/terms" className="link">
            terms
          </Link>{" "}
          page.
        </p>
      </div>
    </div>
  );
};

export default Signup;
