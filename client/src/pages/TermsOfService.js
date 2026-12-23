import React from "react";
import { Link } from "react-router-dom";
import TextSection from "../components/TextSection";
import { PageHeader } from "../components/ui";
import { contacts } from "../content/site";

const TermsOfService = () => (
  <div className="shell pb-20">
    <PageHeader title="Terms">
      <p>The rules for using Athena Nexus, in plain words.</p>
    </PageHeader>

    <TextSection title="Use it to learn and build">
      <p>
        Athena Nexus is for taking challenges together and submitting your work.
        Please use it only for that.
      </p>
      <p>
        Do not misuse our API, and do not do anything that stops the site from
        working for others.
      </p>
    </TextSection>

    <TextSection title="Look after your account">
      <p>You are responsible for keeping your account safe.</p>
      <p>What you tell us in a submission must be true.</p>
    </TextSection>

    <TextSection title="Your work stays yours">
      <p>Your team owns the projects it submits.</p>
      <p>
        Our admins review submissions and decide which ones to approve. Approved
        projects appear in the{" "}
        <Link to="/gallery" className="link">
          gallery
        </Link>
        , where everyone can see them.
      </p>
    </TextSection>

    <TextSection title="When we may stop an account">
      <p>
        We may limit or suspend an account that abuses the site, tries to cause
        harm or breaks these rules.
      </p>
    </TextSection>

    <TextSection title="When the site changes">
      <p>
        We may change how things work, to make the site safer, more reliable or
        better for learning.
      </p>
    </TextSection>

    <TextSection title="Questions">
      <p>
        Write to{" "}
        <a href={contacts.emailHref} className="link">
          {contacts.email}
        </a>
        . What we store about you is on the{" "}
        <Link to="/privacy" className="link">
          privacy page
        </Link>
        .
      </p>
    </TextSection>
  </div>
);

export default TermsOfService;
