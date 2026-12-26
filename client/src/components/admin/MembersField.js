import React, { useEffect, useRef } from "react";
import { Button, Field } from "../ui";

// The server replaces the whole member list with what it gets. So each row
// keeps the stored member as it is, and only the fields you type in change.
const fields = [
  { name: "name", label: "Name" },
  { name: "role", label: "Role" },
  { name: "githubUsername", label: "GitHub username" },
  { name: "email", label: "Email" },
  { name: "bio", label: "About" },
];

let lastKey = 0;
const row = (member, stored) => ({
  key: `member-${(lastKey += 1)}`,
  member,
  stored,
  removed: false,
});

export const toMemberRows = (members) =>
  (members || []).filter(Boolean).map((member) => row(member, true));

const isEmpty = ({ member }) =>
  fields.every(({ name }) => !member[name]?.trim());

export const membersToSend = (rows) =>
  rows
    .filter((one) => !one.removed && (one.stored || !isEmpty(one)))
    .map(({ member }) => member);

const MembersField = ({ members, onChange }) => {
  const listRef = useRef(null);
  const added = useRef(false);

  useEffect(() => {
    if (!added.current) return;
    added.current = false;
    listRef.current.lastElementChild.querySelector("input").focus();
  }, [members]);

  const change = (key, next) =>
    onChange(
      members.map((one) => (one.key === key ? { ...one, ...next } : one)),
    );

  const toggle = (one) => {
    if (one.stored) change(one.key, { removed: !one.removed });
    else onChange(members.filter(({ key }) => key !== one.key));
  };

  const add = () => {
    added.current = true;
    onChange([...members, row({ name: "" }, false)]);
  };

  return (
    <section>
      <h3 className="text-lg font-normal">Members</h3>
      <ul ref={listRef} className="mt-3 border-b border-line">
        {members.map((one, index) => {
          const name = one.member.name || `Member ${index + 1}`;
          return (
            <li key={one.key} className="border-t border-line py-4">
              <div className="flex items-center justify-between gap-4">
                <h4 className="min-w-0 font-normal">
                  {one.removed ? `${name} will be removed when you save` : name}
                </h4>
                <Button
                  variant="quiet"
                  className="-mr-3 shrink-0"
                  onClick={() => toggle(one)}
                >
                  {one.removed ? "Keep" : "Remove"}
                  <span className="sr-only"> {name}</span>
                </Button>
              </div>
              {!one.removed && (
                <div className="mt-2 grid gap-x-6 gap-y-4 sm:grid-cols-2">
                  {fields.map((item) => (
                    <Field
                      key={item.name}
                      label={item.label}
                      optional={item.name !== "name"}
                      value={one.member[item.name] || ""}
                      onChange={(event) =>
                        change(one.key, {
                          member: {
                            ...one.member,
                            [item.name]: event.target.value,
                          },
                        })
                      }
                    />
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <Button variant="secondary" className="mt-4" onClick={add}>
        Add member
      </Button>
    </section>
  );
};

export default MembersField;
