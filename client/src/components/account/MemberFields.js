import React, { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Button, ConfirmDialog, Field } from "../ui";
import { hasData, newMember } from "./profile";

const Member = ({ member, position, error, open, onToggle, onChange, onRemove }) => {
  const title = member.name || `Member ${position}`;
  const field = (name) => ({
    value: member[name],
    onChange: (event) => onChange({ [name]: event.target.value }),
    autoComplete: "off",
  });

  return (
    <li className="border-b border-line">
      <details open={open} onToggle={(event) => onToggle(event.currentTarget.open)}>
        <summary className="flex min-h-touch cursor-pointer list-none items-center justify-between gap-4 py-3 [&::-webkit-details-marker]:hidden">
          <span className="min-w-0 break-words">
            <span className="text-strong">{title}</span>
            {member.role && <span className="text-muted">, {member.role}</span>}
          </span>
          <span className="link shrink-0 text-sm">
            {open ? "Close" : "Change"}
          </span>
        </summary>
        <div
          role="group"
          aria-label={title}
          className="grid gap-6 pb-8 pt-3 sm:grid-cols-2"
        >
          <Field label="Name" {...field("name")} data-member={member.key} />
          <Field label="Role" optional {...field("role")} />
          <Field
            label="GitHub username"
            optional
            autoCapitalize="none"
            spellCheck={false}
            {...field("githubUsername")}
          />
          <Field
            label="Email"
            type="email"
            optional
            error={error}
            {...field("email")}
          />
          <Field
            label="About"
            as="textarea"
            optional
            className="sm:col-span-2"
            {...field("bio")}
          />
          <div className="sm:col-span-2">
            <Button variant="danger" onClick={onRemove}>
              Remove {member.name || "this member"}
            </Button>
          </div>
        </div>
      </details>
    </li>
  );
};

const MemberFields = ({ members, errors, onChange }) => {
  const [opened, setOpened] = useState([]);
  const [leaving, setLeaving] = useState(null);
  const listRef = useRef(null);
  const addRef = useRef(null);

  const toggle = (key, open) =>
    setOpened((keys) =>
      open ? [...new Set([...keys, key])] : keys.filter((item) => item !== key),
    );

  const change = (key, patch) =>
    onChange(
      members.map((member) =>
        member.key === key ? { ...member, ...patch } : member,
      ),
    );

  const add = () => {
    const member = newMember();
    flushSync(() => {
      onChange([...members, member]);
      toggle(member.key, true);
    });
    listRef.current.querySelector(`[data-member="${member.key}"]`)?.focus();
  };

  const remove = (key) => {
    flushSync(() => {
      setLeaving(null);
      onChange(members.filter((member) => member.key !== key));
    });
    addRef.current.focus();
  };

  return (
    <>
      {members.length ? (
        <ul ref={listRef} className="border-t border-line">
          {members.map((member, index) => (
            <Member
              key={member.key}
              member={member}
              position={index + 1}
              error={errors[member.key]}
              open={opened.includes(member.key) || Boolean(errors[member.key])}
              onToggle={(open) => toggle(member.key, open)}
              onChange={(patch) => change(member.key, patch)}
              onRemove={() =>
                hasData(member) ? setLeaving(member) : remove(member.key)
              }
            />
          ))}
        </ul>
      ) : (
        <p>You have not added anyone yet.</p>
      )}
      <Button ref={addRef} variant="secondary" onClick={add}>
        Add a member
      </Button>
      <ConfirmDialog
        open={Boolean(leaving)}
        title={`Remove ${leaving?.name || "this member"}?`}
        confirmLabel="Remove"
        cancelLabel="Keep"
        onConfirm={() => remove(leaving.key)}
        onClose={() => setLeaving(null)}
      >
        Their name, role, GitHub username, email and text go away when you save
        your changes.
      </ConfirmDialog>
    </>
  );
};

export default MemberFields;
