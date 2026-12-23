import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { ChevronDown } from "lucide-react";
import {
  selectAdminMilestoneCategories,
  selectAdminMilestoneChallenges,
  selectAdminMilestoneLevels,
  selectAdminMilestoneSubmissions,
} from "../../redux/selectors/adminSelectors";
import {
  deleteAdminMilestoneCategory,
  deleteAdminMilestoneChallenge,
  deleteAdminMilestoneLevel,
} from "../../redux/thunks/adminThunks";
import { Button, EmptyState } from "../ui";
import CategoryForm from "./CategoryForm";
import ChallengeForm from "./ChallengeForm";
import DeleteDialog from "./DeleteDialog";
import LevelForm from "./LevelForm";
import { DoneNotice, RowActions, RowButton, SectionHeader } from "./parts";
import { idOf, levelName, plural, timeOf } from "./records";

const Hidden = ({ record }) =>
  record.isActive === false && (
    <span className="text-sm text-wait">Hidden from teams</span>
  );

const ChallengeRow = ({ challenge, onOpen }) => (
  <li className="flex flex-col gap-x-6 border-t border-line py-2 sm:flex-row sm:items-center sm:justify-between">
    <div className="min-w-0">
      <h4 className="font-normal">{challenge.title}</h4>
      <p className="flex flex-wrap gap-x-4 text-sm text-muted">
        <span className="capitalize">{challenge.difficulty || "beginner"}</span>
        <Hidden record={challenge} />
      </p>
    </div>
    <RowActions
      name={challenge.title}
      onEdit={() => onOpen("edit", "challenge", challenge)}
      onDelete={() => onOpen("delete", "challenge", challenge)}
    />
  </li>
);

const LevelRow = ({ level, challenges, expanded, onToggle, onOpen }) => {
  const listId = `level-${level._id}`;

  return (
    <li className="border-t border-line">
      <div className="flex flex-col gap-x-6 py-2 lg:flex-row lg:items-center lg:justify-between">
        <h3 className="min-w-0 text-base font-normal">
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls={expanded ? listId : undefined}
            onClick={onToggle}
            className="flex min-h-touch w-full items-center gap-3 text-left"
          >
            <ChevronDown
              size={18}
              strokeWidth={1.5}
              aria-hidden="true"
              className={`shrink-0 text-muted transition-transform ${expanded ? "" : "-rotate-90"}`}
            />
            <span className="min-w-0">
              {levelName(level)}
              <span className="flex flex-wrap gap-x-4 text-sm font-light text-muted">
                {plural(challenges.length, "challenge")}
                <Hidden record={level} />
              </span>
            </span>
          </button>
        </h3>
        <div className="pl-[1.875rem] lg:pl-0">
          <RowActions
            name={levelName(level)}
            onEdit={() => onOpen("edit", "level", level)}
            onDelete={() => onOpen("delete", "level", level)}
          >
            <RowButton
              onClick={() =>
                onOpen("edit", "challenge", {
                  categoryId: idOf(level.categoryId),
                  levelId: level._id,
                })
              }
            >
              Add a challenge
              <span className="sr-only"> to {levelName(level)}</span>
            </RowButton>
          </RowActions>
        </div>
      </div>
      {expanded && (
        <ul id={listId} className="mb-3 pl-[1.875rem]">
          {challenges.map((challenge) => (
            <ChallengeRow
              key={challenge._id}
              challenge={challenge}
              onOpen={onOpen}
            />
          ))}
          {!challenges.length && (
            <li className="border-t border-line py-3 text-muted">
              No challenges yet.
            </li>
          )}
        </ul>
      )}
    </li>
  );
};

