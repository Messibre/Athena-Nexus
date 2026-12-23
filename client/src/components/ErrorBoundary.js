import React from "react";
import { contacts } from "../content/site";
import { Button, EmptyState } from "./ui";

class ErrorBoundary extends React.Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidUpdate(previous) {
    if (this.state.failed && previous.resetKey !== this.props.resetKey) {
      this.setState({ failed: false });
    }
  }

  render() {
    if (!this.state.failed) return this.props.children;

    return (
      <div className="shell">
        <EmptyState
          headingLevel="h1"
          title="This page did not open"
          action={
            <>
              <Button onClick={() => window.location.reload()}>
                Load the page again
              </Button>
              <Button href="/" variant="secondary">
                Go to the first page
              </Button>
            </>
          }
        >
          <p>
            Your saved work is safe. If this happens again, write to{" "}
            <a className="link break-words" href={contacts.emailHref}>
              {contacts.email}
            </a>
            .
          </p>
        </EmptyState>
      </div>
    );
  }
}

export default ErrorBoundary;
