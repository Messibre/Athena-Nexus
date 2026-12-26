import React from "react";
import {
  act,
  cleanup,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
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
import { fetchMyMilestoneSubmissions } from "../redux/thunks/milestonesThunks";

// Challenges, milestones and gallery, seen from the outside.

jest.mock("@vercel/analytics/react", () => ({ Analytics: () => null }), {
  virtual: true,
});

const ada = { id: "u1", username: "ada", role: "member", displayName: "Ada" };
const inDays = (days) => new Date(Date.now() + days * 864e5).toISOString();

const newest = { _id: "w3", week_number: 3, isActive: false };
const active = {
  _id: "w2",
  week_number: 2,
  title: "Reading list",
  description: "Build a list of books.",
  deadlineDate: inDays(3),
  resources: ["react.dev/learn"],
  isActive: true,
};
const closed = {
  _id: "w1",
  week_number: 1,
  title: "Personal page",
  deadlineDate: inDays(-9),
  isActive: false,
};

const place = { categoryId: "c1", levelId: "l1", challengeId: "ch2" };
const work = (challengeId, status, more = {}) => ({
  _id: `s-${challengeId}`,
  challengeId: { _id: challengeId },
  repoUrl: "https://github.com/ada/one",
  notes: "Sent text",
  status,
  ...more,
});

let mock;
let store;

const openApp = (path, { user = null, replies = {} } = {}) => {
  window.history.pushState({}, "", path);
  mock = new MockAdapter(api, { onNoMatch: "throwException" });
  mock.onPost("/api/auth/refresh").reply(401);
  mock.onGet("/api/auth/me").reply(user ? 200 : 401, { user });
  const get = {
    "/api/weeks": [newest, active, closed],
    "/api/submissions/my-submissions": [],
    "/api/submissions/public": [],
    "/api/milestones/submissions/public": [],
    "/api/milestones/submissions/my": [],
    "/api/milestones/categories": [{ _id: "c1", name: "Frontend" }],
    "/api/milestones/categories/c1/levels": [
      { _id: "l1", levelNumber: 1, title: "Basics" },
    ],
    "/api/milestones/levels/l1/challenges": [
      { _id: "ch1", title: "Build a form" },
      { _id: "ch2", title: "Build a table" },
      { _id: "ch3", title: "Build a menu" },
    ],
    ...replies,
  };
  Object.entries(get).forEach(([url, body]) =>
    typeof body === "number"
      ? mock.onGet(url).reply(body, {})
      : mock.onGet(url).reply(200, body),
  );

  store = configureStore({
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

const sent = (method, url) =>
  mock.history[method]
    .filter((request) => request.url === url)
    .map((request) => JSON.parse(request.data));

const main = () => within(screen.getByRole("main"));
const button = (name) => main().findByRole("button", { name });
const link = (name) => main().findByRole("link", { name });
const pageTitle = (name) => main().findByRole("heading", { level: 1, name });
const pressPhoneBack = () => {
  const event = new Event("app:mobile-back", { cancelable: true });
  act(() => {
    window.dispatchEvent(event);
  });
  return event.defaultPrevented;
};

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem("theme", "dark");
  localStorage.setItem("cookieConsent.v1", "accepted");
  window.scrollTo = jest.fn();
  window.innerWidth = 1024;
});

afterEach(() => {
  cleanup();
  mock.restore();
});

describe("challenges", () => {
  test("opens the active week, not the newest one", async () => {
    openApp("/challenges");

    expect(await pageTitle("Reading list")).toBeInTheDocument();
    expect(main().getAllByText("2 days left").length).toBeGreaterThan(0);
    expect(await link("Log in to submit")).toHaveAttribute("href", "/login");
    expect(main().getByRole("link", { name: /react\.dev/ })).toHaveAttribute(
      "href",
      "https://react.dev/learn",
    );
  });

  test("a week without a title or deadline shows no invalid date", async () => {
    openApp("/challenges");
    await userEvent.click(await link(/week 3/i));

    expect(await pageTitle("Week 3")).toBeInTheDocument();
    expect(main().getAllByText("No deadline").length).toBeGreaterThan(0);
    expect(main().queryByText(/invalid/i)).toBeNull();
  });

  test("an active week that is over is not called this week's challenge", async () => {
    openApp("/challenges", {
      replies: { "/api/weeks": [{ ...active, deadlineDate: inDays(-90) }] },
    });
    await pageTitle("Reading list");
    expect(main().queryByText(/this week's challenge/)).toBeNull();
  });

  test("a closed week says so and links to its projects", async () => {
    openApp("/challenges", { user: ada });
    await userEvent.click(await link(/week 1/i));

    expect(await link("View projects in gallery")).toHaveAttribute(
      "href",
      "/gallery/w1",
    );
    expect(main().getByText("Closed")).toBeInTheDocument();
    expect(main().queryByRole("link", { name: /submit/i })).toBeNull();
  });

  test("a team can edit what it sent for an open week", async () => {
    openApp("/challenges", {
      user: ada,
      replies: {
        "/api/submissions/my-submissions": [
          { _id: "s1", week_id: { _id: "w2" }, status: "pending" },
        ],
      },
    });

    expect(await link("Edit project")).toHaveAttribute(
      "href",
      "/submit?week=w2&edit=s1",
    );
  });

  test("never says a team sent nothing when its projects did not load", async () => {
    openApp("/challenges", {
      user: ada,
      replies: { "/api/submissions/my-submissions": 500 },
    });

    expect(
      await main().findByText("We could not load your project"),
    ).toBeInTheDocument();
    expect(main().queryByText(/did not submit/i)).toBeNull();
  });

  test("the address says which week is open, and back returns to the first one", async () => {
    openApp("/challenges");
    await pageTitle("Reading list");

    await userEvent.click(await link(/week 1/i));
    await pageTitle("Personal page");
    expect(window.location.search).toBe("?week=w1");

    act(() => window.history.back());
    expect(await pageTitle("Reading list")).toBeInTheDocument();
  });
});

describe("milestones", () => {
  const repo = () => main().findByLabelText("GitHub repository");

  test("typed text stays when the list of sent work loads again", async () => {
    openApp("/milestones", { user: ada });
    await userEvent.type(await repo(), "https://github.com/ada/typed");

    await act(() => store.dispatch(fetchMyMilestoneSubmissions()));

    expect(await repo()).toHaveValue("https://github.com/ada/typed");
  });

  test("a failed send keeps the text, also after a reload", async () => {
    openApp("/milestones", { user: ada });
    mock.onPost("/api/milestones/submissions").reply(500, {});
    await userEvent.type(await repo(), "https://github.com/ada/typed");
    await userEvent.click(await button("Submit for review"));
    expect(
      await main().findByText("We could not submit your work"),
    ).toBeInTheDocument();
    expect(await repo()).toHaveValue("https://github.com/ada/typed");

    cleanup();
    mock.restore();
    openApp("/milestones", { user: ada });
    expect(await repo()).toHaveValue("https://github.com/ada/typed");
  });

  test("one team never sees the text of another team", async () => {
    openApp("/milestones", { user: ada });
    await userEvent.type(await repo(), "https://github.com/ada/typed");

    cleanup();
    mock.restore();
    openApp("/milestones", { user: { ...ada, id: "u2" } });
    expect(await repo()).toHaveValue("");
  });

  test("a sent challenge clears the draft and opens the next one", async () => {
    openApp("/milestones", { user: ada });
    mock
      .onPost("/api/milestones/submissions")
      .reply(201, { ...work("ch1", "pending"), challengeId: "ch1" });
    await userEvent.type(await repo(), "https://github.com/ada/one");
    mock
      .onGet("/api/milestones/submissions/my")
      .reply(200, [work("ch1", "pending")]);
    await userEvent.click(await button("Submit for review"));

    await userEvent.click(await button("Go to Build a table"));
    expect(await repo()).toHaveValue("");
    expect(
      Object.keys(localStorage).filter((key) => key.includes("draft")),
    ).toEqual([]);
  });

  test("a wrong link is explained and nothing is sent", async () => {
    openApp("/milestones", { user: ada });
    await userEvent.type(await repo(), "https://example.com/ada");
    await userEvent.click(await button("Submit for review"));

    expect(await repo()).toHaveFocus();
    expect(await repo()).toHaveAccessibleDescription(
      /not a link to a GitHub repository/,
    );
    expect(
      mock.history.post.filter(({ url }) => /milestones/.test(url)),
    ).toEqual([]);
  });

  test("work that is not approved can be changed", async () => {
    localStorage.setItem("athena-milestones-resume:u1", JSON.stringify(place));
    openApp("/milestones", {
      user: ada,
      replies: {
        "/api/milestones/submissions/my": [
          work("ch1", "approved"),
          work("ch2", "rejected", { reviewerNotes: "Add labels." }),
        ],
      },
    });
    mock.onPut("/api/milestones/submissions/s-ch2").reply(200, {});

    expect(await main().findByText("Add labels.")).toBeInTheDocument();
    const notes = main().getByLabelText(/description/i);
    await userEvent.clear(notes);
    await userEvent.type(notes, "Labels added");
    await userEvent.click(await button("Save changes"));

    await waitFor(() =>
      expect(sent("put", "/api/milestones/submissions/s-ch2")).toEqual([
        {
          repoUrl: "https://github.com/ada/one",
          demoUrl: "",
          notes: "Labels added",
        },
      ]),
    );
  });

  test("text the server tidied up does not count as unsent", async () => {
    const saved = work("ch1", "pending", {
      repoUrl: "https://github.com/ada/two",
      notes: "New text",
    });
    openApp("/milestones", {
      user: ada,
      replies: { "/api/milestones/submissions/my": [work("ch1", "pending")] },
    });
    localStorage.setItem(
      "athena-milestones-resume:u1",
      JSON.stringify({ ...place, challengeId: "ch1" }),
    );
    mock.onPut("/api/milestones/submissions/s-ch1").reply(200, saved);

    const repo = await main().findByLabelText(/GitHub repository/);
    await userEvent.clear(repo);
    await userEvent.type(repo, "https://github.com/ada/two.git");
    mock.onGet("/api/milestones/submissions/my").reply(200, [saved]);
    await userEvent.click(await button("Save changes"));

    expect(await main().findByText("Your changes are saved")).toBeVisible();
    await waitFor(() => expect(repo).toHaveValue("https://github.com/ada/two"));
    await waitFor(() =>
      expect(main().queryByText(/changes here that you did not send/)).toBeNull(),
    );
  });

  test("approved work shows no form", async () => {
    localStorage.setItem(
      "athena-milestones-resume:u1",
      JSON.stringify({ ...place, challengeId: "ch1" }),
    );
    openApp("/milestones", {
      user: ada,
      replies: {
        "/api/milestones/submissions/my": [work("ch1", "approved")],
      },
    });

    expect(await main().findByText("Your work")).toBeInTheDocument();
    expect(main().queryByLabelText("GitHub repository")).toBeNull();
  });

  test("says where you are and leads to the next challenge", async () => {
    localStorage.setItem(
      "athena-milestones-resume:guest",
      JSON.stringify({ ...place, challengeId: "ch1" }),
    );
    openApp("/milestones");

    expect(await main().findByText("Frontend, level 1")).toBeInTheDocument();
    expect(main().getByText(/challenge 1 of 3/)).toBeInTheDocument();
    await userEvent.click(await button("Next challenge: Build a table"));

    expect(await main().findByText(/challenge 2 of 3/)).toBeInTheDocument();
    expect(await button(/^2 build a table/i)).toHaveAttribute("aria-current");
  });

  test("a link opens its challenge, also when the team stopped somewhere else", async () => {
    localStorage.setItem(
      "athena-milestones-resume:guest",
      JSON.stringify({ ...place, challengeId: "ch1" }),
    );
    openApp("/milestones?topic=c1&level=l1&challenge=ch3");

    expect(await main().findByText(/challenge 3 of 3/)).toBeInTheDocument();
    await userEvent.click(await button(/^2 build a table/i));
    expect(await main().findByText(/challenge 2 of 3/)).toBeInTheDocument();
    expect(window.location.search).toBe(
      "?topic=c1&level=l1&challenge=ch2",
    );
  });

  test("a later challenge says which one comes first", async () => {
    openApp("/milestones", { user: ada });
    await userEvent.click(await button(/^3 build a menu/i));

    expect(await button("Go to Build a form")).toBeInTheDocument();
    expect(main().queryByLabelText("GitHub repository")).toBeNull();
  });

  test("sent work can be changed, even when an earlier challenge is open", async () => {
    openApp("/milestones", {
      user: ada,
      replies: {
        "/api/milestones/submissions/my": [work("ch2", "pending")],
      },
    });
    await userEvent.click(await button(/^2 build a table/i));

    expect(await repo()).toHaveValue("https://github.com/ada/one");
  });

  test("the place of a guest moves to the team after login", async () => {
    const saved = JSON.stringify(place);
    localStorage.setItem("athena-milestones-resume:guest", saved);
    openApp("/milestones", { user: ada });

    await main().findByRole("heading", { level: 2, name: "Build a table" });
    expect(localStorage.getItem("athena-milestones-resume:u1")).toBe(saved);
    expect(localStorage.getItem("athena-milestones-resume:guest")).toBeNull();
  });

  test("the place of a guest never replaces the place of a team", async () => {
    const own = JSON.stringify(place);
    const guest = JSON.stringify({ ...place, challengeId: "ch1" });
    localStorage.setItem("athena-milestones-resume:u1", own);
    localStorage.setItem("athena-milestones-resume:guest", guest);
    openApp("/milestones", { user: ada });

    await main().findByRole("heading", { level: 2, name: "Build a table" });
    expect(localStorage.getItem("athena-milestones-resume:u1")).toBe(own);
    expect(localStorage.getItem("athena-milestones-resume:guest")).toBe(guest);
  });

  test("the phone back button goes from a challenge to the list", async () => {
    window.innerWidth = 360;
    openApp("/milestones");
    await userEvent.click(await button(/^\d build a table/i));

    expect(pressPhoneBack()).toBe(true);
    expect(pressPhoneBack()).toBe(false);
  });
});

describe("gallery", () => {
  const project = (id, more = {}) => ({
    _id: id,
    week_id: { _id: "w1", week_number: 1, title: "Personal page" },
    user_id: { username: id, displayName: `Team ${id}` },
    github_repo_url: `https://github.com/demo/${id}`,
    description: `Made by ${id}`,
    tags: ["web"],
    ...more,
  });

  test("filters can be reset at once", async () => {
    openApp("/gallery", {
      replies: {
        "/api/submissions/public": [
          project("a"),
          project("b", { tags: ["uiux"] }),
        ],
      },
    });
    expect(await main().findByText("2 projects")).toBeInTheDocument();

    await userEvent.selectOptions(main().getByLabelText("Type"), "UI/UX");
    expect(main().queryByText("Made by a")).toBeNull();
    await userEvent.type(main().getByLabelText("Search"), "nothing");
    expect(main().getByText("No project matches")).toBeInTheDocument();

    await userEvent.click(await button("Show all projects"));
    expect(main().getByText("2 projects")).toBeInTheDocument();
    expect(main().getByLabelText("Search")).toHaveValue("");
  });

  test("filters stay in the address and open again from a link", async () => {
    openApp("/gallery?search=chess&kind=Mobile");
    expect(await main().findByLabelText("Search")).toHaveValue("chess");
    expect(main().getByLabelText("Type")).toHaveValue("Mobile");

    await userEvent.clear(main().getByLabelText("Search"));
    await userEvent.type(main().getByLabelText("Search"), "todo");
    await waitFor(() =>
      expect(window.location.search).toBe("?search=todo&kind=Mobile"),
    );
    await userEvent.click(await button("Milestones"));
    await waitFor(() =>
      expect(window.location.search).toContain("view=milestones"),
    );
  });

  test("projects with missing data still show", async () => {
    openApp("/gallery", {
      replies: {
        "/api/submissions/public": [
          {
            _id: "old",
            week_id: null,
            user_id: null,
            github_repo_url: "https://github.com/demo/old",
          },
        ],
      },
    });

    expect(
      await main().findByRole("heading", { name: "Unknown team" }),
    ).toBeInTheDocument();
    expect(main().getByRole("link", { name: /^Code/ })).toHaveAttribute(
      "href",
      "https://github.com/demo/old",
    );
  });

  test("a long list starts short and can grow", async () => {
    openApp("/gallery", {
      replies: {
        "/api/submissions/public": Array.from({ length: 30 }, (_, index) =>
          project(`t${index}`),
        ),
      },
    });
    await userEvent.click(await button("Show 12 more"));

    expect(main().getAllByRole("heading", { level: 2 })).toHaveLength(24);
    expect(main().getByRole("heading", { name: "Team t12" })).toHaveFocus();
  });

  test("a week without projects says which week it is", async () => {
    openApp("/gallery/w2", {
      replies: {
        "/api/submissions/public": [project("a")],
        "/api/weeks/w2": active,
      },
    });

    expect(
      await main().findByText("No projects from week 2 yet"),
    ).toBeInTheDocument();
    await userEvent.click(await button("Show all projects"));
    expect(await main().findByText("Made by a")).toBeInTheDocument();
  });

  test("a failed load shows an error and no number", async () => {
    openApp("/gallery", { replies: { "/api/submissions/public": 500 } });

    expect(
      await main().findByText("We could not load the projects"),
    ).toBeInTheDocument();
    expect(main().queryByText(/\d+ project/)).toBeNull();
  });
});