const Milestones = () => {
  const dispatch = useDispatch();
  const categories = useSelector(selectAdminMilestoneCategories);
  const levels = useSelector(selectAdminMilestoneLevels);
  const challenges = useSelector(selectAdminMilestoneChallenges);
  const submissions = useSelector(selectAdminMilestoneSubmissions);
  const [expanded, setExpanded] = useState(() => new Set());
  // What is open: { action: "edit" | "delete", type, record } or null.
  const [open, setOpen] = useState(null);
  const [done, setDone] = useState("");

  const sortedCategories = [...categories].sort(
    (a, b) => (a.order || 0) - (b.order || 0),
  );
  const levelsOf = (categoryId) =>
    levels
      .filter((level) => idOf(level.categoryId) === categoryId)
      .sort((a, b) => a.levelNumber - b.levelNumber);
  // Teams see the challenges of a level in this order too.
  const challengesOf = (levelId) =>
    challenges
      .filter((challenge) => idOf(challenge.levelId) === levelId)
      .sort((a, b) => timeOf(a.createdAt) - timeOf(b.createdAt));

  const known = (list, id) => list.some((record) => record._id === id);
  const lostLevels = levels.filter(
    (level) => !known(categories, idOf(level.categoryId)),
  );
  const lostChallenges = challenges.filter(
    (challenge) => !known(levels, idOf(challenge.levelId)),
  );

  const openDialog = (action, type, record) =>
    setOpen({ action, type, record });
  const close = () => setOpen(null);
  const finish = (message) => {
    setOpen(null);
    setDone(message);
  };

  const toggle = (id) =>
    setExpanded((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  const saved = (record, message) => {
    if (open.type === "challenge") {
      setExpanded((current) => new Set(current).add(idOf(record.levelId)));
    }
    finish(message);
  };

  const submissionsWith = (key, id) =>
    submissions.filter((sub) => idOf(sub[key]) === id).length;

  // For each type: its name, why the server would refuse a delete, what goes
  // away, and the call that deletes it.
  const deletes = {
    category: ({ _id, name }) => ({
      name,
      blocked:
        levelsOf(_id).length > 0 &&
        `This category has ${plural(levelsOf(_id).length, "level")}. Delete the levels first.`,
      text: "This removes the category and its description. It has no levels. You cannot undo this.",
      run: deleteAdminMilestoneCategory,
    }),
    level: (level) => {
      const inside = challengesOf(level._id).length;
      const sent = submissionsWith("levelId", level._id);
      return {
        name: levelName(level),
        blocked:
          (inside > 0 &&
            `This level has ${plural(inside, "challenge")}. Delete the challenges first.`) ||
          (sent > 0 &&
            `Teams have sent ${plural(sent, "submission")} for this level. A level with submissions cannot be deleted. You can hide it from teams instead.`),
        text: "This removes the level and its description. It has no challenges and no submissions. You cannot undo this.",
        run: deleteAdminMilestoneLevel,
      };
    },
    challenge: ({ _id, title }) => {
      const sent = submissionsWith("challengeId", _id);
      return {
        name: title,
        blocked:
          sent > 0 &&
          `Teams have sent ${plural(sent, "submission")} for this challenge. A challenge with submissions cannot be deleted. You can hide it from teams instead.`,
        text: "This removes the challenge with its description, requirements, resources and tags. No team has sent work for it. You cannot undo this.",
        run: deleteAdminMilestoneChallenge,
      };
    },
  };
  const deleting =
    open?.action === "delete" ? deletes[open.type](open.record) : null;

  const remove = async () => {
    await dispatch(deleting.run(open.record._id)).unwrap();
    finish(`${deleting.name} is deleted.`);
  };

  const levelRow = (level) => (
    <LevelRow
      key={level._id}
      level={level}
      challenges={challengesOf(level._id)}
      expanded={expanded.has(level._id)}
      onToggle={() => toggle(level._id)}
      onOpen={openDialog}
    />
  );

  const editing = (type) => open?.action === "edit" && open.type === type;

  return (
    <>
      <SectionHeader
        title="Milestones"
        actions={
          <Button onClick={() => openDialog("edit", "category", {})}>
            Add a category
          </Button>
        }
      >
        A category holds levels. A level holds challenges.
      </SectionHeader>
      <DoneNotice onClose={() => setDone("")}>{done}</DoneNotice>

      {!categories.length && (
        <EmptyState title="No categories yet">
          Add a category first. Then add levels to it, and challenges to each
          level.
        </EmptyState>
      )}

      <div className="space-y-12 pt-4">
        {sortedCategories.map((category) => {
          const inside = levelsOf(category._id);
          return (
            <section key={category._id} aria-label={category.name}>
              <div className="flex flex-col gap-x-6 gap-y-1 pb-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0 max-w-text">
                  <h2 className="text-xl font-light">{category.name}</h2>
                  {category.description && <p>{category.description}</p>}
                  <Hidden record={category} />
                </div>
                <RowActions
                  name={category.name}
                  onEdit={() => openDialog("edit", "category", category)}
                  onDelete={() => openDialog("delete", "category", category)}
                >
                  <RowButton
                    onClick={() =>
                      openDialog("edit", "level", { categoryId: category._id })
                    }
                  >
                    Add a level
                    <span className="sr-only"> to {category.name}</span>
                  </RowButton>
                </RowActions>
              </div>
              <ul className="border-b border-line">
                {inside.map(levelRow)}
                {!inside.length && (
                  <li className="border-t border-line py-3 text-muted">
                    No levels yet.
                  </li>
                )}
              </ul>
            </section>
          );
        })}

        {lostLevels.length > 0 && (
          <section aria-label="Levels without a category">
            <h2 className="pb-3 text-xl font-light">
              Levels without a category
            </h2>
            <ul className="border-b border-line">{lostLevels.map(levelRow)}</ul>
          </section>
        )}
        {lostChallenges.length > 0 && (
          <section aria-label="Challenges without a level">
            <h2 className="pb-3 text-xl font-light">
              Challenges without a level
            </h2>
            <ul className="border-b border-line">
              {lostChallenges.map((challenge) => (
                <ChallengeRow
                  key={challenge._id}
                  challenge={challenge}
                  onOpen={openDialog}
                />
              ))}
            </ul>
          </section>
        )}
      </div>

      {editing("category") && (
        <CategoryForm category={open.record} onSaved={saved} onClose={close} />
      )}
      {editing("level") && (
        <LevelForm
          level={open.record}
          categories={sortedCategories}
          levels={levels}
          onSaved={saved}
          onClose={close}
        />
      )}
      {editing("challenge") && (
        <ChallengeForm
          challenge={open.record}
          categories={sortedCategories}
          levelsOf={levelsOf}
          onSaved={saved}
          onClose={close}
        />
      )}
      {deleting && (
        <DeleteDialog
          name={deleting.name}
          blocked={deleting.blocked}
          onDelete={remove}
          onClose={close}
        >
          {deleting.text}
        </DeleteDialog>
      )}
    </>
  );
};

export default Milestones;
