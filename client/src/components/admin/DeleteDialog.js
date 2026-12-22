import React, { useState } from "react";
import { Button, ConfirmDialog, Dialog } from "../ui";
import { errorText } from "./records";

// "blocked" says why the server would refuse. Then there is nothing to confirm.
const DeleteDialog = ({ name, blocked, children, onDelete, onClose }) => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (blocked) {
    return (
      <Dialog
        open
        title={`You cannot delete ${name}`}
        onClose={onClose}
        footer={
          <Button variant="secondary" onClick={onClose} data-autofocus>
            Close
          </Button>
        }
      >
        {blocked}
      </Dialog>
    );
  }

  const confirm = async () => {
    setBusy(true);
    setError("");
    try {
      await onDelete();
    } catch (reason) {
      setError(`${name} was not deleted. ${errorText(reason)}`);
      setBusy(false);
    }
  };

  return (
    <ConfirmDialog
      open
      title={`Delete ${name}?`}
      confirmLabel="Delete"
      busyLabel="Deleting"
      busy={busy}
      error={error}
      onConfirm={confirm}
      onClose={onClose}
    >
      {children}
    </ConfirmDialog>
  );
};

export default DeleteDialog;
