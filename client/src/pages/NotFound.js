import React from "react";
import { Link } from "react-router-dom";
import { Button, Dots } from "../components/ui";
import { contacts } from "../content/site";

const places = [
  {
    to: "/challenges",
    name: "Challenges",
    about: "this week's and all past ones",
  },
  { to: "/gallery", name: "Gallery", about: "what teams have built" },
  { to: "/milestones", name: "Milestones", about: "one topic, step by step" },
  { to: "/about", name: "About", about: "who we are and how it works" },
];

const NotFound = () => (
  <div className="shell pb-20 pt-12 sm:pt-20">
    <Dots filled={2} total={3} size={16} className="gap-3 text-edge" />
    <h1 className="mt-8 max-w-[14ch] text-4xl font-extralight">
      We cannot find this page
    </h1>
    <p className="mt-6 max-w-text text-lg">
      The address may have a mistake in it, or the page may have moved. You can
      start again from the home page.
    </p>
    <Button to="/" className="mt-8">
      Go to the home page
    </Button>

    <h2 className="mt-20 text-xl font-light">Or go straight to</h2>
    <ul className="mt-4 max-w-text border-t border-line">
      {places.map(({ to, name, about }) => (
        <li
          key={to}
          className="grid grid-cols-[6rem_1fr] items-center gap-x-4 border-b border-line py-2"
        >
          <span>
            <Link to={to} className="link inline-flex min-h-touch items-center">
              {name}
            </Link>
          </span>
          <span>{about}</span>
        </li>
      ))}
    </ul>
    <p className="mt-10 max-w-text">
      Did a link on our site bring you here? Tell us at{" "}
      <a href={contacts.emailHref} className="link">
        {contacts.email}
      </a>{" "}
      and we can fix it.
    </p>
  </div>
);

export default NotFound;
