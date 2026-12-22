import {
  describe,
  expect,
  jest,
  test,
  beforeEach,
} from "@jest/globals";

// Public endpoints must never send emails, member lists or reviewer notes.
// The fake queries below apply the requested field lists to a full team record,
// so asking Mongo for a private field makes these tests fail.

const team = {
  _id: "507f1f77bcf86cd799439011",
  username: "team_a",
  displayName: "Team A",
  email: "team@private.test",
  contactEmail: "contact@private.test",
  password_hash: "secret-hash",
  profileImageUrl: "https://img.test/a.png",
  members: [
    { name: "Member One", email: "one@private.test", githubUsername: "one" },
  ],
  refreshTokens: [{ tokenHash: "secret-token" }],
};

const pick = (record, fields) =>
  Object.fromEntries(
    ["_id", ...fields.split(" ")].map((field) => [field, record[field]]),
  );

const makeQuery = (record, projection = "") => {
  let result = { ...record };
  projection
    .split(" ")
    .filter((field) => field.startsWith("-"))
    .forEach((field) => delete result[field.slice(1)]);

  const query = {
    populate(path, fields) {
      if (path === "user_id" || path === "userId") {
        result = { ...result, [path]: pick(team, fields) };
      }
      return query;
    },
    select: () => query,
    sort: () => query,
    then: (resolve, reject) => Promise.resolve([result]).then(resolve, reject),
  };
  return query;
};

const submission = {
  _id: "s1",
  status: "approved",
  github_repo_url: "https://github.com/a/b",
  reviewerNotes: "private note",
  user_id: team._id,
};
const milestoneSubmission = { ...submission, _id: "m1", userId: team._id };

const Submission = {
  find: jest.fn((_filter, projection) => makeQuery(submission, projection)),
  findById: jest.fn(() => {
    const query = makeQuery(submission);
    return {
      populate(path, fields) {
        query.populate(path, fields);
        return this;
      },
      then: (resolve, reject) =>
        query.then(([item]) => item).then(resolve, reject),
    };
  }),
};
const MilestoneSubmission = {
  find: jest.fn((_filter, projection) =>
    makeQuery(milestoneSubmission, projection),
  ),
};
const User = { findById: jest.fn() };
const getTokenFromRequest = jest.fn();
const verify = jest.fn();

await jest.unstable_mockModule("../../models/Submission.js", () => ({
  default: Submission,
}));
await jest.unstable_mockModule("../../models/MilestoneSubmission.js", () => ({
  default: MilestoneSubmission,
}));
await jest.unstable_mockModule("../../models/User.js", () => ({
  default: User,
}));
await jest.unstable_mockModule("../../middleware/auth.js", () => ({
  getTokenFromRequest,
}));
await jest.unstable_mockModule("jsonwebtoken", () => ({ default: { verify } }));

const weeks = await import("../weeksController.js");
const submissions = await import("../submissionsController.js");
const milestones = await import("../milestones/milestonesController.js");

const call = async (handler, req = {}) => {
  const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
  await handler({ params: { id: "s1" }, query: {}, headers: {}, ...req }, res);
  return res.json.mock.calls[0][0];
};

const expectNoPrivateData = (body) => {
  const text = JSON.stringify(body);
  expect(text).toContain("Team A");
  expect(text).not.toMatch(/@private\.test/);
  expect(text).not.toMatch(/email/i);
  expect(text).not.toContain("Member One");
  expect(text).not.toContain("private note");
  expect(text).not.toContain("secret");
};

describe("public API answers", () => {
  beforeEach(() => {
    getTokenFromRequest.mockReturnValue(null);
  });

  test.each([
    ["week submissions", weeks.getWeekSubmissions],
    ["leaderboard", weeks.getLeaderboard],
    ["public submissions", submissions.getPublicSubmissions],
    ["one approved submission", submissions.getSubmissionById],
    ["public milestone submissions", milestones.listPublicSubmissions],
  ])("%s contain no emails or private fields", async (_name, handler) => {
    expectNoPrivateData(await call(handler));
  });

  test("another signed-in team gets the public version of a submission", async () => {
    getTokenFromRequest.mockReturnValue("token");
    verify.mockReturnValue({ userId: "other" });
    User.findById.mockResolvedValue({ _id: "other", role: "member" });

    expectNoPrivateData(await call(submissions.getSubmissionById));
  });

  test.each([
    ["the owner", { _id: team._id, role: "member" }],
    ["an admin", { _id: "admin", role: "admin" }],
  ])("%s still sees the reviewer notes", async (_name, user) => {
    getTokenFromRequest.mockReturnValue("token");
    verify.mockReturnValue({ userId: user._id });
    User.findById.mockResolvedValue(user);

    const body = await call(submissions.getSubmissionById);

    expect(body.reviewerNotes).toBe("private note");
  });
});
