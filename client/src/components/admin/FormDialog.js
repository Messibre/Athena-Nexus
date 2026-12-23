import React, { useEffect, useId, useRef, useState } from "react";
import { Button, Dialog, Notice } from "../ui";
import { errorText } from "./records";

// Every admin form. It closes only after the server saved it, and it asks
// before it throws typed text away.
// "children" is a function that gets { field, values, set }.
const FormDialog = ({
  title,
  initial,
  validate,
  onSave,
  onClose,
  saveLabel = "Save",
  children,
}) => {
  const formId = useId();
  const formRef = useRef(null);
  const failureRef = useRef(null);
  const keepRef = useRef(null);
  const [start] = useState(initial);
  const [values, setValues] = useState(start);
  const [errors, setErrors] = useState({});
  const [attempts, setAttempts] = useState(0);
  const [failure, setFailure] = useState("");
  const [busy, setBusy] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    formRef.current?.querySelector('[aria-invalid="true"]')?.focus();
  }, [attempts]);

  useEffect(() => {
    if (failure) failureRef.current.focus();
  }, [failure]);

  useEffect(() => {
    if (leaving) keepRef.current.focus();
  }, [leaving]);

  const set = (name, value) => {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const field = (name) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: (event) => set(name, event.target.value),
  });

  const close = () => {
    const changed = JSON.stringify(values) !== JSON.stringify(start);
    if (changed && !leaving) setLeaving(true);
    else onClose();
  };

  const submit = async (event) => {
    event.preventDefault();
    setFailure("");
    const found = validate?.(values) || {};
    setErrors(found);
    if (Object.keys(found).length) {
      setAttempts((count) => count + 1);
      return;
    }

    setBusy(true);
    try {
      await onSave(values);
    } catch (error) {
      setFailure(errorText(error));
      setBusy(false);
    }
  };

  const footer = leaving ? (
    <>
      <p role="status" className="order-last self-center text-strong sm:order-none sm:mr-auto">
        You have not saved your changes.
      </p>
      <Button
        ref={keepRef}
        variant="secondary"
        onClick={() => setLeaving(false)}
      >
        Keep editing
      </Button>
      <Button variant="danger" onClick={onClose}>
        Leave without saving
      </Button>
    </>
  ) : (
    <>
      <Button variant="secondary" onClick={close} disabled={busy}>
        Cancel
      </Button>
      <Button type="submit" form={formId} busy={busy} busyLabel="Saving">
        {saveLabel}
      </Button>
    </>
  );

  return (
    <Dialog
      open
      wide
      title={title}
      onClose={close}
      closable={!busy}
      footer={footer}
    >
      <form
        id={formId}
        ref={formRef}
        noValidate
        onSubmit={submit}
        className="space-y-6"
      >
        {failure && (
          <div ref={failureRef} tabIndex={-1} className="focus:outline-none">
            <Notice tone="bad" title="This was not saved">
              {failure} What you typed is still here, so you can try again.
            </Notice>
          </div>
        )}
        {children({ field, values, set })}
      </form>
    </Dialog>
  );
};

export default FormDialog;
