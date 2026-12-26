import React from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import TextSection from "../components/TextSection";
import Founders from "../components/story/Founders";
import { Button } from "../components/ui";
import { contacts } from "../content/site";
import { hackathons, members, summary } from "../content/story";
import { selectIsAuthenticated } from "../redux/selectors/authSelectors";

const { breakThePattern, zeroToAgent } = hackathons;

const steps = [
  "Register your team of three. You share one account.",
  <>
    Read the{" "}
    <Link to="/challenges" className="link">
      weekly challenge
    </Link>
    . You do not need an account for this.
  </>,
  "Build it and submit the link to your GitHub repository before the deadline.",
  "We review it. The result appears on your dashboard.",
  <>
    Approved projects appear in the{" "}
    <Link to="/gallery" className="link">
      gallery
    </Link>
    .
  </>,
];

const contactLinks = [
  { label: "Email", text: contacts.email, href: contacts.emailHref },
  { label: "Telegram", text: "Join our group", href: contacts.telegram },
  { label: "LinkedIn", text: "Follow our page", href: contacts.linkedin },
];

const JoinButton = () =>
  useSelector(selectIsAuthenticated) ? (
    <Button to="/dashboard">Open dashboard</Button>
  ) : (
    <Button to="/signup">Register your team</Button>
  );

const About = () => (
  <div className="shell pb-20">
    <header className="pb-12 pt-10 sm:pb-16 sm:pt-14">
      <h1 className="max-w-[17ch] text-4xl font-extralight">
        We were three students who wanted to stay consistent
      </h1>
      <p className="mt-6 max-w-text text-lg">{summary}</p>
      <div className="mt-8">
        <JoinButton />
      </div>
    </header>

    <section
      aria-labelledby="story-title"
      className="grid gap-4 border-t border-line py-8 lg:grid-cols-[17rem_1fr] lg:gap-12"
    >
      <h2 id="story-title" className="text-xl font-light">
        How it began
      </h2>
      <div className="max-w-text space-y-4">
        <p className="text-lg text-strong">
          Late one night, the three of us were talking about how to stay
          consistent. We wanted to build an environment where people push each
          other, and we dreamed bigger than just the three of us.
        </p>
        <p>
          That same night we made a Telegram group and a simple page.{" "}
          {members.sentence} We hold online sessions and build projects in
          groups.
        </p>
        <p>
          We also tell each other to join hackathons. {breakThePattern.name} was
          an {breakThePattern.event}, with {breakThePattern.field}. Our members
          built two of the top five, <strong>{breakThePattern.ours[0]}</strong>{" "}
          and <strong>{breakThePattern.ours[1]}</strong>. For most of them it
          was their first hackathon. {zeroToAgent.name} was a{" "}
          {zeroToAgent.event}, with {zeroToAgent.field}. Our members won{" "}
          {zeroToAgent.result}.
        </p>
        <p>
          We believe that motivation is not enough, and one short training is
          not enough. It takes a strong foundation, consistency and people
          beside you.
        </p>
        <Founders className="pt-4" />
      </div>
    </section>

    <TextSection title="How it works">
      <ol>
        {steps.map((step, index) => (
          <li
            key={index}
            className="flex gap-6 border-b border-line py-3 first:pt-0"
          >
            <span aria-hidden="true" className="w-4 shrink-0 text-muted">
              {index + 1}
            </span>
            <p className="min-w-0">{step}</p>
          </li>
        ))}
      </ol>
      <p className="pt-2">
        You can also learn a topic step by step in the{" "}
        <Link to="/milestones" className="link">
          milestones
        </Link>
        .
      </p>
    </TextSection>

    <TextSection title="Contact">
      <dl>
        {contactLinks.map(({ label, text, href }) => (
          <div
            key={label}
            className="items-center gap-x-4 sm:grid sm:grid-cols-[6rem_1fr] border-b border-line py-3 sm:py-2"
          >
            <dt className="text-muted">{label}</dt>
            <dd className="min-w-0">
              <a
                href={href}
                className="link inline-flex min-h-touch items-center"
                {...(href.startsWith("http") && {
                  target: "_blank",
                  rel: "noopener noreferrer",
                })}
              >
                {text}
              </a>
            </dd>
          </div>
        ))}
      </dl>
    </TextSection>
  </div>
);

export default About;
