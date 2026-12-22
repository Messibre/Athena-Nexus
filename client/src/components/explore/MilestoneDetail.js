import React, { forwardRef } from "react";
import { ArrowLeft } from "lucide-react";
import { Button, Loading, Notice, StatusTag } from "../ui";
import MilestoneForm from "./MilestoneForm";
import OutLink from "./OutLink";
import ReviewerNotes from "./ReviewerNotes";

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

const YourWork = ({
  account,
  mine,
  challenge,
  submission,
  sendFirst,
  next,
  onOpen,
}) => {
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
  if (sendFirst) {
    return (
      <>
        <p>
          This challenge opens after you send {sendFirst.title}. You can already
          read it here.
        </p>
        <Button onClick={() => onOpen(sendFirst._id)}>
          Go to {sendFirst.title}
        </Button>
      </>
    );
  }

  const openNext = () => onOpen(next._id);
  return (
    <>
      {submission && <StatusTag status={submission.status} />}
      <ReviewerNotes>{submission?.reviewerNotes}</ReviewerNotes>
      {submission?.status === "approved" ? (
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

const MilestoneDetail = forwardRef(function MilestoneDetail(
  { challenge, position, onBack, ...work },
  headingRef,
) {
  return (
    <article className="space-y-8">
      <div>
        <Button
          variant="quiet"
          onClick={onBack}
          className="-ml-3 mb-4 mt-4 md:hidden"
        >
          <ArrowLeft size={18} strokeWidth={1.5} aria-hidden="true" />
          All challenges
        </Button>
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="scroll-mt-24 text-2xl font-extralight focus:outline-none"
        >
          {challenge.title || "No title yet"}
        </h2>
        <p className="mt-2">{position}</p>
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
        <YourWork challenge={challenge} {...work} />
      </section>
    </article>
  );
});

export default MilestoneDetail;
