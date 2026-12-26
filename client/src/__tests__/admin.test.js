import React from "react";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import MockAdapter from "axios-mock-adapter";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { submissionsCsv } from "../components/admin/submissionsCsv";
import api from "../config/axios";
import AdminPanel from "../pages/AdminPanel";
import adminReducer from "../redux/slices/adminSlice";

const week3 = {
  _id: "w3",
  week_number: 3,
  title: "Expense tracker",
  startDate: "2026-01-01T08:00:30.123Z",
  deadlineDate: "2026-01-08T20:59:00.000Z",
  resources: ["Read this first:\nhttps://react.dev/learn"],
  isActive: false,
};
const week4 = {
  _id: "w4",
  week_number: 4,
  title: "Reading list",
  resources: [],
  isActive: true,
};
const week5 = { _id: "w5", week_number: 5 };

const fullMember = {
  _id: "m1",
  name: "Demo One",
  role: "Frontend",
  githubUsername: "one",
  email: "one@demo.test",
  bio: "Hello, I like CSS",
};
const oldMember = { _id: "m2", name: "Demo Two" };
const ada = {
  _id: "u1",
  username: "ada",
  displayName: "Ada",
  email: "ada@demo.test",
  contactEmail: "contact@demo.test",
  members: [fullMember, oldMember],
};
const loop = { _id: "u2", username: "loop", displayName: "Loop Lab" };

const submission = (id, user, week, sentAt, extra) => ({
  _id: id,
  user_id: user && { _id: user._id, username: user.username, displayName: user.displayName },
  week_id: { _id: week._id, week_number: week.week_number, title: week.title },
  github_repo_url: `https://github.com/demo/${id}`,
  github_live_demo_url: `https://${id}.demo.test`,
  description: `About ${id}`,
  status: "pending",
  created_at: sentAt,
  ...extra,
});
const newer = submission("newer", ada, week4, "2026-02-02T10:00:00Z");
const older = submission("older", loop, week3, "2026-01-02T10:00:00Z");
const approved = submission("approved", ada, week3, "2026-01-03T10:00:00Z", {
  status: "approved",
});

const category = { _id: "c1", key: "frontend", name: "Frontend", order: 1 };
const emptyCategory = { _id: "c2", key: "mobile", name: "Mobile", order: 2 };
const level = { _id: "l1", categoryId: "c1", levelNumber: 1, title: "Basics" };
const challenge = {
  _id: "ch1",
  categoryId: "c1",
  levelId: "l1",
  title: "Build a form",
  description: "Check the input.",
  requirements: ["Works with a keyboard, a mouse and touch", "Shows errors"],
  resources: ["https://demo.test/a,b"],
  tags: ["html", "css"],
  difficulty: "advanced",
};
const milestoneSubmission = {
  _id: "ms1",
  userId: { _id: "u1", username: "ada", displayName: "Ada" },
  categoryId: { _id: "c1", name: "Frontend" },
  levelId: { _id: "l1", levelNumber: 1, title: "Basics" },
  challengeId: { _id: "ch1", title: "Build a form" },
  repoUrl: "https://github.com/demo/form",
  status: "pending",
  createdAt: "2026-01-05T10:00:00Z",
};

let mock;

const openPanel = (tab, data = {}) => {
  const lists = {
    "/api/weeks": [week5, week4, week3],
    "/api/admin/users": [ada, loop],
    "/api/admin/submissions": [newer, approved, older],
    "/api/admin/milestones/submissions": [milestoneSubmission],
    "/api/admin/milestones/categories": [category, emptyCategory],
    "/api/admin/milestones/levels": [level],
    "/api/admin/milestones/challenges": [challenge],
    "/api/feedback": [],
    ...data,
  };
  Object.entries(lists).forEach(([url, body]) => mock.onGet(url).reply(200, body));

  const store = configureStore({ reducer: { admin: adminReducer } });
  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[tab ? `/admin?tab=${tab}` : "/admin"]}>
        <AdminPanel />
      </MemoryRouter>
    </Provider>,
  );
};

const sent = (method, url) =>
  mock.history[method]
    .filter((request) => request.url === url)
    .map((request) => (request.data ? JSON.parse(request.data) : null));

const button = (name) => screen.findByRole("button", { name });
const click = async (name) => userEvent.click(await button(name));
const rows = () =>
  within(screen.getByRole("list", { name: "Submissions" })).getAllByRole("listitem");

beforeEach(() => {
  mock = new MockAdapter(api, { onNoMatch: "throwException" });
  window.scrollTo = jest.fn();
});

afterEach(() => {
  cleanup();
  mock.restore();
});

