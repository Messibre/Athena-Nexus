import React, { useRef, useState } from "react";
import { Button, EmptyState, Field } from "../ui";
import { RowList, SectionHeader } from "./parts";
import { matches, plural, timeOf } from "./records";
import ReviewItem from "./ReviewItem";

const Key = ({ children }) => (
  <kbd className="rounded-sm border border-edge px-1.5 font-sans">
    {children}
  </kbd>
);

// One queue for both kinds of submissions. Every item is
// { id, status, team, username, place, group, sentAt, description, repoUrl,
//   liveUrl, note, imageUrl?, tags? }.
const ReviewQueue = ({
  title,
  items,
  groupLabel,
  groups,
  noteHint = "",
  actions,
  notice,
  onReview,
}) => {
  const [status, setStatus] = useState("pending");
  const [group, setGroup] = useState("");
  const [search, setSearch] = useState("");
  // Reviewed items stay where they are until the status filter changes, so
  // nothing jumps under the pointer and a wrong click is easy to take back.
  const [kept, setKept] = useState(() => new Set());
  const listRef = useRef(null);
  const summaryRef = useRef(null);

  const oldestFirst = status === "pending";
  // Changed work that is not approved comes first, because it may need a new look.
  const lastTouched = (item) =>
    timeOf((status === "rejected" && item.changedAt) || item.sentAt);
  const visible = items
    .filter(
      (item) =>
        (status === "all" || item.status === status || kept.has(item.id)) &&
        (!group || item.group === group) &&
        matches(search, item.team, item.username, item.place, item.description),
    )
    .sort(
      (a, b) =>
        (lastTouched(a) - lastTouched(b)) * (oldestFirst ? 1 : -1),
    );
  const waiting = items.filter((item) => item.status === "pending").length;
  const waitingHere = visible.filter((item) => item.status === "pending").length;
  const filtered = Boolean(group || search.trim());

  const showStatus = (next) => {
    setStatus(next);
    setKept(new Set());
  };

  // The buttons in the empty state vanish when used, so the focus moves on.
  const showAll = () => {
    showStatus("all");
    summaryRef.current.focus();
  };

  const clearFilters = () => {
    setGroup("");
    setSearch("");
    summaryRef.current.focus();
  };

  const review = (item, payload) => {
    setKept((current) => new Set(current).add(item.id));
    return onReview(item.id, payload);
  };

  const move = (id, step) => {
    const rows = [...listRef.current.children];
    rows[rows.findIndex((row) => row.dataset.id === id) + step]?.focus();
  };

  const focusNextWaiting = (id) => {
    const rows = [...listRef.current.children];
    const index = rows.findIndex((row) => row.dataset.id === id);
    const next = [...rows.slice(index + 1), ...rows.slice(0, index)].find(
      (row) => row.dataset.waiting === "true",
    );
    (next || summaryRef.current).focus();
  };

  const summary = () => {
    if (!oldestFirst) {
      return `${plural(visible.length, "submission")}, ${status === "rejected" && items.some(({ changedAt }) => changedAt) ? "latest change" : "newest"} first.`;
    }
    if (waitingHere) return `${waitingHere} waiting, oldest first.`;
    return waiting ? "Nothing else is waiting here." : "Nothing is waiting.";
  };

  const empty = () => {
    if (!items.length) {
      return (
        <EmptyState title="No submissions yet">
          When a team sends a project, you find it here.
        </EmptyState>
      );
    }
    if (oldestFirst && !waiting) {
      return (
        <EmptyState
          title="Nothing is waiting for review"
          action={
            <Button variant="secondary" onClick={showAll}>
              Show all submissions
            </Button>
          }
        >
          When a team sends a project, you find it here.
        </EmptyState>
      );
    }
    return (
      <EmptyState
        title="Nothing matches"
        action={
          filtered && (
            <Button variant="secondary" onClick={clearFilters}>
              Clear the filters
            </Button>
          )
        }
      >
        {filtered
          ? "Try another word, or clear the filters."
          : "There are no submissions with this status."}
      </EmptyState>
    );
  };

  return (
    <>
      <SectionHeader title={title} actions={actions} />
      {notice}
      <div className="grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-[11rem_minmax(0,1fr)_minmax(0,1fr)]">
        <Field
          as="select"
          controlClassName="h-12"
          label="Status"
          value={status}
          onChange={(event) => showStatus(event.target.value)}
        >
          <option value="pending">Waiting</option>
          <option value="approved">Approved</option>
          <option value="rejected">Not approved</option>
          <option value="all">All</option>
        </Field>
        <Field
          as="select"
          controlClassName="h-12"
          label={groupLabel}
          value={group}
          onChange={(event) => setGroup(event.target.value)}
        >
          <option value="">All</option>
          {groups.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </Field>
        <Field
          type="search"
          controlClassName="h-12"
          label="Search"
          placeholder="Team or word"
          className="col-span-2 sm:col-span-1"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-4 text-muted">
        <p
          ref={summaryRef}
          tabIndex={-1}
          role="status"
          className="scroll-mt-24 focus:outline-none"
        >
          {summary()}
        </p>
        {waitingHere > 0 && (
          <p className="hidden text-sm lg:block">
            On an item: <Key>A</Key> approve, <Key>R</Key> reject, <Key>N</Key>{" "}
            note, <Key>J</Key> next, <Key>K</Key> previous
          </p>
        )}
      </div>

      {visible.length ? (
        <RowList
          items={visible}
          extra={kept.size}
          listRef={listRef}
          label="Submissions"
        >
          {(item) => (
            <ReviewItem
              key={item.id}
              item={item}
              noteHint={noteHint}
              showStatus={status === "all"}
              onReview={review}
              onLeave={focusNextWaiting}
              onMove={move}
            />
          )}
        </RowList>
      ) : (
        empty()
      )}
    </>
  );
};

export default ReviewQueue;
