import React, { useEffect, useState } from "react";
import { feedbackApi } from "../config/api";
import { Button, Dialog, Field, Notice } from "./ui";

const OPEN_EVENT = "app:open-feedback";
const MAX_MESSAGE = 1000;

export const openFeedback = () => window.dispatchEvent(new Event(OPEN_EVENT));

const empty = { category: "bug", message: "", email: "" };

const FeedbackDialog = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState(empty);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const onOpen = () => {
      setSent(false);
      setError("");
      setIsOpen(true);
    };
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, []);

  const change = (event) =>
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.message.trim()) {
      setError("Write a short message first.");
      return;
    }
    setSending(true);
    setError("");
    try {
      await feedbackApi.submitFeedback(form);
      setForm(empty);
      setSent(true);
    } catch (failure) {
      setError(
        failure.normalizedMessage ||
          "We could not send your feedback. Please try again.",
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog
      open={isOpen}
      onClose={() => setIsOpen(false)}
      title={sent ? "Thank you" : "Send feedback"}
    >
      {sent ? (
        <div role="status">
          <p>We have your message and we will read it.</p>
          <Button className="mt-6" onClick={() => setIsOpen(false)}>
            Close
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <p>
            Found a bug, or have an idea? Tell us. You do not need an account.
            We also get the address of the page you are on.
          </p>
          <Field
            as="select"
            name="category"
            label="What is it about?"
            value={form.category}
            onChange={change}
          >
            <option value="suggestion">An idea</option>
            <option value="bug">Something is broken</option>
            <option value="praise">Something you like</option>
          </Field>
          <Field
            as="textarea"
            name="message"
            label="Your message"
            value={form.message}
            onChange={change}
            maxLength={MAX_MESSAGE}
            hint={`${form.message.length} of ${MAX_MESSAGE} characters`}
            required
          />
          <Field
            type="email"
            name="email"
            label="Your email"
            optional
            hint="Only if you want an answer."
            autoComplete="email"
            value={form.email}
            onChange={change}
          />
          {error && <Notice tone="bad">{error}</Notice>}
          <Button type="submit" busy={sending} busyLabel="Sending">
            Send feedback
          </Button>
        </form>
      )}
    </Dialog>
  );
};

export default FeedbackDialog;
