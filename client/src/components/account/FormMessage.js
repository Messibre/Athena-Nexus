import React, { forwardRef } from "react";
import { Notice } from "../ui";

// A message that takes the keyboard focus after a form was sent. The margin
// keeps it clear of the page header when the browser scrolls to it.
const FormMessage = forwardRef(function FormMessage(
  { className = "", ...notice },
  ref,
) {
  return (
    <div
      ref={ref}
      tabIndex={-1}
      className={`scroll-mt-28 outline-none ${className}`}
    >
      <Notice {...notice} />
    </div>
  );
});

export default FormMessage;
