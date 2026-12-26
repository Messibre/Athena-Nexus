import React from "react";
import { Button, PageHeader } from "../components/ui";
import { contacts } from "../content/site";

const NotFound = () => (
  <div className="shell pb-20">
    <PageHeader title="We cannot find this page">
      The address may have a mistake in it, or the page may have moved.
    </PageHeader>
    <Button to="/">Go to the home page</Button>
    <p className="mt-8">
      Did a link on our site bring you here? Tell us at{" "}
      <a href={contacts.emailHref} className="link">
        {contacts.email}
      </a>
    </p>
  </div>
);

export default NotFound;
