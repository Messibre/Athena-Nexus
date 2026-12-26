import React from "react";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import MockAdapter from "axios-mock-adapter";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import api from "../config/axios";
import App from "../App";
import adminReducer from "../redux/slices/adminSlice";
import authReducer from "../redux/slices/authSlice";
import milestonesReducer from "../redux/slices/milestonesSlice";
import submissionsReducer from "../redux/slices/submissionsSlice";
import themeReducer from "../redux/slices/themeSlice";
import weeksReducer from "../redux/slices/weeksSlice";

// Key user flows, checked by what is sent to the API and what the user sees.
// The payloads must stay exactly the same: the live API and stored data depend on them.

jest.mock("@vercel/analytics/react", () => ({ Analytics: () => null }), {
  virtual: true,
});

const member = {
  id: "u1",
  username: "ada",
  role: "member",
  displayName: "Ada",
  email: "ada@demo.test",
  contactEmail: "ada@demo.test",
  members: [
    {
      _id: "m1",
      name: "Demo One",
      role: "Frontend",
      githubUsername: "one",
      email: "one@demo.test",
      bio: "Hello",
    },
  ],
  socialLinks: { github: "https://github.com/ada", instagram: "https://instagram.com/ada" },
};
const admin = { ...member, id: "a1", username: "boss", role: "admin" };

const inDays = (days) => new Date(Date.now() + days * 864e5).toISOString();
const activeWeek = {
  _id: "w2",
  week_number: 2,
  title: "Reading list",
  description: "Build a list of books.",
  deadlineDate: inDays(3),
  resources: ["https://react.dev/learn"],
  isActive: true,
};
const oldWeek = {
  _id: "w1",
  week_number: 1,
  title: "Personal page",
  deadlineDate: inDays(-9),
  resources: [],
  isActive: false,
};
const mySubmission = {
  _id: "s1",
  week_id: { _id: "w2", week_number: 2, title: "Reading list" },
  user_id: { _id: "u1", username: "ada", displayName: "Ada" },
  github_repo_url: "https://github.com/ada/books",
  github_live_demo_url: "",
  description: "Our reading list",
  tags: ["web"],
  status: "pending",
  created_at: inDays(-1),
};
const category = { _id: "c1", key: "frontend", name: "Frontend", order: 1 };
const level = { _id: "l1", categoryId: "c1", levelNumber: 1, title: "Basics" };
const challenge = {
  _id: "ch1",
  categoryId: "c1",
  levelId: "l1",
  title: "Build a form",
  description: "Check the input.",
};

let mock;

const sent = (method, url) =>
  mock.history[method]
    .filter((request) => request.url === url)
    .map((request) => (request.data ? JSON.parse(request.data) : null));

const openApp = (path, { user = null } = {}) => {
  window.history.pushState({}, "", path);

  mock = new MockAdapter(api, { onNoMatch: "throwException" });
  if (user) mock.onGet("/api/auth/me").reply(200, { user });
  else mock.onGet("/api/auth/me").reply(401, { message: "Unauthorized" });
  mock.onGet("/api/weeks").reply(200, [activeWeek, oldWeek]);
  mock.onGet("/api/weeks/active").reply(200, activeWeek);
  mock.onGet("/api/weeks/leaderboard").reply(200, []);
  mock.onGet("/api/weeks/stats/public").reply(200, {});
  mock.onGet("/api/submissions/my-submissions").reply(200, []);
  mock.onGet("/api/submissions/public").reply(200, []);
  mock.onGet("/api/milestones/submissions/public").reply(200, []);
  mock.onGet("/api/milestones/submissions/my").reply(200, []);
  mock.onGet("/api/milestones/categories").reply(200, [category]);
  mock.onGet("/api/milestones/categories/c1/levels").reply(200, [level]);
  mock.onGet("/api/milestones/levels/l1/challenges").reply(200, [challenge]);
  mock.onGet("/api/milestones/progress").reply(200, []);

  return () => {
    const store = configureStore({
      reducer: {
        admin: adminReducer,
        auth: authReducer,
        milestones: milestonesReducer,
        submissions: submissionsReducer,
        theme: themeReducer,
        weeks: weeksReducer,
      },
    });
    return render(
      <Provider store={store}>
        <App />
      </Provider>,
    );
  };
};

// Finds a control by its label, or by its placeholder when it has no label.
const field = async (label, placeholder) =>
  waitFor(
    () => {
      const found =
        screen.queryAllByLabelText(label, { selector: "input,textarea,select" })[0] ||
        (placeholder && screen.queryAllByPlaceholderText(placeholder)[0]);
      if (!found) throw new Error(`No field for ${label}`);
      return found;
    },
    { timeout: 4000 },
  );

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem("theme", "dark");
  localStorage.setItem("cookieConsent.v1", "accepted");
  localStorage.setItem("athena_seen_welcome_v2", "1");
  window.scrollTo = jest.fn();
  window.matchMedia =
    window.matchMedia ||
    (() => ({
      matches: false,
      addEventListener() {},
      removeEventListener() {},
      addListener() {},
      removeListener() {},
    }));
  window.IntersectionObserver =
    window.IntersectionObserver ||
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
});

