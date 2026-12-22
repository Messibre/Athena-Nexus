import React, { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useDispatch } from "react-redux";
import { Button, ConfirmDialog, Field, Notice } from "../ui";
import {
  createSubmission,
  updateSubmission,
} from "../../redux/thunks/submissionsThunks";
import { formatDateTime } from "../../utils/dates";
import { clearDraft } from "../../utils/drafts";
import FormMessage from "./FormMessage";
import { isWebAddress, showErrors } from "./formHelpers";
import {
  loadProjectDraft,
  projectDraftKey,
  saveProjectDraft,
} from "./projectDraft";
import ReviewNote from "./ReviewNote";
import { weekName } from "./projects";
import { alreadySent, submitMessage } from "./submitErrors";

const MAX_DESCRIPTION = 300;
const GITHUB_REPO = /^https:\/\/github\.com\/[\w-.]+\/[\w-.]+$/;
const kinds = [
  { tag: "web", label: "Web" },
  { tag: "mobile", label: "Mobile" },
  { tag: "uiux", label: "UI and UX design" },
];

// People copy the address with a "/" at the end. The server does not need it.
const repoAddress = (repo) => repo.trim().replace(/\/+$/, "");

const savedValues = (project) => ({
  repo: project?.github_repo_url || "",
  demo: project?.github_live_demo_url || "",
  description: project?.description || "",
  tags: project?.tags || [],
});

const sameValues = (a, b) =>
  a.repo === b.repo &&
  a.demo === b.demo &&
  a.description === b.description &&
  [...a.tags].sort().join() === [...b.tags].sort().join();

const findErrors = ({ repo, demo }) => {
  const errors = {};
  if (!repo) {
    errors.repo = "Add the link to your code on GitHub.";
  } else if (!GITHUB_REPO.test(repoAddress(repo))) {
    errors.repo =
      "Use the main address of your repository, with nothing after its name. For example https://github.com/owner/repo";
  }
  if (demo && !isWebAddress(demo)) {
    errors.demo = "Write the full address. It starts with https://";
  }
  return errors;
};

