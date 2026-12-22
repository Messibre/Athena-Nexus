import React, { useEffect, useId, useRef, useState } from "react";
import { formatDate } from "../../utils/dates";
import { Button, Field, Notice, ProjectImage, StatusTag } from "../ui";
import { RowButton } from "./parts";
import { errorText } from "./records";

const isWebLink = (url) => /^https?:\/\//i.test(url || "");

const ProjectLink = ({ label, url }) => {
  if (!url) return null;
  const text = url.replace(/^https?:\/\//i, "").replace(/\/$/, "");
  return (
    <div className="flex gap-x-3">
      <dt className="w-10 shrink-0 py-0.5 text-muted">{label}</dt>
      <dd className="min-w-0 break-all py-0.5">
        {isWebLink(url) ? (
          <a href={url} target="_blank" rel="noreferrer" className="link inline-block">
            {text}
          </a>
        ) : (
          text
        )}
      </dd>
    </div>
  );
};

const ReviewItem = ({
  item,
  noteHint,
  showStatus,
  onReview,
  onLeave,
  onMove,
}) => {
  const titleId = useId();
  const noteRef = useRef(null);
  // The button that is being saved: a status, "note" or "".
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [noteOpen, setNoteOpen] = useState(false);
  const [draft, setDraft] = useState(null);

  const waiting = item.status === "pending";
  const noteChanged = draft !== null && draft.trim() !== item.note.trim();

  useEffect(() => {
    if (noteOpen) noteRef.current.focus();
  }, [noteOpen]);

  const send = async (status, button = status) => {
    if (busy) return;
    setBusy(button);
    setError("");
    if (waiting) onLeave(item.id);
    try {
      await onReview(item, {
        status,
        ...(noteChanged && { reviewerNotes: draft.trim() }),
      });
      setNoteOpen(false);
      setDraft(null);
    } catch (reason) {
      setError(errorText(reason));
    }
    setBusy("");
  };

  const onKeyDown = (event) => {
    if (event.target === noteRef.current) return;
    if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
    const actions = {
      j: () => onMove(item.id, 1),
      k: () => onMove(item.id, -1),
      n: () => setNoteOpen(true),
      ...(waiting && {
        a: () => send("approved"),
        r: () => send("rejected"),
      }),
    };
    const action = actions[event.key.toLowerCase()];
    if (!action) return;
    event.preventDefault();
    action();
  };

  const statusButton = (status, label) =>
    item.status !== status && (
      <Button
        variant="secondary"
        onClick={() => send(status)}
        disabled={Boolean(busy)}
        busy={busy === status}
        busyLabel="Saving"
      >
        {label}
        <span className="sr-only"> {item.team}</span>
      </Button>
    );

  return (
    <li
      tabIndex={-1}
      aria-labelledby={titleId}
      data-id={item.id}
      data-waiting={waiting && !busy}
      onKeyDown={onKeyDown}
      className="scroll-mb-6 scroll-mt-24 border-t border-line py-6 focus-visible:outline-offset-8"
    >
      <div className="grid gap-x-10 gap-y-5 lg:grid-cols-[minmax(0,1fr)_17rem]">
        <div className="flex min-w-0 flex-col-reverse gap-x-6 gap-y-4 sm:flex-row">
          <ProjectImage
            src={item.imageUrl}
            alt={`Screenshot from ${item.team}`}
            className="aspect-[4/3] w-40 shrink-0 self-start"
            fallback={null}
          />
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="text-lg font-normal">
              {item.team}
              <span className="block text-base font-light text-ink">
                {item.place}
              </span>
            </h2>
            <p className="text-sm text-muted">
              {[
                item.sentAt && `Sent ${formatDate(item.sentAt)}`,
                item.status === "rejected" &&
                  item.changedAt &&
                  `Last change ${formatDate(item.changedAt)}`,
                item.tags,
              ]
                .filter(Boolean)
                .join(". ")}
            </p>
            <p className="mt-3 max-w-text">
              {item.description || (
                <span className="text-muted">No description.</span>
              )}
            </p>
            <dl className="mt-3 space-y-1">
              <ProjectLink label="Repo" url={item.repoUrl} />
              <ProjectLink label="Live" url={item.liveUrl} />
            </dl>
            {item.note && !noteOpen && (
              <p className="mt-3 max-w-text border-l border-edge pl-4">
                <span className="text-muted">Note to the team: </span>
                {item.note}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 lg:flex-col lg:items-start">
          {(showStatus || !waiting) && (
            <StatusTag status={item.status} className="w-full" />
          )}
          <div className="flex flex-wrap gap-3">
            {statusButton("approved", "Approve")}
            {statusButton("rejected", "Reject")}
            {statusButton("pending", "Back to waiting")}
          </div>
          {!noteOpen && (
            <div className="-mx-3 lg:-my-2">
              <RowButton onClick={() => setNoteOpen(true)}>
                {item.note ? "Change the note" : "Add a note"}
                <span className="sr-only"> for {item.team}</span>
              </RowButton>
            </div>
          )}
        </div>
      </div>

      {noteOpen && (
        <div className="mt-4 max-w-text">
          <Field
            ref={noteRef}
            as="textarea"
            rows={3}
            label="Note to the team"
            optional
            hint={
              waiting
                ? `${noteHint} It is saved when you approve or reject.`
                : noteHint
            }
            value={draft ?? item.note}
            onChange={(event) => setDraft(event.target.value)}
          />
          {!waiting && (
            <Button
              variant="secondary"
              className="mt-3"
              onClick={() => send(item.status, "note")}
              disabled={!noteChanged || Boolean(busy)}
              busy={busy === "note"}
              busyLabel="Saving"
            >
              Save the note
            </Button>
          )}
        </div>
      )}
      {error && (
        <Notice tone="bad" title="This was not saved" className="mt-4">
          {error} Please try again.
        </Notice>
      )}
    </li>
  );
};

export default ReviewItem;