afterEach(() => {
  cleanup();
  mock?.restore();
});

test("login sends username and password and opens the last page", async () => {
  localStorage.setItem("lastRoute.v1", "/challenges");
  const start = openApp("/login");
  mock.onPost("/api/auth/login").reply(200, { user: member });
  start();

  await userEvent.type(await field(/username/i, /username/i), "ada");
  await userEvent.type(await field(/^password/i, /password/i), "demo1234");
  await userEvent.click(await submitButton());

  await waitFor(() =>
    expect(sent("post", "/api/auth/login")).toEqual([
      { username: "ada", password: "demo1234" },
    ]),
  );
  await waitFor(() => expect(window.location.pathname).toBe("/challenges"));
});

test("a failed login says so and keeps the username", async () => {
  const start = openApp("/login");
  mock.onPost("/api/auth/login").reply(401, { message: "Invalid credentials" });
  start();

  await userEvent.type(await field(/username/i, /username/i), "ada");
  await userEvent.type(await field(/^password/i, /password/i), "wrong");
  await userEvent.click(await submitButton());

  expect((await screen.findAllByText(/invalid credentials/i)).length).toBeGreaterThan(0);
  expect(await field(/username/i, /username/i)).toHaveValue("ada");
});

test("signup sends the team as before", async () => {
  const start = openApp("/signup");
  mock.onPost("/api/auth/signup").reply(201, { user: member });
  start();

  await userEvent.type(await named("username"), "ada");
  await userEvent.type(await named("displayName"), "Ada");
  await userEvent.type(await named("password"), "demo1234");
  await userEvent.type(await named("confirmPassword"), "demo1234");
  await userEvent.type(await named("email"), "ada@demo.test");
  await userEvent.type(await named("members"), "One, Two, Three");
  await userEvent.click(await submitButton());

  await waitFor(() =>
    expect(sent("post", "/api/auth/signup")).toEqual([
      {
        username: "ada",
        password: "demo1234",
        displayName: "Ada",
        email: "ada@demo.test",
        members: "One, Two, Three",
      },
    ]),
  );
  await waitFor(() => expect(window.location.pathname).toBe("/dashboard"));
});

test("submit sends a new project for the active week", async () => {
  const start = openApp("/submit", { user: member });
  mock.onPost("/api/submissions").reply(201, { ...mySubmission, week_id: "w2" });
  start();

  await userEvent.type(
    await field(/github repo/i, /github\.com\/owner/i),
    "https://github.com/ada/books",
  );
  await userEvent.type(await field(/description/i, /description/i), "Our reading list");
  await userEvent.click(screen.getByRole("checkbox", { name: /web/i }));
  await userEvent.click(await submitButton());

  await waitFor(() =>
    expect(sent("post", "/api/submissions")).toEqual([
      {
        week_id: "w2",
        github_repo_url: "https://github.com/ada/books",
        github_live_demo_url: "",
        description: "Our reading list",
        tags: ["web"],
      },
    ]),
  );
});

test("a submission link with ?week= and ?edit= opens and updates that submission", async () => {
  const start = openApp("/submit?week=w2&edit=s1", { user: member });
  mock.onGet("/api/submissions/s1").reply(200, mySubmission);
  mock.onPut("/api/submissions/s1").reply(200, mySubmission);
  start();

  await waitFor(async () =>
    expect(await field(/github repo/i, /github\.com\/owner/i)).toHaveValue(
      "https://github.com/ada/books",
    ),
  );
  const description = await field(/description/i, /description/i);
  await userEvent.clear(description);
  await userEvent.type(description, "Better text");
  await userEvent.click(await submitButton());

  await waitFor(() =>
    expect(sent("put", "/api/submissions/s1")).toEqual([
      {
        github_repo_url: "https://github.com/ada/books",
        github_live_demo_url: "",
        description: "Better text",
        tags: ["web"],
      },
    ]),
  );
});

test("milestones sends a challenge and remembers where the team stopped", async () => {
  const start = openApp("/milestones", { user: member });
  mock.onPost("/api/milestones/submissions").reply(201, {});
  start();

  await userEvent.type(
    await field(/github repo/i, /github repo/i),
    "https://github.com/ada/form",
  );
  await userEvent.type(await field(/description/i, /description/i), "First try");
  await userEvent.click(await submitButton());

  await waitFor(() =>
    expect(sent("post", "/api/milestones/submissions")).toEqual([
      {
        challengeId: "ch1",
        repoUrl: "https://github.com/ada/form",
        demoUrl: "",
        notes: "First try",
      },
    ]),
  );
  expect(JSON.parse(localStorage.getItem("athena-milestones-resume:u1"))).toEqual({
    categoryId: "c1",
    levelId: "l1",
    challengeId: "ch1",
  });
});

