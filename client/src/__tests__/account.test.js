import React from "react";
import { act, cleanup, render, screen, waitFor, within } from "@testing-library/react";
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

// Login, signup, dashboard, submit and settings: the cases that go wrong in real use.

jest.mock("@vercel/analytics/react", () => ({ Analytics: () => null }), {
  virtual: true,
});

const inDays = (days) => new Date(Date.now() + days * 864e5).toISOString();

const ada = {
  id: "u1",
  username: "ada",
  role: "member",
  displayName: "Ada",
  email: "ada@demo.test",
  contactEmail: "ada@demo.test",
  members: [
    { _id: "m1", name: "One", role: "Frontend", githubUsername: "one", email: "one@demo.test", bio: "Hello" },
    { _id: "m2", name: "Two", role: "Backend", githubUsername: "two", email: "two@demo.test", bio: "Hi" },
  ],
  socialLinks: { instagram: "https://instagram.com/ada" },
};
const active = { _id: "w4", week_number: 4, title: "Reading list", deadlineDate: inDays(3), isActive: true };
const alsoOpen = { _id: "w5", week_number: 5 };
const closed = { _id: "w3", week_number: 3, title: "Expense tracker", deadlineDate: inDays(-5) };

const project = (id, week, extra = {}) => ({
  _id: id,
  user_id: { _id: "u1", username: "ada" },
  week_id: { ...week },
  github_repo_url: `https://github.com/ada/${id}`,
  github_live_demo_url: "",
  description: `Text of ${id}`,
  tags: ["web"],
  status: "pending",
  created_at: inDays(-1),
  updated_at: inDays(-1),
  ...extra,
});

const draftKey = (week, user = "u1") => `athena-draft:${user}:submit:${week}`;
const cloudinary = ["REACT_APP_CLOUDINARY_CLOUD_NAME", "REACT_APP_CLOUDINARY_UPLOAD_PRESET"];

let mock;

const sent = (method, url) =>
  mock.history[method]
    .filter((request) => request.url === url)
    .map((request) => JSON.parse(request.data));

const open = (path, { user = ada, projects = [], weeks = [active, closed], setup } = {}) => {
  cleanup();
  mock?.restore();
  window.history.pushState({}, "", path);
  mock = new MockAdapter(api, { onNoMatch: "throwException" });
  mock.onGet("/api/auth/me").reply(user ? 200 : 401, { user });
  mock.onGet("/api/milestones/overview").reply(200, []);
  setup?.(mock);
  mock.onGet("/api/weeks").reply(200, weeks);
  const week = weeks.find((item) => item.isActive);
  mock
    .onGet("/api/weeks/active")
    .reply(week ? 200 : 404, week || { message: "No active week found" });
  mock.onGet("/api/submissions/my-submissions").reply(200, projects);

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
  render(
    <Provider store={store}>
      <App />
    </Provider>,
  );
};

const goTo = (path) =>
  act(async () => {
    window.history.pushState({}, "", path);
    window.dispatchEvent(new PopStateEvent("popstate", { state: {} }));
  });

const repoField = () => screen.findByLabelText(/github repository/i, {}, { timeout: 4000 });
const descriptionField = () => screen.findByLabelText(/^description/i);
const press = async (name) => userEvent.click(await screen.findByRole("button", { name }));

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem("cookieConsent.v1", "accepted");
  window.scrollTo = jest.fn();
  cloudinary.forEach((name) => delete process.env[name]);
});

afterEach(() => {
  cleanup();
  mock?.restore();
  mock = undefined;
});

describe("login", () => {
  test("a failed Google or GitHub login gets a friendly message, not the raw text", async () => {
    open("/login?error=redirect_uri_mismatch%20secret", { user: null });

    expect(await screen.findByRole("alert")).toHaveTextContent(/google or github did not work/i);
    expect(document.body).not.toHaveTextContent(/redirect_uri_mismatch/);
  });

  test("an empty form marks the first field and sends nothing", async () => {
    open("/login", { user: null });
    const username = await screen.findByLabelText("Username");
    await userEvent.click(username.form.querySelector('button[type="submit"]'));

    expect(username).toHaveFocus();
    expect(username).toHaveAccessibleDescription(/type your username/i);
    expect(mock.history.post).toHaveLength(0);
  });
});

