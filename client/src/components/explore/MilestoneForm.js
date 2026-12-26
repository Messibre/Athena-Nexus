import React, { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { Button, Field, Notice } from "../ui";
import {
  createMilestoneSubmission,
  fetchMyMilestoneSubmissions,
  updateMilestoneSubmission,
} from "../../redux/thunks/milestonesThunks";
import { clearDraft, draftKey, loadDraft, saveDraft } from "../../utils/drafts";

const workFrom = (source) => ({
  repoUrl: source?.repoUrl || "",
  demoUrl: source?.demoUrl || "",
  notes: source?.notes || "",
});

const parseUrl = (value) => {
  try {
    return new URL(value);
  } catch {
    return null;
  }
};

// The server accepts the same links, so nobody learns about a mistake only after sending.
const isGitHubRepo = (value) => {
  const url = parseUrl(
    value
      .trim()
      .replace(/\/+$/, "")
      .replace(/\.git$/i, ""),
  );
  return (
    url?.protocol === "https:" &&
    url.hostname === "github.com" &&
    url.pathname.split("/").filter(Boolean).length === 2
  );
};

const isWebAddress = (value) =>
  ["http:", "https:"].includes(parseUrl(value)?.protocol);

const findErrors = ({ repoUrl, demoUrl }) => {
  const errors = {};
  if (!repoUrl.trim()) {
    errors.repoUrl = "Add the link to your GitHub repository.";
  } else if (!isGitHubRepo(repoUrl)) {
    errors.repoUrl =
      "This is not a link to a GitHub repository. It looks like https://github.com/owner/repo";
  }
  if (demoUrl && !isWebAddress(demoUrl)) {
    errors.demoUrl = "This is not a full link. It needs to start with https://";
  }
  return errors;
};

const MilestoneForm = ({ userId, challenge, submission, next, onOpenNext }) => {
  const dispatch = useDispatch();
  const draft = draftKey(userId, `milestone-${challenge._id}`);
  const [work, setWork] = useState(() =>
    workFrom(loadDraft(draft) || submission),
  );
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState(null);
  const repoRef = useRef(null);
  const demoRef = useRef(null);
  const resultRef = useRef(null);

  const sent = workFrom(submission);
  const changed = Object.keys(sent).some((name) => sent[name] !== work[name]);

  useEffect(() => {
    if (result) resultRef.current?.focus();
  }, [result]);

  const change = ({ target: { name, value } }) => {
    const typed = { ...work, [name]: value };
    setWork(typed);
    saveDraft(draft, typed);
    setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const undo = () => {
    setWork(sent);
    clearDraft(draft);
    setErrors({});
    repoRef.current?.focus();
  };

  const send = async (event) => {
    event.preventDefault();
    const found = findErrors(work);
    setErrors(found);
    setResult(null);
    if (found.repoUrl) return repoRef.current.focus();
    if (found.demoUrl) return demoRef.current.focus();

    const { repoUrl, demoUrl, notes } = work;
    setSending(true);
    try {
      let saved;
      if (submission) {
        saved = await dispatch(
          updateMilestoneSubmission({
            id: submission._id,
            payload: { repoUrl, demoUrl, notes },
          }),
        ).unwrap();
        setResult({
          tone: "ok",
          title: "Your changes are saved",
        });
      } else {
        saved = await dispatch(
          createMilestoneSubmission({
            challengeId: challenge._id,
            repoUrl,
            demoUrl,
            notes,
          }),
        ).unwrap();
        setResult({
          tone: "ok",
          title: "Submitted for review",
        });
      }
      clearDraft(draft);
      // The server tidies the links and the text, so show what it really stored.
      if (saved?.repoUrl) setWork(workFrom(saved));
      dispatch(fetchMyMilestoneSubmissions());
    } catch (error) {
      setResult({
        tone: "bad",
        title: "We could not submit your work",
        text: `${typeof error === "string" ? `${error.replace(/\.$/, "")}. ` : ""}What you typed is still here, so you can try again.`,
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <form onSubmit={send} noValidate className="space-y-5">
      {result && (
        <div
          ref={resultRef}
          tabIndex={-1}
          className="scroll-mt-24 focus:outline-none"
        >
          <Notice
            tone={result.tone}
            title={result.title}
            action={
              result.tone === "ok" &&
              next && (
                <Button variant="secondary" onClick={onOpenNext}>
                  Go to {next.title}
                </Button>
              )
            }
          >
            {result.text}
          </Notice>
        </div>
      )}
      <Field
        ref={repoRef}
        label="GitHub repository"
        name="repoUrl"
        type="url"
        value={work.repoUrl}
        onChange={change}
        readOnly={sending}
        required
        autoComplete="off"
        controlClassName="scroll-mt-32"
        placeholder="https://github.com/owner/repo"
        error={errors.repoUrl}
      />
      <Field
        ref={demoRef}
        label="Live site"
        optional
        name="demoUrl"
        type="url"
        value={work.demoUrl}
        onChange={change}
        readOnly={sending}
        autoComplete="off"
        controlClassName="scroll-mt-32"
        error={errors.demoUrl}
      />
      <Field
        as="textarea"
        label="Description"
        optional
        name="notes"
        value={work.notes}
        onChange={change}
        readOnly={sending}
        hint="Shown in the gallery when your work is approved."
      />
      {submission && changed && (
        <p>
          You have unsaved changes.{" "}
          <button type="button" onClick={undo} className="link">
            Undo them
          </button>
        </p>
      )}
      <Button
        type="submit"
        variant={submission && !changed ? "secondary" : "primary"}
        busy={sending}
        busyLabel={submission ? "Saving" : "Submitting"}
      >
        {submission ? "Save changes" : "Submit for review"}
      </Button>
    </form>
  );
};

export default MilestoneForm;