describe("sections", () => {
  test.each([
    ["", "Overview"],
    ["stats", "Overview"],
    ["submissions", "Weekly submissions"],
    ["milestone-subs", "Milestone submissions"],
    ["feedback", "Feedback"],
    ["weeks", "Weeks"],
    ["milestones", "Milestones"],
    ["users", "Teams"],
    ["not-a-tab", "Overview"],
  ])("?tab=%s opens %s with few API calls", async (tab, title) => {
    openPanel(tab);
    expect(
      await screen.findByRole("heading", { level: 1, name: title }),
    ).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByText("Loading")).toBeNull());
    // The page also asks who is logged in. Together at most 8.
    expect(mock.history.get.length).toBeLessThanOrEqual(7);
  });

  test("the overview shows only what waits, and each row leads to it", async () => {
    openPanel(null, { "/api/admin/milestones/submissions": [] });
    expect(
      await screen.findByRole("link", { name: /weekly submissions to review/i }),
    ).toHaveAttribute("href", "/admin?tab=submissions");
    expect(screen.queryByText(/milestone submissions to review/i)).toBeNull();
    expect(screen.queryByText(/new feedback/i)).toBeNull();
  });

  test("a list that did not load says so and loads on a second try", async () => {
    mock.onGet("/api/weeks").replyOnce(500, { message: "Server error" });
    openPanel("weeks");
    expect(await screen.findByText("Weeks did not load")).toBeInTheDocument();
    await click("Try again");
    expect(await button("Edit Week 4: Reading list")).toBeInTheDocument();
  });
});

describe("review queue", () => {
  test("opens on what waits, oldest first, and approves in one click", async () => {
    openPanel("submissions");
    // The real server answers with bare ids instead of names.
    mock.onPut("/api/admin/submissions/older/status").reply(200, {
      ...older,
      user_id: "u2",
      week_id: "w3",
      status: "approved",
    });
    await button("Approve Loop Lab");

    expect(rows().map((row) => within(row).getByRole("heading").textContent)).toEqual([
      "Loop LabWeek 3: Expense tracker",
      "AdaWeek 4: Reading list",
    ]);
    const first = rows()[0];
    expect(within(first).getByText("About older")).toBeInTheDocument();
    expect(within(first).getAllByRole("link").map((link) => link.href)).toEqual([
      "https://github.com/demo/older",
      "https://older.demo.test/",
    ]);

    await click("Approve Loop Lab");

    expect(sent("put", "/api/admin/submissions/older/status")).toEqual([
      { status: "approved" },
    ]);
    expect(await within(rows()[0]).findByText("Approved")).toBeInTheDocument();
    expect(within(rows()[0]).getByRole("heading")).toHaveTextContent(
      "Loop LabWeek 3: Expense tracker",
    );
    expect(rows()[1]).toHaveFocus();
    expect(screen.getByText("1 waiting, oldest first")).toBeInTheDocument();
  });

  test("rejects with a note", async () => {
    openPanel("submissions");
    mock.onPut("/api/admin/submissions/older/status").reply(200, {});
    await click("Add note for Loop Lab");
    await userEvent.type(
      screen.getByRole("textbox", { name: /note to the team/i }),
      "Add a README.",
    );
    await click("Reject Loop Lab");

    expect(sent("put", "/api/admin/submissions/older/status")).toEqual([
      { status: "rejected", reviewerNotes: "Add a README." },
    ]);
    expect(await within(rows()[0]).findByText("Not approved")).toBeInTheDocument();
    expect(within(rows()[0]).getByText("Add a README.")).toBeInTheDocument();
  });

  test("a failed review stays waiting, keeps the note and says why", async () => {
    openPanel("submissions");
    mock
      .onPut("/api/admin/submissions/older/status")
      .replyOnce(400, { message: "Submission is locked" });
    await click("Add note for Loop Lab");
    const note = screen.getByRole("textbox", { name: /note to the team/i });
    await userEvent.type(note, "Nice work");
    await click("Approve Loop Lab");

    expect(await screen.findByRole("alert")).toHaveTextContent("Submission is locked");
    expect(note).toHaveValue("Nice work");
    expect(await button("Approve Loop Lab")).toBeEnabled();
    expect(screen.getByText("2 waiting, oldest first")).toBeInTheDocument();
  });

  test("works with the keyboard alone, but not while a note is typed", async () => {
    openPanel("submissions");
    mock.onPut(/\/status$/).reply(200, {});
    (await button("Approve Loop Lab")).focus();
    await userEvent.keyboard("j");
    expect(rows()[1]).toHaveFocus();
    await userEvent.keyboard("n");
    await userEvent.keyboard("a rare jar");
    expect(screen.getByRole("textbox", { name: /note to the team/i })).toHaveValue(
      "a rare jar",
    );
    expect(mock.history.put).toHaveLength(0);

    rows()[0].focus();
    await userEvent.keyboard("r");
    expect(sent("put", "/api/admin/submissions/older/status")).toEqual([
      { status: "rejected" },
    ]);
    expect(rows()[1]).toHaveFocus();
  });

  test("filters by status, week and search", async () => {
    openPanel("submissions");
    await button("Approve Loop Lab");

    await userEvent.selectOptions(screen.getByLabelText("Week"), "w4");
    expect(rows()).toHaveLength(1);
    expect(rows()[0]).toHaveTextContent("Week 4");
    await userEvent.selectOptions(screen.getByLabelText("Week"), "");
    await userEvent.type(screen.getByLabelText("Search"), "loop");
    expect(rows()).toHaveLength(1);
    expect(rows()[0]).toHaveTextContent("Loop Lab");
    await userEvent.clear(screen.getByLabelText("Search"));
    await userEvent.selectOptions(screen.getByLabelText("Status"), "approved");
    expect(rows()).toHaveLength(1);
    expect(rows()[0]).toHaveTextContent("About approved");
  });

  test("shows a submission whose team, week or link is missing", async () => {
    openPanel("submissions", {
      "/api/admin/submissions": [
        {
          _id: "lost",
          user_id: null,
          week_id: null,
          github_repo_url: "javascript:alert(1)",
          status: "pending",
        },
      ],
    });
    expect(await screen.findByRole("heading", { level: 2 })).toHaveTextContent(
      "Team no longer existsWeek no longer exists",
    );
    expect(within(rows()[0]).queryByRole("link")).toBeNull();
  });
});

