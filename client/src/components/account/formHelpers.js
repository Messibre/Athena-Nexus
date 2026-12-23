import { flushSync } from "react-dom";

// Shows the errors and moves the keyboard to the first field that needs a change.
export const showErrors = (form, setErrors, errors) => {
  flushSync(() => setErrors(errors));
  form.querySelector('[aria-invalid="true"]')?.focus();
};

export const isEmail = (value) => /^[^\s@]+@[^\s@]+$/.test(value);

export const isWebAddress = (value) => {
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
};
