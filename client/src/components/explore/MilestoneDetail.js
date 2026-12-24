import React, { forwardRef } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { contacts } from "../../content/site";
import { Button, Loading, Notice, StatusTag } from "../ui";
import MilestoneForm from "./MilestoneForm";
import OutLink from "./OutLink";
import ReviewerNotes from "./ReviewerNotes";

const whatNow = {
  pending: "You can still change it until a reviewer approves it.",
  rejected: (
    <>
      Change your work and save it here. Then{" "}
      <a href={contacts.emailHref} className="link">
        write to us
      </a>
      , so we know it is ready for another look.
    </>
  ),
};

const ApprovedWork = ({ submission, next, onOpenNext }) => (
  <>
    <p>This work is approved, so it can no longer be changed.</p>
    <ul className="space-y-2">
      {submission.repoUrl && (
        <li>
          <OutLink href={submission.repoUrl}>Your code</OutLink>
        </li>
      )}
      {submission.demoUrl && (
        <li>
          <OutLink href={submission.demoUrl}>Your live site</OutLink>
        </li>
      )}
    </ul>
    {submission.notes && (
      <p className="whitespace-pre-line">Your notes: {submission.notes}</p>
    )}
    {next && <Button onClick={onOpenNext}>Go to {next.title}</Button>}
  </>
);

const YourWork = ({ account, mine, steps, step, onOpen }) => {
  const { challenge, submission, status } = step;
  const next = steps[steps.indexOf(step) + 1]?.challenge;

  if (account.checking || mine.status === "loading") {
    return <Loading label="Opening your account" className="min-h-[12rem]" />;
  }
  if (!account.signedIn) {
    return (
      <>
        <p>You need a team account to send your work for review.</p>
        <Button to="/login">Log in to send your work</Button>
      </>
    );
  }
  if (mine.status === "failed") {
    return (
      <Notice
        tone="bad"
        title="We could not load your work"
        action={<Button onClick={mine.retry}>Try again</Button>}
      >
        Try again to see what your team already sent.
      </Notice>
    );
  }
  if (status === "locked") {
    const first = steps.find((other) => other.status === "next").challenge;
    return (
      <>
        <p>
          This challenge opens after you send {first.title}. You can already
          read it here.
        </p>
        <Button onClick={() => onOpen(first._id)}>Go to {first.title}</Button>
      </>
    );
  }

  const openNext = () => onOpen(next._id);
  return (
    <>
      {submission && <StatusTag status={status} />}
      <ReviewerNotes>{submission?.reviewerNotes}</ReviewerNotes>
      {whatNow[status] && <p>{whatNow[status]}</p>}
      {status === "approved" ? (
        <ApprovedWork
          submission={submission}
          next={next}
          onOpenNext={openNext}
        />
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
      <ul className={`mt-3 space-y-2 ${className}`}>
        {items.map((item) => (
          <li key={item}>{children(item)}</li>
        ))}
      </ul>
    </div>
  );

// Says where this challenge is: topic, level and place in the level.
const Position = ({ category, levels, level, steps, step }) => {
  const number = steps.indexOf(step) + 1;
  return (
    <div className="mb-6">
      <p>
        <span className="font-normal text-accent">
          {category.name}, level {level.levelNumber}
        </span>
        {level.title && `: ${level.title}`}
        {levels.length > 1 && (
          <span className="text-muted"> ({levels.length} levels in all)</span>
        )}
      </p>
      <div aria-hidden="true" className="mt-3 flex gap-1">
        {steps.map(({ challenge }) => (
          <span
            key={challenge._id}
            className={`h-1.5 min-w-0 flex-1 rounded-full ${challenge === step.challenge ? "bg-accent" : "bg-line"}`}
          />
        ))}
      </div>
      <p className="mt-2 text-sm">
        Challenge {number} of {steps.length}
      </p>
    </div>
  );
};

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
        <Button variant="quiet" onClick={() => onOpen(before._id)} className="-ml-3 text-left">
          <ArrowLeft size={18} strokeWidth={1.5} aria-hidden="true" className="shrink-0" />
          <span className="sr-only">Previous challenge: </span>
          {before.title || "Previous"}
        </Button>
      )}
      {after && (
        <Button variant="quiet" onClick={() => onOpen(after._id)} className="-mr-3 ml-auto text-left">
          <span className="sr-only">Next challenge: </span>
          {after.title || "Next"}
          <ArrowRight size={18} strokeWidth={1.5} aria-hidden="true" className="shrink-0" />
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
    <article className="space-y-8">
      <div>
        <Button
          variant="quiet"
          onClick={onBack}
          className="my-4 !px-0 md:hidden"
        >
          <ArrowLeft size={18} strokeWidth={1.5} aria-hidden="true" />
          All challenges
        </Button>
        <Position {...milestones} />
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="scroll-mt-24 text-2xl font-extralight focus:outline-none"
        >
          {challenge.title || "No title yet"}
        </h2>
      </div>
      <p className="whitespace-pre-line text-lg">
        {challenge.description ||
          "This challenge does not have a description yet."}
      </p>
      <TextList
        title="What it needs"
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
        className="space-y-6 border-t border-line pt-8"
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
