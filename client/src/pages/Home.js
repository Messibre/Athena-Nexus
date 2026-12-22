import React from "react";
import { useSelector } from "react-redux";
import { Button, Dots } from "../components/ui";
import Founders from "../components/story/Founders";
import Growth from "../components/story/Growth";
import { contacts, motto } from "../content/site";
import { hackathons } from "../content/story";
import { selectIsAuthenticated } from "../redux/selectors/authSelectors";

const { breakThePattern, zeroToAgent } = hackathons;

const steps = [
  "Register a team of three.",
  "Read the new challenge. There is one every week.",
  "Build it together and submit it before the deadline.",
  "We review your project.",
  "Approved projects appear in the gallery, for everyone to see.",
];

const JoinButton = () =>
  useSelector(selectIsAuthenticated) ? (
    <Button to="/dashboard">Open your dashboard</Button>
  ) : (
    <Button to="/signup">Register your team</Button>
  );

const Night = () => (
  <section className="night bg-page text-ink">
    <div className="shell-wide relative flex min-h-[calc(100svh-4.25rem)] flex-col justify-end pb-14 pt-6 sm:pb-20 lg:justify-center lg:pt-24">
      <svg
        viewBox="16 8 64 62"
        aria-hidden="true"
        className="mb-4 ml-auto mr-4 w-28 text-ember sm:mb-10 sm:mr-12 sm:w-56 lg:absolute lg:right-24 lg:top-1/4 lg:m-0 lg:w-72"
      >
        <g fill="currentColor">
          <circle cx="24" cy="30" r="4.5" />
          <circle cx="70" cy="18" r="4.5" />
          <circle cx="56" cy="62" r="4.5" />
        </g>
      </svg>
      <p className="text-lg sm:text-xl">
        Late one night, three of us were talking about one question.
      </p>
      <h1 className="mt-5 max-w-[11ch] text-5xl font-extralight">
        How do we stay consistent?
      </h1>
      <p className="mt-6 max-w-text text-lg sm:mt-8">
        Athena Nexus grew out of that night. It is a student community where
        teams of three take a weekly coding challenge.
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
        <JoinButton />
        <Button to="/gallery" variant="quiet">
          See what teams have built
        </Button>
      </div>
    </div>
  </section>
);

const Decision = () => (
  <section className="night bg-page text-ink">
    <div className="shell-wide py-28 sm:py-40">
      <h2 className="max-w-[18ch] text-4xl font-extralight">
        That same night, we made a Telegram group and a simple page.
      </h2>
      <p className="mt-8 max-w-text text-lg lg:ml-auto">
        We wanted a place where people push each other. We dreamed bigger than
        just the three of us.
      </p>
    </div>
  </section>
);

const Hackathons = () => (
  <section className="bg-page">
    <div className="shell-wide pt-28 sm:pt-40">
      <p className="max-w-text text-xl font-light text-strong">
        We tell each other to join hackathons. Here is what our members did.
      </p>

      <div className="mt-16 sm:mt-24">
        <h2 className="text-win font-extralight">{breakThePattern.result}</h2>
        <Dots
          filled={breakThePattern.ours.length}
          total={breakThePattern.topPlaces}
          size={22}
          className="mt-8 gap-4 text-ember"
        />
        <div className="mt-8 grid gap-6 text-lg lg:grid-cols-2 lg:gap-16">
          <p className="max-w-text">
            {breakThePattern.name} was an {breakThePattern.event}, with{" "}
            {breakThePattern.field}. Our members built{" "}
            <strong>{breakThePattern.ours[0]}</strong> and{" "}
            <strong>{breakThePattern.ours[1]}</strong>. Both made the top five.
          </p>
          <p className="max-w-text">
            For most of these members, it was their first hackathon.
          </p>
        </div>
      </div>

      <div className="mt-32 sm:mt-48">
        <h2 className="text-win font-extralight">{zeroToAgent.result}</h2>
        <p className="mt-8 max-w-text text-lg">
          {zeroToAgent.name} was a {zeroToAgent.event}, with{" "}
          {zeroToAgent.field}. Both places went to our members.
        </p>
      </div>
    </div>

    <figure className="mt-12 sm:mt-16">
      <div className="builder-field relative text-edge" aria-hidden="true">
        <span className="absolute left-[38%] top-[34%] h-4 w-4 rounded-full bg-ember ring-[6px] ring-page sm:h-5 sm:w-5" />
        <span className="absolute left-[61%] top-[58%] h-4 w-4 rounded-full bg-ember ring-[6px] ring-page sm:h-5 sm:w-5" />
      </div>
      <figcaption className="shell-wide mt-4 text-muted">
        A field of nearly 8,000 builders. The two bright dots are 1st and 2nd
        place.
      </figcaption>
    </figure>
  </section>
);

const HowItWorks = () => (
  <section className="shell-wide grid gap-12 py-28 sm:py-40 lg:grid-cols-2 lg:gap-16">
    <div>
      <h2 className="max-w-[12ch] text-4xl font-extralight">
        It began with three. Every team is three.
      </h2>
      <Dots filled={3} total={3} size={22} className="mt-8 gap-4 text-ember" />
    </div>
    <div>
      <ol className="border-t border-line">
        {steps.map((step, index) => (
          <li
            key={step}
            className="flex gap-6 border-b border-line py-5 text-lg text-strong"
          >
            <span aria-hidden="true" className="w-4 shrink-0 text-muted">
              {index + 1}
            </span>
            {step}
          </li>
        ))}
      </ol>
      <p className="mt-6">
        We also hold online sessions and build projects in groups.
      </p>
    </div>
  </section>
);

const Belief = () => (
  <section className="border-t border-line">
    <div className="shell-wide grid gap-16 py-28 sm:py-40 lg:grid-cols-2">
      <div>
        <h2 className="text-4xl font-extralight">{motto}</h2>
        <p className="mt-8 max-w-text text-lg">
          Motivation alone is not enough. One short training is not enough. It
          takes a strong foundation, consistency and people beside you.
        </p>
      </div>
      <div>
        <h2 className="text-lg font-light text-ink">
          The three of us from that night
        </h2>
        <Founders className="mt-6" />
      </div>
    </div>
  </section>
);

const NextThree = () => (
  <section className="border-t border-line">
    <div className="shell-wide py-28 sm:py-44">
      <Dots size={22} className="gap-4 text-ember" />
      <h2 className="mt-8 max-w-[15ch] text-5xl font-extralight">
        The next three could be you and two friends.
      </h2>
      <div className="mt-10 flex flex-wrap gap-3">
        <JoinButton />
        <Button
          href={contacts.telegram}
          target="_blank"
          rel="noopener noreferrer"
          variant="secondary"
        >
          Join the Telegram group
        </Button>
      </div>
    </div>
  </section>
);

const Home = () => (
  <>
    <Night />
    <Decision />
    <Growth />
    <Hackathons />
    <HowItWorks />
    <Belief />
    <NextThree />
  </>
);

export default Home;
