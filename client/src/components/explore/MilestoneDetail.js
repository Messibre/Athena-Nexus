import React, { forwardRef } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { contacts } from "../../content/site";
import { Button, Loading, Notice, StatusTag } from "../ui";
import MilestoneForm from "./MilestoneForm";
import ProjectLinks from "../ProjectLinks";
import ReviewNote from "../ReviewNote";
import OutLink from "./OutLink";

const ApprovedWork = ({ submission }) => (
  <>
    <ProjectLinks repoUrl={submission.repoUrl} liveUrl={submission.demoUrl} />
    {submission.notes && (
      <p className="whitespace-pre-line">{submission.notes}</p>
    )}
  </>
);

const YourWork = ({ account, mine, steps, step, onOpen }) => {
  const { challenge, submission, status } = step;
  const next = steps[steps.indexOf(step) + 1]?.challenge;

  if (account.checking || mine.status === "loading") {
    return <Loading label="Opening your account" className="min-h-[12rem]" />;
  }
  if (!account.signedIn) {
    return <Button to="/login">Log in to submit</Button>;
  }
  if (mine.status === "failed") {
    return (
      <Notice
        tone="bad"
        title="We could not load your work"
        action={<Button onClick={mine.retry}>Try again</Button>}
      />
    );
  }
  if (status === "locked") {
    const first = steps.find((other) => other.status === "next").challenge;
    return (
      <>
        <p>You can submit this after {first.title}.</p>
        <Button onClick={() => onOpen(first._id)}>Go to {first.title}</Button>
      </>
    );
  }

  const openNext = () => onOpen(next._id);
  return (
    <>
      {submission && <StatusTag status={status} />}
      {(submission?.reviewerNotes || status === "rejected") && (
        <ReviewNote note={submission.reviewerNotes} />
      )}
      {/* The review queue does not show changed work again by itself. */}
      {status === "rejected" && (
        <p>
          After you change it,{" "}
          <a href={contacts.emailHref} className="link">
            write to us
          </a>
          , so we review it again.
        </p>
      )}
      {status === "approved" ? (
        <ApprovedWork submission={submission} />
      ) : (
        <MilestoneForm
          key={challenge._id}
          userId={account.id}
          challenge={challenge}
          submission={submission}
          next={next}
          onOpenNext={openNext}
        />
      )}
    </>
  );
};

const TextList = ({ title, items, className, children }) =>
  items?.length > 0 && (
    <div>
      <h3 className="text-lg font-normal">{title}</h3>
      <ul className={`mt-2 space-y-1 ${className}`}>
        {items.map((item) => (
          <li key={item}>{children(item)}</li>
        ))}
      </ul>
    </div>
  );

// Says where this challenge is: topic, level and place in the level.
const Position = ({ category, level, steps, step }) => (
  <p className="mb-1">
    <span className="font-normal text-accent">
      {category.name}, level {level.levelNumber}
    </span>
    , challenge {steps.indexOf(step) + 1} of {steps.length}
  </p>
);

const Neighbours = ({ steps, step, onOpen }) => {
  const index = steps.indexOf(step);
  const before = steps[index - 1]?.challenge;
  const after = steps[index + 1]?.challenge;
  if (!before && !after) return null;

  return (
    <nav
      aria-label="Challenges in this level"
      className="flex flex-wrap justify-between gap-3 border-t border-line pt-6"
    >
      {before && (
        <Button
          variant="quiet"
          onClick={() => onOpen(before._id)}
          className="-ml-3 text-left"
        >
          <ArrowLeft
            size={18}
            strokeWidth={1.5}
            aria-hidden="true"
            className="shrink-0"
          />
          <span className="sr-only">Previous challenge: </span>
          {before.title || "Previous"}
        </Button>
      )}
      {after && (
        <Button
          variant={step.status === "approved" ? "primary" : "quiet"}
          onClick={() => onOpen(after._id)}
          className="ml-auto text-left"
        >
          <span className="sr-only">Next challenge: </span>
          {after.title || "Next"}
          <ArrowRight
            size={18}
            strokeWidth={1.5}
            aria-hidden="true"
            className="shrink-0"
          />
        </Button>
      )}
    </nav>
  );
};

const MilestoneDetail = forwardRef(function MilestoneDetail(
  { milestones, onOpen, onBack },
  headingRef,
) {
  const { account, mine, steps, step } = milestones;
  const { challenge } = step;

  return (
    <article className="max-w-text space-y-6">
      <div>
        <Button
          variant="quiet"
          onClick={onBack}
          className="my-2 !px-0 md:hidden"
        >
          <ArrowLeft size={18} strokeWidth={1.5} aria-hidden="true" />
          All challenges
        </Button>
        <Position {...milestones} />
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="scroll-mt-24 text-2xl font-light focus:outline-none"
        >
          {challenge.title || "No title yet"}
        </h2>
      </div>
      <p className="whitespace-pre-line">
        {challenge.description || "No description yet."}
      </p>
      <TextList
        title="Requirements"
        items={challenge.requirements}
        className="list-disc pl-5 marker:text-muted"
      >
        {(requirement) => requirement}
      </TextList>
      <TextList title="Helpful links" items={challenge.resources}>
        {(resource) => <OutLink href={resource} />}
      </TextList>
      <section
        aria-labelledby="your-work"
        className="space-y-4 border-t border-line pt-6"
      >
        <h3 id="your-work" className="text-xl font-light">
          Your work
        </h3>
        <YourWork
          account={account}
          mine={mine}
          steps={steps}
          step={step}
          onOpen={onOpen}
        />
      </section>
      <Neighbours steps={steps} step={step} onOpen={onOpen} />
    </article>
  );
});

export default MilestoneDetail;