describe("CSV export", () => {
  const header =
    "Week,Group Name,GitHub Repo,Live Demo,Status,Description,Submitted At";

  test("downloads every submission, with the columns the server used", async () => {
    let file;
    URL.createObjectURL = jest.fn((blob) => {
      file = blob;
      return "blob:csv";
    });
    URL.revokeObjectURL = jest.fn();
    const clicked = jest
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});
    openPanel("submissions");
    await click("Export CSV");

    await waitFor(() => expect(clicked).toHaveBeenCalledTimes(1));
    const text = await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.readAsText(file);
    });
    expect(text.split("\n")).toEqual([
      header,
      '"4","Ada","https://github.com/demo/newer","https://newer.demo.test","pending","About newer","2026-02-02T10:00:00.000Z"',
      '"3","Ada","https://github.com/demo/approved","https://approved.demo.test","approved","About approved","2026-01-03T10:00:00.000Z"',
      '"3","Loop Lab","https://github.com/demo/older","https://older.demo.test","pending","About older","2026-01-02T10:00:00.000Z"',
    ]);
    clicked.mockRestore();
  });

  test("a cell can never run as a formula or break the row", () => {
    const row = (displayName, description) =>
      submissionsCsv([
        { week_id: week3, user_id: { displayName }, description, status: "pending" },
      ]).slice(header.length + 1);

    expect(row("=1+1", "+1")).toBe('"3","\'=1+1","","","pending","\'+1",""');
    expect(row("-1", "@SUM(A1)")).toBe('"3","\'-1","","","pending","\'@SUM(A1)",""');
    expect(row("\t=1", 'Say "hi", you')).toBe(
      '"3","\'\t=1","","","pending","Say ""hi"", you",""',
    );
  });
});

