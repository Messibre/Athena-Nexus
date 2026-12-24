import React, { forwardRef } from "react";
import { Link } from "react-router-dom";

const base =
  "inline-flex min-h-touch items-center justify-center gap-2 rounded border py-2.5 text-center text-base font-normal transition-colors disabled:cursor-not-allowed disabled:opacity-60";

const variants = {
  primary:
    "border-action bg-action px-5 text-on-action enabled:hover:border-action-hover enabled:hover:bg-action-hover [&:is(a)]:hover:border-action-hover [&:is(a)]:hover:bg-action-hover",
  secondary:
    "border-edge bg-transparent px-5 text-strong enabled:hover:border-accent [&:is(a)]:hover:border-accent",
  quiet:
    "border-transparent bg-transparent px-3 text-strong enabled:hover:bg-raised [&:is(a)]:hover:bg-raised",
  danger:
    "border-bad bg-transparent px-5 text-bad enabled:hover:bg-bad enabled:hover:text-page",
};

// Renders a route link with "to", a normal link with "href" and a button otherwise.
const Button = forwardRef(function Button(
  {
    variant = "primary",
    to,
    href,
    busy = false,
    busyLabel,
    type = "button",
    className = "",
    disabled,
    children,
    ...props
  },
  ref,
) {
  const classes = `${base} ${variants[variant]} ${className}`;

  if (to) {
    return (
      <Link ref={ref} to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  if (href) {
    return (
      <a ref={ref} href={href} className={classes} {...props}>
        {children}
      </a>
    );
  }

  return (
    <button
      ref={ref}
      type={type}
      className={classes}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      {...props}
    >
      {busy && busyLabel ? busyLabel : children}
    </button>
  );
});

export default Button;
