import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { selectAdminFeedback } from "../../redux/selectors/adminSelectors";
import { updateAdminFeedback } from "../../redux/thunks/adminThunks";
import { formatDateTime } from "../../utils/dates";
import useUrlState from "../../utils/useUrlState";
import { EmptyState, Field, Notice, StatusTag } from "../ui";
import { RowButton, RowList, SectionHeader, rowClass } from "./parts";
import { errorText, plural, timeOf } from "./records";

const categories = { bug: "Bug", suggestion: "Suggestion", praise: "Praise" };

const statuses = {
  new: { label: "New", tone: "text-wait", action: "Mark as new" },
  read: {
    label: "Read",
    tone: "text-ink",
    action: "Mark as read",
  },
  resolved: {
    label: "Resolved",
    tone: "text-ok",
    action: "Mark as resolved",
  },
};

const sentAt = (item) => item.createdAt || item.timestamp;

const FeedbackItem = ({ item }) => {
  const dispatch = useDispatch();
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const { label, tone } = statuses[item.status] || statuses.new;

  const change = async (status) => {
    setBusy(status);
    setError("");
    try {
      await dispatch(
        updateAdminFeedback({ id: item._id, payload: { status } }),
      ).unwrap();
    } catch (reason) {
      setError(errorText(reason));
    }
    setBusy("");
  };

  return (
    <li className={rowClass}>
      <div className="grid gap-x-10 gap-y-3 lg:grid-cols-[minmax(0,1fr)_auto]">
        <div className="min-w-0 max-w-text">
          <p className="whitespace-pre-line text-strong">{item.message}</p>
          <p className="mt-2 text-sm text-muted">
            {[
              categories[item.category] || item.category,
              formatDateTime(sentAt(item)),
            ]
              .filter(Boolean)
              .join(", ")}
          </p>
          <p className="text-sm text-muted">
            {item.email ? (
              <a
                href={`mailto:${item.email}`}
                className="link inline-block py-1"
              >
                {item.email}
              </a>
            ) : (
              "No email"
            )}
            {item.pageUrl && (
              <span className="block break-all">From {item.pageUrl}</span>
            )}
          </p>
        </div>
        <div className="lg:text-right">
          <StatusTag label={label} tone={tone} />
          <div className="-mx-3 mt-1 flex flex-wrap lg:justify-end">
            {Object.entries(statuses)
              .filter(([status]) => status !== item.status)
              .map(([status, { action }]) => (
                <RowButton
                  key={status}
                  onClick={() => change(status)}
                  disabled={Boolean(busy)}
                  busy={busy === status}
                  busyLabel="Saving"
                >
                  {action}
                </RowButton>
              ))}
          </div>
        </div>
      </div>
      {error && (
        <Notice tone="bad" title="This was not saved" className="mt-3">
          {error} Please try again.
        </Notice>
      )}
    </li>
  );
};

const Feedback = () => {
  const items = useSelector(selectAdminFeedback);
  const [filters, setFilters] = useUrlState({
    category: "all",
    status: "all",
    order: "desc",
  });
  const { category, status, order } = filters;
  const change = ({ target: { name, value } }) =>
    setFilters({ ...filters, [name]: value });

  const visible = items
    .filter(
      (item) =>
        (category === "all" || item.category === category) &&
        (status === "all" || item.status === status),
    )
    .sort(
      (a, b) =>
        (timeOf(sentAt(a)) - timeOf(sentAt(b))) * (order === "asc" ? 1 : -1),
    );

  return (
    <>
      <SectionHeader title="Feedback" />
      {items.length > 0 && (
        <>
          <div className="grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-3">
            <Field
              as="select"
              label="Category"
              value={category}
              name="category"
              onChange={change}
            >
              <option value="all">All</option>
              {Object.entries(categories).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Field>
            <Field
              as="select"
              label="Status"
              value={status}
              name="status"
              onChange={change}
            >
              <option value="all">All</option>
              {Object.entries(statuses).map(([value, { label }]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Field>
            <Field
              as="select"
              label="Order"
              className="col-span-2 sm:col-span-1"
              value={order}
              name="order"
              onChange={change}
            >
              <option value="desc">Newest first</option>
              <option value="asc">Oldest first</option>
            </Field>
          </div>
          <p role="status" className="py-3 text-muted">
            {plural(visible.length, "message")}
          </p>
        </>
      )}

      {visible.length > 0 && (
        <RowList items={visible} label="Feedback">
          {(item) => <FeedbackItem key={item._id} item={item} />}
        </RowList>
      )}
      {!items.length && <EmptyState title="No feedback yet" />}
      {items.length > 0 && !visible.length && (
        <EmptyState title="Nothing matches" />
      )}
    </>
  );
};

export default Feedback;