test("the gallery can be searched and filtered by week", async () => {
  const start = openApp("/gallery");
  mock.onGet("/api/submissions/public").reply(200, [
    { ...mySubmission, status: "approved" },
    {
      ...mySubmission,
      _id: "s2",
      week_id: { _id: "w1", week_number: 1, title: "Personal page" },
      user_id: { _id: "u2", username: "loop", displayName: "Loop Lab" },
      description: "A page about us",
      tags: ["uiux"],
    },
  ]);
  start();

  expect(await screen.findByText("Our reading list")).toBeInTheDocument();
  expect(screen.getByText("A page about us")).toBeInTheDocument();

  const search = await field(/search/i, /search/i);
  await userEvent.type(search, "loop");
  await waitFor(() => expect(screen.queryByText("Our reading list")).toBeNull());
  expect(screen.getByText("A page about us")).toBeInTheDocument();
  await userEvent.clear(search);

  await userEvent.selectOptions(await field(/^week$/i), "w2");
  await waitFor(() => expect(screen.queryByText("A page about us")).toBeNull());
  expect(screen.getByText("Our reading list")).toBeInTheDocument();
});

test("settings saves the team without losing any field", async () => {
  process.env.REACT_APP_CLOUDINARY_CLOUD_NAME = "demo";
  process.env.REACT_APP_CLOUDINARY_UPLOAD_PRESET = "demo";
  const start = openApp("/settings", { user: member });
  mock.onPut("/api/users/u1").reply(200, member);
  start();

  const name = await field(/display name|team name/i, /display name/i);
  await userEvent.clear(name);
  await userEvent.type(name, "Ada Team");
  await userEvent.click(await submitButton());

  await waitFor(() => expect(sent("put", "/api/users/u1")).toHaveLength(1));
  expect(sent("put", "/api/users/u1")[0]).toEqual({
    displayName: "Ada Team",
    email: "ada@demo.test",
    contactEmail: "ada@demo.test",
    profileImageUrl: "",
    coverImageUrl: "",
    headline: "",
    bio: "",
    location: "",
    socialLinks: {
      website: "",
      github: "https://github.com/ada",
      linkedin: "",
      x: "",
      instagram: "https://instagram.com/ada",
    },
    members: [
      {
        name: "Demo One",
        role: "Frontend",
        githubUsername: "one",
        email: "one@demo.test",
        bio: "Hello",
      },
    ],
  });
});

const mockAdminData = () => {
  mock.onGet("/api/admin/stats").reply(200, { totalUsers: 1 });
  mock.onGet("/api/admin/users").reply(200, [member]);
  mock.onGet("/api/admin/submissions").reply(200, [mySubmission]);
  mock.onGet("/api/admin/milestones/submissions").reply(200, [
    {
      _id: "ms1",
      userId: { _id: "u1", username: "ada", displayName: "Ada" },
      categoryId: { _id: "c1", name: "Frontend" },
      levelId: { _id: "l1", levelNumber: 1, title: "Basics" },
      challengeId: { _id: "ch1", title: "Build a form" },
      repoUrl: "https://github.com/ada/form",
      status: "pending",
      createdAt: inDays(-1),
    },
  ]);
  mock.onGet("/api/admin/milestones/categories").reply(200, [category]);
  mock.onGet("/api/admin/milestones/levels").reply(200, [level]);
  mock.onGet("/api/admin/milestones/challenges").reply(200, [challenge]);
  mock.onGet("/api/feedback").reply(200, []);
};

test("an admin can approve a milestone submission", async () => {
  const start = openApp("/admin?tab=milestone-subs", { user: admin });
  mockAdminData();
  mock.onPut("/api/admin/milestones/submissions/ms1/status").reply(200, {});
  start();

  await approve(/build a form/i);

  await waitFor(() =>
    expect(sent("put", "/api/admin/milestones/submissions/ms1/status")).toHaveLength(1),
  );
  expect(
    sent("put", "/api/admin/milestones/submissions/ms1/status")[0],
  ).toMatchObject({ status: "approved" });
});

const named = (name) =>
  waitFor(() => {
    const element = document.querySelector(`input[name="${name}"]`);
    if (!element) throw new Error(`No input named ${name}`);
    return element;
  });

const submitButton = () =>
  waitFor(() => {
    const element = document.querySelector('main form button[type="submit"], [role="main"] form button[type="submit"]');
    if (!element) throw new Error("No submit button");
    return element;
  });

const approve = async (title) => {
  await waitFor(() =>
    expect(screen.queryAllByText(title).length).toBeGreaterThan(0),
  );
  const direct = screen.queryByRole("button", { name: /^approve/i });
  if (direct) return userEvent.click(direct);
  const select = screen
    .getAllByRole("combobox")
    .find((item) => within(item).queryByRole("option", { name: /^approved?$/i }));
  return userEvent.selectOptions(select, "approved");
};
