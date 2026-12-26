import React from "react";
import { Button, Field } from "../ui";

export const noFilters = { search: "", week: "all", kind: "all" };

export const isFiltering = (filters) =>
  Object.keys(noFilters).some((name) => filters[name] !== noFilters[name]);

// "weekOptions" is missing for milestone work, because it belongs to no week.
const GalleryFilters = ({
  filters,
  onChange,
  weekOptions,
  kindLabel,
  kindOptions,
  summary,
  summaryRef,
  onClear,
}) => {
  const change = ({ target: { name, value } }) =>
    onChange({ ...filters, [name]: value });

  // A shared link can ask for something that no project has.
  const kinds =
    filters.kind === "all" || kindOptions.includes(filters.kind)
      ? kindOptions
      : [...kindOptions, filters.kind];

  return (
    <div role="search" className="mt-4">
      <div className="grid grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-x-4 gap-y-4 md:grid-cols-[minmax(0,2fr)_minmax(0,1.4fr)_minmax(0,1fr)] md:gap-x-6">
        <Field
          label="Search"
          type="search"
          name="search"
          value={filters.search}
          onChange={change}
          placeholder="Team, challenge or word"
          className="col-span-2 md:col-span-1"
          controlClassName="[&::-webkit-search-cancel-button]:grayscale"
        />
        {weekOptions && (
          <Field
            as="select"
            label="Week"
            name="week"
            value={filters.week}
            onChange={change}
            className="min-w-0"
          >
            <option value="all">All weeks</option>
            {weekOptions.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Field>
        )}
        <Field
          as="select"
          label={kindLabel}
          name="kind"
          value={filters.kind}
          onChange={change}
          className="min-w-0"
        >
          <option value="all">All</option>
          {kinds.map((kind) => (
            <option key={kind} value={kind}>
              {kind}
            </option>
          ))}
        </Field>
      </div>
      <div className="mt-3 flex min-h-touch flex-wrap items-center gap-x-6">
        <p
          ref={summaryRef}
          role="status"
          tabIndex={-1}
          className="focus:outline-none"
        >
          {summary}
        </p>
        {onClear && (
          <Button variant="quiet" className="!px-0" onClick={onClear}>
            Clear filters
          </Button>
        )}
      </div>
    </div>
  );
};

export default GalleryFilters;