describe("signup", () => {
  const fill = async (values) => {
    await screen.findByLabelText(/team username/i);
    for (const [name, value] of Object.entries(values)) {
      await userEvent.type(document.querySelector(`input[name="${name}"]`), value);
    }
    await press(/create the account/i);
  };

  test("says which symbol a password can't have and sends nothing", async () => {
    open("/signup", { user: null });
    await fill({ username: "ada", password: "demo-1234", confirmPassword: "demo-1234" });

    const password = screen.getByLabelText("Password");
    expect(password).toHaveFocus();
    expect(password).toBeInvalid();
    expect(password).toHaveAccessibleDescription(/you can't use - here/i);
    expect(mock.history.post).toHaveLength(0);
  });

  test("a taken username is shown next to the username", async () => {
    open("/signup", {
      user: null,
      setup: (api) =>
        api.onPost("/api/auth/signup").reply(400, { message: "Username already exists" }),
    });
    await fill({ username: "ada", password: "demo1234", confirmPassword: "demo1234" });

    const username = screen.getByLabelText(/team username/i);
    await waitFor(() => expect(username).toHaveFocus());
    expect(username).toHaveAccessibleDescription(/another team has this username/i);
    expect(screen.getByLabelText("Password")).toHaveValue("demo1234");
  });
});

describe("dashboard", () => {
  const nextStep = () => screen.findByRole("region", { name: /your project/i });

  test("a team without a project is asked to submit and gets the guide", async () => {
    open("/dashboard");

    expect(within(await nextStep()).getByRole("link", { name: /submit your project/i })).toHaveAttribute(
      "href",
      "/submit?week=w4",
    );
    expect(screen.getByRole("heading", { name: /new here/i })).toBeInTheDocument();
  });

  test("a rejected project shows the note and leads to the edit form", async () => {
    open("/dashboard", {
      projects: [
        project("s4", active, { status: "rejected", reviewerNotes: "Add a README." }),
        project("s3", closed, { status: "approved" }),
      ],
    });

    const region = await nextStep();
    expect(region).toHaveTextContent("Add a README.");
    expect(within(region).getByRole("link", { name: /fix and send again/i })).toHaveAttribute(
      "href",
      "/submit?week=w4&edit=s4",
    );
    expect(screen.queryByRole("heading", { name: /new here/i })).toBeNull();
    const earlier = screen.getByRole("region", { name: /earlier projects/i });
    expect(within(earlier).getAllByRole("listitem")).toHaveLength(1);
  });

  test("shows how far the team is in the milestones and continues there", async () => {
    const next = { levelId: "l2", levelNumber: 2, challengeId: "ch9", title: "Tic tac toe" };
    open("/dashboard", {
      setup: (api) =>
        api.onGet("/api/milestones/overview").reply(200, [
          { categoryId: "c1", name: "React", total: 8, sent: 3, approved: 2, rejected: 1, next },
          { categoryId: "c2", name: "Node.js", total: 5, sent: 0, approved: 0, rejected: 0, next },
        ]),
    });

    const region = await screen.findByRole("region", { name: "Your milestones" });
    await waitFor(() => expect(region).toHaveTextContent("3 of 8 sent, 2 approved, 1 not approved"));
    expect(region).toHaveTextContent("Next is level 2, Tic tac toe");
    expect(region).toHaveTextContent("Not started yet: Node.js");

    const link = within(region).getByRole("link", { name: "Continue with React" });
    link.addEventListener("click", (event) => event.preventDefault());
    await userEvent.click(link);
    expect(JSON.parse(localStorage.getItem(`athena-milestones-resume:${ada._id || ada.id}`))).toEqual({
      categoryId: "c1",
      levelId: "l2",
      challengeId: "ch9",
    });
  });

  test("the dashboard still works when the milestones do not load", async () => {
    open("/dashboard", {
      setup: (api) => api.onGet("/api/milestones/overview").reply(500),
    });
    expect(await screen.findByText(/could not load your milestones/i)).toBeInTheDocument();
    expect(await nextStep()).toBeInTheDocument();
  });

  test("a note on an approved project is shown too", async () => {
    open("/dashboard", {
      projects: [
        project("s4", active, { status: "approved", reviewerNotes: "Nice tests." }),
      ],
    });

    expect(await nextStep()).toHaveTextContent("Nice tests.");
  });

  test("a rejected project after the deadline offers no edit, because the server refuses it", async () => {
    const week = { ...active, deadlineDate: inDays(-1) };
    open("/dashboard", {
      weeks: [week],
      projects: [project("s4", week, { status: "rejected" })],
    });

    const region = await nextStep();
    expect(region).toHaveTextContent(/did not leave a note/i);
    expect(region).toHaveTextContent(/deadline has passed/i);
    expect(region.querySelector('a[href*="edit="]')).toBeNull();
  });

  test("old projects with missing data and no active week still show", async () => {
    open("/dashboard", {
      weeks: [closed],
      projects: [
        { _id: "old", user_id: "u1", week_id: null, github_repo_url: "https://github.com/a/b", status: "approved" },
      ],
    });

    expect(await screen.findByRole("heading", { level: 1, name: /no challenge is open/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Unknown week" })).toBeInTheDocument();
    expect(document.body).not.toHaveTextContent(/invalid date|undefined|null/i);
  });

  test("when projects can't load it does not say that nothing was submitted", async () => {
    open("/dashboard", {
      setup: (api) => api.onGet("/api/submissions/my-submissions").replyOnce(500, {}),
      projects: [project("s4", active)],
    });

    expect(await screen.findByText(/could not load your projects/i)).toBeInTheDocument();
    expect(screen.queryByText(/not submitted yet/i)).toBeNull();
    expect(screen.queryByRole("heading", { name: /new here/i })).toBeNull();

    await press(/try again/i);
    expect(await screen.findByText(/waiting for review/i)).toBeInTheDocument();
  });
});

describe("submit", () => {
  test("typed text comes back, survives a failed try and goes away after sending", async () => {
    open("/submit");
    await userEvent.type(await repoField(), "https://github.com/ada/new");
    await userEvent.type(await descriptionField(), "Half a sentence");

    open("/submit", {
      setup: (api) => {
        api.onPost("/api/submissions").replyOnce(500, {});
        api.onPost("/api/submissions").reply(201, { ...project("s4", active), user_id: "u1", week_id: "w4" });
      },
    });
    expect(await repoField()).toHaveValue("https://github.com/ada/new");
    expect(await descriptionField()).toHaveValue("Half a sentence");
    expect(screen.getByText(/we kept what you typed/i)).toBeInTheDocument();

    await press(/submit your project/i);
    expect(await screen.findByText(/your project was not sent/i)).toBeInTheDocument();
    expect(await descriptionField()).toHaveValue("Half a sentence");
    expect(localStorage.getItem(draftKey("w4"))).not.toBeNull();

    await press(/submit your project/i);
    expect(await screen.findByRole("heading", { level: 1, name: /your project is sent/i })).toBeInTheDocument();
    expect(localStorage.getItem(draftKey("w4"))).toBeNull();
    expect(window.location.pathname).toBe("/submit");
    expect(sent("post", "/api/submissions")[1]).toEqual({
      week_id: "w4",
      github_repo_url: "https://github.com/ada/new",
      github_live_demo_url: "",
      description: "Half a sentence",
      tags: [],
    });
  });

  test("kept text can be cleared", async () => {
    localStorage.setItem(draftKey("w4"), JSON.stringify({ repo: "https://github.com/ada/x" }));
    open("/submit");

    expect(await repoField()).toHaveValue("https://github.com/ada/x");
    await press("Clear it");
    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Clear it" }));

    expect(await repoField()).toHaveValue("");
    expect(await repoField()).toHaveFocus();
    expect(localStorage.getItem(draftKey("w4"))).toBeNull();
  });

  test("each week and each team keeps its own text", async () => {
    localStorage.setItem(draftKey("w4", "u2"), JSON.stringify({ description: "Other team" }));
    open("/submit", { weeks: [active, alsoOpen, closed] });
    expect(await descriptionField()).toHaveValue("");
    await userEvent.type(await descriptionField(), "For week four");

    await userEvent.selectOptions(screen.getByLabelText("Week"), "w5");
    expect(await descriptionField()).toHaveValue("");
    expect(window.location.search).toBe("?week=w5");

    await userEvent.selectOptions(screen.getByLabelText("Week"), "w4");
    expect(await descriptionField()).toHaveValue("For week four");
  });

  test("the first wrong field gets the focus and the message, and nothing is sent", async () => {
    open("/submit");
    await userEvent.type(await repoField(), "https://github.com/ada");
    await press(/submit your project/i);

    expect(await repoField()).toHaveFocus();
    expect(await repoField()).toHaveAccessibleDescription(/main address of your repository/i);
    expect(mock.history.post).toHaveLength(0);
  });

  test("an edit never shows the project that was open before", async () => {
    let answer;
    open("/submit?week=w4&edit=s4", {
      weeks: [active, alsoOpen],
      setup: (api) => {
        api.onGet("/api/submissions/s4").reply(200, project("s4", active));
        api.onGet("/api/submissions/s5").reply(
          () => new Promise((resolve) => (answer = () => resolve([200, project("s5", alsoOpen)]))),
        );
      },
    });
    expect(await descriptionField()).toHaveValue("Text of s4");

    await goTo("/submit?week=w5&edit=s5");
    await waitFor(() => expect(answer).toBeDefined());
    expect(screen.queryByDisplayValue("Text of s4")).toBeNull();

    await act(async () => answer());
    expect(await descriptionField()).toHaveValue("Text of s5");
  });

  test("an edit brings unsent text back and says so", async () => {
    localStorage.setItem(
      draftKey("w4"),
      JSON.stringify({
        repo: "https://github.com/ada/s4",
        description: "Better text",
        tags: ["web"],
        savedAt: Date.now() - 2 * 864e5,
      }),
    );
    open("/submit?week=w4&edit=s4", {
      setup: (api) => api.onGet("/api/submissions/s4").reply(200, project("s4", active)),
    });

    expect(await descriptionField()).toHaveValue("Better text");
    expect(screen.getByText(/changed the project after that/i)).toBeInTheDocument();
  });

  test("an edit opens after the login needed a refresh", async () => {
    open("/submit?week=w4&edit=s4", {
      projects: [project("s4", active)],
      setup: (api) =>
        api.onGet("/api/submissions/s4").reply(403, { message: "Submission not available" }),
    });

    expect(await descriptionField()).toHaveValue("Text of s4");
  });

  test("another team's project can't be edited", async () => {
    open("/submit?edit=s9", {
      setup: (api) =>
        api
          .onGet("/api/submissions/s9")
          .reply(200, project("s9", active, { user_id: { _id: "u9" }, status: "approved" })),
    });

    expect(await screen.findByText(/belongs to another team/i)).toBeInTheDocument();
    expect(screen.queryByLabelText(/github repository/i)).toBeNull();
  });

  test("a closed week has no form but still shows the unsent text", async () => {
    localStorage.setItem(draftKey("w3"), JSON.stringify({ description: "Too late" }));
    open("/submit?week=w3", { weeks: [closed] });

    expect(await screen.findByText(/week 3: expense tracker is closed/i)).toBeInTheDocument();
    expect(screen.getByText("Too late")).toBeInTheDocument();
    expect(screen.queryByLabelText(/github repository/i)).toBeNull();
  });

  test("a guest is asked to log in", async () => {
    open("/submit", { user: null });

    const main = within(await screen.findByRole("main"));
    expect(await main.findByRole("link", { name: "Log in" })).toHaveAttribute("href", "/login");
    expect(main.queryByLabelText(/github repository/i)).toBeNull();
  });
});

describe("settings", () => {
  const saved = (api) => api.onPut("/api/users/u1").reply(200, {});

  test("saves without picture upload set up, and the message stays", async () => {
    open("/settings", { setup: saved });
    const name = await screen.findByLabelText("Team name");
    await userEvent.type(name, " Team");
    await press(/save your changes/i);

    expect(await screen.findByText("Your changes are saved.")).toHaveFocus();
    expect(sent("put", "/api/users/u1")[0].displayName).toBe("Ada Team");
    expect(name).toBeEnabled();
    expect(screen.getByText("Your changes are saved.")).toBeInTheDocument();
  });

  test("asks before it removes a member, and the others keep every field", async () => {
    open("/settings", { setup: saved });

    await userEvent.click(await screen.findByText("One"));
    await press("Remove One");
    await press("Keep");
    expect(screen.getByText("One")).toBeInTheDocument();

    await press("Remove One");
    await press("Remove");
    expect(screen.getByRole("button", { name: /add a member/i })).toHaveFocus();
    await press(/save your changes/i);

    await waitFor(() => expect(sent("put", "/api/users/u1")).toHaveLength(1));
    expect(sent("put", "/api/users/u1")[0].members).toEqual([
      { name: "Two", role: "Backend", githubUsername: "two", email: "two@demo.test", bio: "Hi" },
    ]);
  });

  test("a new empty member goes away without a question", async () => {
    open("/settings");
    await press(/add a member/i);
    expect(screen.getAllByLabelText("Name")[2]).toHaveFocus();
    await press("Remove this member");

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getAllByLabelText("Name")).toHaveLength(2);
  });

  test("a wrong member email opens that member and stops the save", async () => {
    open("/settings", {
      user: { ...ada, members: [ada.members[0], { ...ada.members[1], email: "two" }] },
    });
    await press(/save your changes/i);

    const email = screen.getAllByLabelText(/^email/i)[1];
    expect(email).toHaveFocus();
    expect(email.closest("details")).toHaveAttribute("open");
    expect(mock.history.put).toHaveLength(0);
  });

  test("a picture that can't be uploaded does not stop the other changes", async () => {
    cloudinary.forEach((name) => (process.env[name] = "demo"));
    URL.createObjectURL = () => "blob:demo";
    URL.revokeObjectURL = () => {};
    const realFetch = global.fetch;
    global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 500 });

    open("/settings", { setup: saved });
    const picture = await screen.findByLabelText("Profile picture");
    await userEvent.upload(picture, new File(["x"], "team.png", { type: "image/png" }));
    await press(/save your changes/i);

    expect(await screen.findByText(/saved, but not every picture/i)).toBeInTheDocument();
    expect(picture).toHaveAccessibleDescription(/could not upload this picture/i);
    expect(sent("put", "/api/users/u1")[0]).toMatchObject({ displayName: "Ada", profileImageUrl: "" });
    global.fetch = realFetch;
  });

  test("a wrong current password is shown next to its field", async () => {
    open("/settings", {
      setup: (api) =>
        api
          .onPost("/api/auth/change-password")
          .reply(401, { message: "Current password is incorrect" }),
    });
    await userEvent.type(await screen.findByLabelText("Current password"), "wrong123");
    await userEvent.type(screen.getByLabelText("New password"), "demo12345");
    await userEvent.type(screen.getByLabelText("Repeat the new password"), "demo12345");
    await press(/change the password/i);

    const current = screen.getByLabelText("Current password");
    await waitFor(() => expect(current).toHaveFocus());
    expect(current).toHaveAccessibleDescription(/not your current password/i);
    expect(sent("post", "/api/auth/change-password")).toEqual([
      { currentPassword: "wrong123", newPassword: "demo12345" },
    ]);
  });
});
