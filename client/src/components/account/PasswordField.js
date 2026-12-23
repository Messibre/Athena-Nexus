import React, { useEffect, useRef, useState } from "react";
import { Field } from "../ui";

const PasswordField = ({ label, className = "", ...props }) => {
  const [shown, setShown] = useState(false);
  const inputRef = useRef(null);

  // Sent as a hidden field again, so the browser never keeps it as normal text.
  useEffect(() => {
    const form = inputRef.current.form;
    const hide = () => setShown(false);
    form?.addEventListener("submit", hide);
    return () => form?.removeEventListener("submit", hide);
  }, []);

  return (
    <div className={`relative ${className}`}>
      <Field
        ref={inputRef}
        label={label}
        type={shown ? "text" : "password"}
        autoCapitalize="none"
        spellCheck={false}
        {...props}
      />
      <button
        type="button"
        onClick={() => setShown((value) => !value)}
        aria-label={`${shown ? "Hide" : "Show"} ${label.toLowerCase()}`}
        className="link absolute right-0 top-0 min-h-[1.6rem] pl-4 text-sm"
      >
        {shown ? "Hide" : "Show"}
      </button>
    </div>
  );
};

export default PasswordField;
