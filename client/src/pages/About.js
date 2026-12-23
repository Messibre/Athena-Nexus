import React from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import TextSection from "../components/TextSection";
import Founders from "../components/story/Founders";
import { Button, Dots } from "../components/ui";
import { contacts } from "../content/site";
import { hackathons, members, summary } from "../content/story";
import { selectIsAuthenticated } from "../redux/selectors/authSelectors";

const { breakThePattern, zeroToAgent } = hackathons;

const steps = [
  <>
    <strong>Register your team.</strong> You are three people with one account.
  </>,
  <>
    <strong>Read the challenge.</strong> There is a new one every week, with a
    deadline. You can{" "}
    <Link to="/challenges" className="link">
      read them all
    </Link>{" "}
    without an account.
  </>,
  <>
    <strong>Build it and submit it.</strong> Send us the link to your GitHub
    repository. Add a live demo if you have one.
  </>,
  <>
    <strong>We review it.</strong> The answer appears on your dashboard.
  </>,
  <>
    <strong>Show it.</strong> Approved projects go into the{" "}
    <Link to="/gallery" className="link">
      gallery
    </Link>
    , for everyone to see.
  </>,
];

const contactLinks = [
  { label: "Email", text: contacts.email, href: contacts.emailHref },
  { label: "Telegram", text: "Join our group", href: contacts.telegram },
  { label: "LinkedIn", text: "Follow our page", href: contacts.linkedin },
];

const JoinButton = () =>
  useSelector(selectIsAuthenticated) ? (
    <Button to="/dashboard">Open your dashboard</Button>
  ) : (
    <Button to="/signup">Register your team</Button>
  );

const About = () => (
  <div className="shell pb-20">
    <header className="pb-20 pt-12 sm:pb-28 sm:pt-20">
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
      className="grid gap-10 border-t border-line py-14 sm:py-20 lg:grid-cols-[17rem_1fr] lg:gap-12"
    >
      <div>
        <h2 id="story-title" className="text-xl font-light">
          How it began
        </h2>
        <Dots filled={3} size={16} className="mt-5 gap-3 text-ember" />
      </div>
      <div className="max-w-text space-y-6 text-lg">
        <p className="text-xl text-strong">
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
        <Founders className="pt-8" />
      </div>
    </section>

    <TextSection title="How it works">
      <ol>
        {steps.map((step, index) => (
          <li
            key={index}
            className="flex gap-6 border-b border-line py-5 first:pt-0"
          >
            <span aria-hidden="true" className="w-4 shrink-0 text-muted">
              {index + 1}
            </span>
            <p className="min-w-0">{step}</p>
          </li>
        ))}
      </ol>
      <p className="pt-2">
        You can also learn one topic step by step in the{" "}
        <Link to="/milestones" className="link">
          milestones
        </Link>
        .
      </p>
      <div className="pt-4">
        <JoinButton />
      </div>
    </TextSection>

    <TextSection title="Talk to us">
      <p>A question, a problem or an idea? Write to us.</p>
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