describe("teams", () => {
  test("editing a team keeps every field of every member", async () => {
    openPanel("users");
    mock.onPut("/api/admin/users/u1").reply(200, { id: "u1", displayName: "Ada Team" });
    await click("Edit Ada");
    const dialog = within(screen.getByRole("dialog"));
    const name = dialog.getByLabelText(/^Team name/);
    await userEvent.clear(name);
    await userEvent.type(name, "Ada Team");
    await userEvent.type(dialog.getAllByLabelText(/^Role/)[1], "Design");
    await userEvent.click(dialog.getByRole("button", { name: "Save" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(sent("put", "/api/admin/users/u1")).toEqual([
      {
        displayName: "Ada Team",
        email: "ada@demo.test",
        contactEmail: "contact@demo.test",
        members: [fullMember, { ...oldMember, role: "Design" }],
      },
    ]);
  });

  test("a member goes away only after Remove and Save", async () => {
    openPanel("users");
    mock.onPut("/api/admin/users/u1").reply(200, {});
    await click("Edit Ada");
    await click("Remove Demo Two");
    expect(
      screen.getByText("Demo Two will be removed when you save"),
    ).toBeInTheDocument();
    await click("Add member");
    await click("Save");

    await waitFor(() => expect(sent("put", "/api/admin/users/u1")).toHaveLength(1));
    expect(sent("put", "/api/admin/users/u1")[0].members).toEqual([fullMember]);
  });

  test("a new team is sent as before and shows up in the list", async () => {
    openPanel("users");
    mock.onPost("/api/admin/users").reply(201, { id: "u3", username: "nova" });
    await click("Add team");
    await userEvent.type(screen.getByLabelText("Username"), "nova");
    await userEvent.type(screen.getByLabelText("Password"), "short");
    await click("Save");
    expect(screen.getByLabelText("Password")).toHaveFocus();
    expect(mock.history.post).toHaveLength(0);

    await userEvent.type(screen.getByLabelText("Password"), "er123");
    mock
      .onGet("/api/admin/users")
      .reply(200, [{ _id: "u3", username: "nova", displayName: "nova" }, ada]);
    await click("Save");

    expect(await button("Edit nova")).toBeInTheDocument();
    expect(sent("post", "/api/admin/users")).toEqual([
      {
        username: "nova",
        password: "shorter123",
        displayName: "nova",
        email: "",
        contactEmail: "",
        members: [],
      },
    ]);
  });

  test("sets a new password", async () => {
    openPanel("users");
    mock.onPost("/api/admin/users/u1/reset-password").reply(200, {});
    await click("New password for Ada");
    await userEvent.type(screen.getByLabelText("New password"), "demo1234");
    await click("Set password");
    expect(await screen.findByText("Ada has a new password.")).toBeInTheDocument();
    expect(sent("post", "/api/admin/users/u1/reset-password")).toEqual([
      { newPassword: "demo1234" },
    ]);
  });
});

describe("weeks", () => {
  test("a failed save keeps the form open with the typed text", async () => {
    openPanel("weeks");
    mock.onPut("/api/admin/weeks/w3").replyOnce(500, { message: "Server error" });
    await click("Edit Week 3: Expense tracker");
    const title = screen.getByLabelText("Title");
    await userEvent.type(title, " two");
    await click("Save");

    expect(await screen.findByRole("alert")).toHaveTextContent("Server error");
    expect(title).toHaveValue("Expense tracker two");

    mock.onPut("/api/admin/weeks/w3").reply(200, { ...week3, title: "Expense tracker two" });
    await click("Save");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    // Nobody touched the dates or the resources, so they go back as stored.
    expect(sent("put", "/api/admin/weeks/w3")[1]).toEqual({
      week_number: 3,
      title: "Expense tracker two",
      description: "",
      startDate: week3.startDate,
      deadlineDate: week3.deadlineDate,
      resources: week3.resources,
      isActive: false,
    });
    expect(await button("Edit Week 3: Expense tracker two")).toBeInTheDocument();
  });

  test("a new week is sent with the typed local time and one link per line", async () => {
    openPanel("weeks");
    mock.onPost("/api/admin/weeks").reply(201, { _id: "w6", week_number: 6 });
    await click("Add week");
    await userEvent.type(screen.getByLabelText("Title"), "Weather");
    fireEvent.change(screen.getByLabelText(/^Deadline/), {
      target: { value: "2026-03-01T23:59" },
    });
    await userEvent.type(
      screen.getByLabelText(/^Helpful links/),
      "https://a.test/x,y\n\nhttps://b.test",
    );
    await click("Save");

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    const [payload] = sent("post", "/api/admin/weeks");
    expect(payload).toEqual({
      week_number: 6,
      title: "Weather",
      description: "",
      startDate: null,
      deadlineDate: new Date(2026, 2, 1, 23, 59).toISOString(),
      resources: ["https://a.test/x,y", "https://b.test"],
      isActive: false,
    });
  });

  test("a second week cannot be turned on, because the server allows one", async () => {
    openPanel("weeks");
    await click("Edit Week 3: Expense tracker");
    const active = screen.getByLabelText("Active");
    expect(active).toBeDisabled();
    expect(active).toHaveAccessibleDescription(/Turn off Week 4: Reading list first/);
  });

  test("an active week after its deadline is marked", async () => {
    openPanel("weeks", {
      "/api/weeks": [{ ...week4, deadlineDate: "2020-01-01T10:00:00Z" }],
    });
    expect(await screen.findByText("Active, but closed")).toBeInTheDocument();
  });

  test("closing a form with typed text asks first", async () => {
    openPanel("weeks");
    await click("Edit Week 3: Expense tracker");
    await userEvent.type(screen.getByLabelText("Title"), " two");
    await userEvent.keyboard("{Escape}");
    expect(await button("Keep editing")).toHaveFocus();
    await click("Keep editing");
    expect(screen.getByLabelText("Title")).toHaveValue("Expense tracker two");
  });
});

describe("topics", () => {
  test("a new topic goes last and gets its key from the name", async () => {
    openPanel("milestones");
    mock.onPost("/api/admin/milestones/categories").reply(201, category);
    await click("Add topic");
    await userEvent.type(screen.getByLabelText("Name"), "Data & AI");
    await click("Save");
    await waitFor(() =>
      expect(sent("post", "/api/admin/milestones/categories")[0]).toMatchObject(
        {
          name: "Data & AI",
          key: "data-ai",
          order: Math.max(category.order || 0, emptyCategory.order || 0) + 1,
        },
      ),
    );
  });
});

describe("challenges", () => {
  test("an edited challenge keeps items with commas whole", async () => {
    openPanel("milestones");
    mock.onPut("/api/admin/milestones/challenges/ch1").reply(200, challenge);
    await click(/^Level 1: Basics/);
    await click("Edit Build a form");
    expect(screen.getByLabelText(/^Requirements/)).toHaveValue(
      "Works with a keyboard, a mouse and touch\nShows errors",
    );
    await userEvent.type(screen.getByLabelText(/^Tags/), "\nforms, inputs\n");
    await click("Save");

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(sent("put", "/api/admin/milestones/challenges/ch1")).toEqual([
      {
        categoryId: "c1",
        levelId: "l1",
        title: "Build a form",
        description: "Check the input.",
        requirements: challenge.requirements,
        resources: challenge.resources,
        tags: ["html", "css", "forms, inputs"],
        difficulty: "advanced",
        isActive: true,
      },
    ]);
  });
});

describe("deletes", () => {
  const openEverything = async (tab) => {
    openPanel(tab);
    if (tab === "milestones") await click(/^Level 1: Basics/);
  };

  test.each([
    ["weeks", "Week 4: Reading list", /has 1 submission\b/],
    ["users", "Ada", /has 2 weekly submissions/],
    ["milestones", "Frontend", /has 1 level\b/],
    ["milestones", "Level 1: Basics", /has 1 challenge\b/],
    ["milestones", "Build a form", /submitted 1 submission for this challenge/],
  ])("in %s, %s cannot be deleted and the reason is given", async (tab, name, reason) => {
    await openEverything(tab);
    await click(`Delete ${name}`);
    const dialog = within(screen.getByRole("dialog"));
    expect(dialog.getByRole("heading")).toHaveTextContent(`You cannot delete ${name}`);
    expect(dialog.getByText(reason)).toBeInTheDocument();
    expect(dialog.queryByRole("button", { name: "Delete" })).toBeNull();
  });

  test.each([
    ["weeks", "Week 5", "/api/admin/weeks/w5"],
    ["milestones", "Mobile", "/api/admin/milestones/categories/c2"],
  ])("in %s, %s is deleted only after a yes", async (tab, name, url) => {
    await openEverything(tab);
    mock.onDelete(url).replyOnce(400, { message: "Cannot delete now" }).onDelete(url).reply(200, {});
    await click(`Delete ${name}`);
    expect(screen.getByRole("dialog")).toHaveTextContent(`Delete ${name}?`);
    expect(await button("Keep it")).toHaveFocus();
    expect(mock.history.delete).toHaveLength(0);

    await click("Delete");
    expect(await screen.findByRole("alert")).toHaveTextContent("Cannot delete now");
    await click("Delete");
    expect(await screen.findByText(`${name} is deleted.`)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: `Delete ${name}` })).toBeNull();
  });

  test("a team without weekly submissions names its members first", async () => {
    openPanel("users", { "/api/admin/submissions": [] });
    await click("Delete Ada");
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveTextContent("Demo One, Demo Two");
    expect(dialog).toHaveTextContent("1 milestone submission will stay");
  });
});

test("feedback changes status in one click", async () => {
  const message = { _id: "f1", category: "bug", message: "It broke", status: "new" };
  openPanel("feedback", { "/api/feedback": [message] });
  mock.onPatch("/api/feedback/f1").reply(200, { ...message, status: "resolved" });
  await click("Mark as resolved");
  expect(sent("patch", "/api/feedback/f1")).toEqual([{ status: "resolved" }]);
  expect(await button("Mark as new")).toBeInTheDocument();
});
