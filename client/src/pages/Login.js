import React, { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { login } from "../redux/thunks/authThunks";
import FormMessage from "../components/account/FormMessage";
import PasswordField from "../components/account/PasswordField";
import ProviderButtons from "../components/account/ProviderButtons";
import { showErrors } from "../components/account/formHelpers";
import { Button, Field } from "../components/ui";
import { contacts } from "../content/site";
import { selectAuthActionLoading } from "../redux/selectors/authSelectors";
import { readItem } from "../utils/storage";

const LAST_ROUTE_KEY = "lastRoute.v1";

const loginMessage = (reason) => {
  if (/invalid credentials/i.test(reason)) {
    return "Invalid credentials. Check your username and password, then try again.";
  }
  if (/too many login/i.test(reason)) {
    return "There were too many tries. Wait 5 minutes, then try again.";
  }
  if (/^server/i.test(reason)) {
    return "We have a problem on our side. Please try again in a few minutes.";
  }
  return reason;
};

const Login = () => {
  const [searchParams] = useSearchParams();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  // Google and GitHub logins that fail come back here with ?error=. Its text is
  // technical and anyone can write it into a link, so it is never shown.
  const [error, setError] = useState(() =>
    searchParams.has("error")
      ? "The login with Google or GitHub did not work. Try it again, or use your username and password."
      : "",
  );
  const dispatch = useDispatch();
  const actionLoading = useSelector(selectAuthActionLoading);
  const navigate = useNavigate();
  const messageRef = useRef(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const missing = {
      ...(!username && { username: "Type your username." }),
      ...(!password && { password: "Type your password." }),
    };
    showErrors(e.currentTarget, setFieldErrors, missing);
    if (Object.keys(missing).length) return;

    try {
      await dispatch(login({ username, password })).unwrap();
      const lastRoute = readItem(LAST_ROUTE_KEY);
      navigate(lastRoute || "/dashboard");
    } catch (err) {
      flushSync(() => setError(loginMessage(err || "Login failed")));
      messageRef.current?.focus();
    }
  };

  const handleOAuthLogin = async (provider) => {
    setError("");

    const returnTo = readItem(LAST_ROUTE_KEY) || "/dashboard";
    const apiBase = process.env.REACT_APP_API_URL || "";
    window.location.href = `${apiBase}/api/auth/oauth/${provider}/start?returnTo=${encodeURIComponent(returnTo)}`;
  };

  return (
    <div className="shell grid gap-10 pb-20 pt-10 sm:pt-16 lg:grid-cols-2 lg:gap-16">
      <div>
        <h1 className="text-3xl font-extralight">Log in</h1>
        <p className="mt-3 max-w-text text-lg">
          Use the username and password of your team.
        </p>
        <p className="mt-6 hidden lg:block">
          No account yet?{" "}
          <Link to="/signup" className="link">
            Register your team
          </Link>
        </p>
      </div>

      <div className="w-full max-w-md lg:pt-2">
        {error && (
          <FormMessage ref={messageRef} tone="bad" className="mb-6">
            {error}
          </FormMessage>
        )}
        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          <Field
            label="Username"
            name="username"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            error={fieldErrors.username}
          />
          <PasswordField
            label="Password"
            name="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={fieldErrors.password}
          />
          <Button
            type="submit"
            className="w-full"
            busy={actionLoading}
            busyLabel="Logging in"
          >
            Log in
          </Button>
        </form>

        <p className="mt-5 text-muted">
          Forgot your password?{" "}
          <a href={contacts.emailHref} className="link">
            Write to us
          </a>{" "}
          and we set a new one.
        </p>

        <div className="mt-10 border-t border-line pt-6">
          <p className="mb-4">Or log in with Google or GitHub.</p>
          <ProviderButtons onSelect={handleOAuthLogin} />
        </div>

        <p className="mt-10 lg:hidden">
          No account yet?{" "}
          <Link to="/signup" className="link">
            Register your team
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
