import React from "react";
import { Link } from "react-router-dom";
import TextSection from "../components/TextSection";
import { PageHeader } from "../components/ui";
import { contacts } from "../content/site";

const stored = [
  {
    name: "Your account",
    text: "Your username, your team name, your email address if you give one, and your password in a scrambled form that we cannot read.",
  },
  {
    name: "Your team",
    text: "What you add yourself: the name, role, GitHub username, email address and short text of each member, your team's own text, location and links, and the pictures you upload.",
  },
  {
    name: "Your work",
    text: "The weekly projects and milestone work you send, our answer and notes, and which milestone levels you have reached.",
  },
  {
    name: "Your logins",
    text: "The type of browser and the IP address of each login, next to the record that keeps you logged in.",
  },
  {
    name: "Activity log",
    text: "When a team registers or logs in with a password, when a login fails, and when a weekly project is sent or changed.",
  },
  {
    name: "Feedback",
    text: "Your message, the page you sent it from, the type of browser, and your email address if you give one. We do not store your account with it, but the address of the page can point to your project.",
  },
];

const PrivacyPolicy = () => (
  <div className="shell pb-20">
    <PageHeader title="Privacy">
      <p>
        We store what your team gives us and what we need to run the site. This
        page says what that is, and who can see it.
      </p>
    </PageHeader>

    <TextSection title="What we store">
      <dl>
        {stored.map(({ name, text }) => (
          <div
            key={name}
            className="border-b border-line py-5 first:pt-0 last:border-0 last:pb-0"
          >
            <dt className="font-normal text-strong">{name}</dt>
            <dd className="mt-1">{text}</dd>
          </div>
        ))}
      </dl>
    </TextSection>

    <TextSection title="If you log in with Google or GitHub">
      <p>
        We store your name, email address, profile picture and account id from
        there. From GitHub we also store the link to your profile. We never see
        your Google or GitHub password.
      </p>
    </TextSection>

    <TextSection title="What we use it for">
      <p>
        To log you in, to run the challenges and milestones, to review projects
        and to keep the site safe. We also count requests from each IP address
        for a short time, to stop abuse.
      </p>
    </TextSection>

    <TextSection title="What everyone can see">
      <p>
        When we approve a project, it appears in the{" "}
        <Link to="/gallery" className="link">
          gallery
        </Link>{" "}
        with your team name, your username, your links, what you wrote about it
        and a picture if there is one. Your team name, username, profile picture
        and number of approved projects are also in our team ranking.
      </p>
      <p>
        The public pages do not show email addresses, the members of your team
        or our review notes. Only your team and our admins can see those. Our
        admins can see everything on this page except your password.
      </p>
    </TextSection>

    <TextSection title="Cookies and your browser">
      <p>
        When you log in, we set two cookies. They keep you logged in, and code
        on a page cannot read them. We have no advertising cookies.
      </p>
      <p>
        Your browser also remembers a few things for you: light or dark mode,
        that you logged in here, work you have not sent yet, the last page you
        opened, where you stopped
        in the milestones, and which messages you have closed. You can clear
        them in your browser settings.
      </p>
    </TextSection>

    <TextSection title="Services we use">
      <ul className="space-y-4">
        <li>
          <strong>Vercel</strong> hosts the site. Vercel Analytics counts page
          views without cookies. We cut off everything after the question mark
          in an address before it is counted.
        </li>
        <li>
          <strong>MongoDB</strong> is the database that holds what we store.
        </li>
        <li>
          <strong>Cloudinary</strong> stores the pictures you upload. Anyone who
          has the link to a picture can open it.
        </li>
      </ul>
    </TextSection>

    <TextSection title="Change it, or ask us">
      <p>
        You can change your team&apos;s details and your password in{" "}
        <Link to="/settings" className="link">
          settings
        </Link>
        . You cannot delete an account there. For that, or for any question
        about your data, write to{" "}
        <a href={contacts.emailHref} className="link">
          {contacts.email}
        </a>
        .
      </p>
    </TextSection>
  </div>
);

export default PrivacyPolicy;