// Give this form a key per week and project. It reads the draft only when it
// appears, so nothing that loads later can replace what the team typed.
const ProjectForm = ({ userId, week, project, onSent }) => {
  const dispatch = useDispatch();
  const key = projectDraftKey(userId, week._id);
  const [saved] = useState(() => savedValues(project));
  const [draft, setDraft] = useState(() => {
    const found = loadProjectDraft(key);
    return found && !sameValues(found.values, saved) ? found : null;
  });
  const [values, setValues] = useState(draft ? draft.values : saved);
  const [askDiscard, setAskDiscard] = useState(false);
  const [errors, setErrors] = useState({});
  const [failure, setFailure] = useState("");
  const [busy, setBusy] = useState(false);
  const formRef = useRef(null);
  const failureRef = useRef(null);

  const changedSinceDraft =
    project && draft && new Date(project.updated_at).getTime() > draft.savedAt;

  const change = (patch) => {
    const next = { ...values, ...patch };
    setValues(next);
    setErrors((current) => ({
      ...current,
      ...Object.fromEntries(Object.keys(patch).map((name) => [name, ""])),
    }));
    if (sameValues(next, saved)) clearDraft(key);
    else saveProjectDraft(key, next);
  };

  const discardDraft = () => {
    clearDraft(key);
    flushSync(() => {
      setValues(saved);
      setErrors({});
      setDraft(null);
      setAskDiscard(false);
    });
    formRef.current.querySelector("input").focus();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (busy) return;
    setFailure("");

    const found = findErrors(values);
    showErrors(event.currentTarget, setErrors, found);
    if (Object.keys(found).length) return;

    const payload = {
      github_repo_url: repoAddress(values.repo),
      github_live_demo_url: values.demo || "",
      description: values.description.substring(0, MAX_DESCRIPTION),
      tags: values.tags,
    };

    setBusy(true);
    try {
      const result = await dispatch(
        project
          ? updateSubmission({ id: project._id, payload })
          : createSubmission({ week_id: week._id, ...payload }),
      ).unwrap();
      clearDraft(key);
      onSent(result);
    } catch (reason) {
      flushSync(() => {
        setBusy(false);
        setFailure(reason);
      });
      failureRef.current?.focus();
    }
  };

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
      className="max-w-text space-y-8 [&_.control]:scroll-mt-32"
    >
      {project?.status === "rejected" && (
        <ReviewNote note={project.reviewerNotes} />
      )}
      {project?.status === "approved" && (
        <Notice>
          This project is approved and in the gallery. What you change here
          shows there at once, without a new review.
        </Notice>
      )}
      {draft && (
        <Notice
          title="We kept what you typed"
          action={
            <Button
              variant="secondary"
              onClick={() => setAskDiscard(true)}
              disabled={busy}
            >
              {project ? "Use the sent version instead" : "Clear it"}
            </Button>
          }
        >
          This text is from {formatDateTime(draft.savedAt) || "an earlier visit"}
          . It is not sent yet.
          {changedSinceDraft &&
            " Someone in your team changed the project after that."}
        </Notice>
      )}
      <ConfirmDialog
        open={askDiscard}
        title="Clear your text?"
        confirmLabel="Clear it"
        onConfirm={discardDraft}
        onClose={() => setAskDiscard(false)}
      >
        {project
          ? "What you typed goes away and you see the version you sent before."
          : `What you typed for ${weekName(week)} goes away.`}{" "}
        You can't bring it back.
      </ConfirmDialog>

      <Field
        label="GitHub repository"
        type="url"
        required
        placeholder="https://github.com/owner/repo"
        hint="Make sure it is public, so we can open it."
        value={values.repo}
        onChange={(event) => change({ repo: event.target.value })}
        error={errors.repo}
        readOnly={busy}
      />
      <Field
        label="Live page"
        type="url"
        optional
        placeholder="https://"
        hint="A link where people can try your project."
        value={values.demo}
        onChange={(event) => change({ demo: event.target.value })}
        error={errors.demo}
        readOnly={busy}
      />
      <Field
        label="Description"
        as="textarea"
        optional
        rows={5}
        maxLength={MAX_DESCRIPTION}
        hint={`What does it do, and what did you build it with? ${values.description.length} of ${MAX_DESCRIPTION} characters.`}
        value={values.description}
        onChange={(event) => change({ description: event.target.value })}
        readOnly={busy}
      />
      <fieldset disabled={busy}>
        <legend className="mb-1 font-normal text-strong">
          What kind of project is it?{" "}
          <span className="font-light text-muted">(optional)</span>
        </legend>
        <div className="flex flex-wrap gap-x-8">
          {kinds.map(({ tag, label }) => (
            <label
              key={tag}
              className="inline-flex min-h-touch cursor-pointer items-center gap-3"
            >
              <input
                type="checkbox"
                className="h-6 w-6 accent-action"
                checked={values.tags.includes(tag)}
                onChange={() =>
                  change({
                    tags: values.tags.includes(tag)
                      ? values.tags.filter((item) => item !== tag)
                      : [...values.tags, tag],
                  })
                }
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      {failure && (
        <FormMessage
          ref={failureRef}
          tone="bad"
          title="Your project was not sent"
          action={
            alreadySent(failure) && (
              <Button to="/dashboard" variant="secondary">
                Open your dashboard
              </Button>
            )
          }
        >
          {submitMessage(failure)}
        </FormMessage>
      )}

      <div className="border-t border-line pt-6">
        {project?.status !== "approved" && (
          <p className="mb-5">
            We review every project. When yours is approved, it appears in the
            gallery.
          </p>
        )}
        <Button type="submit" busy={busy} busyLabel="Sending">
          {project ? "Save your changes" : "Submit your project"}
        </Button>
        <p className="mt-4 text-sm text-muted">
          We keep what you type on this device until you send it.
        </p>
      </div>
    </form>
  );
};

export default ProjectForm;
