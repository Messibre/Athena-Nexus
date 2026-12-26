import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import {
  selectMilestoneCategories,
  selectMilestoneChallenges,
  selectMilestoneLevels,
  selectMyMilestoneSubmissions,
} from "../../redux/selectors/milestonesSelectors";
import {
  fetchMilestoneCategories,
  fetchMilestoneChallenges,
  fetchMilestoneLevels,
  fetchMyMilestoneSubmissions,
} from "../../redux/thunks/milestonesThunks";
import { adoptGuestPlace, loadPlace, savePlace } from "./milestonePlace";
import useAccount from "./useAccount";
import useRequest from "./useRequest";

const pick = (items, id) => items.find(({ _id }) => _id === id) || items[0];

// One step is a challenge with what the team sent for it. A challenge opens when
// all earlier ones are sent. "submissions" is null for guests and while unknown.
const toSteps = (challenges, submissions) => {
  const steps = challenges.map((challenge) => ({
    challenge,
    submission: submissions?.find(
      ({ challengeId }) => (challengeId?._id || challengeId) === challenge._id,
    ),
  }));
  const next = steps.find(({ submission }) => !submission);
  return steps.map((step) => ({
    ...step,
    status:
      submissions &&
      (step.submission?.status || (step === next ? "next" : "locked")),
  }));
};

const placeIn = (params) =>
  params.has("topic")
    ? {
        categoryId: params.get("topic"),
        levelId: params.get("level") || undefined,
        challengeId: params.get("challenge") || undefined,
      }
    : null;

// Loads the topics, the levels of one topic and the challenges of one level, and
// remembers which challenge is on screen. The address has it too, for sharing.
const useMilestones = () => {
  const account = useAccount();
  const [params, setParams] = useSearchParams();
  // Stays null until we know whose place to open.
  const [place, setPlace] = useState(null);
  const [resumed, setResumed] = useState(false);

  const categories = useSelector(selectMilestoneCategories);
  const categoriesLoad = useRequest("categories", fetchMilestoneCategories);
  const category = place ? pick(categories, place.categoryId) : undefined;

  const levels = useSelector((state) =>
    selectMilestoneLevels(state, category?._id),
  );
  const levelsLoad = useRequest(category && `levels:${category._id}`, () =>
    fetchMilestoneLevels(category._id),
  );
  const level = place ? pick(levels, place.levelId) : undefined;

  const challenges = useSelector((state) =>
    selectMilestoneChallenges(state, level?._id),
  );
  const challengesLoad = useRequest(level && `challenges:${level._id}`, () =>
    fetchMilestoneChallenges(level._id),
  );

  const submissions = useSelector(selectMyMilestoneSubmissions);
  const mine = useRequest(
    account.signedIn && `mine:${account.id}`,
    fetchMyMilestoneSubmissions,
  );
  const mineReady = mine.status === "ready";

  const steps = useMemo(
    () => toSteps(challenges, mineReady ? submissions : null),
    [challenges, submissions, mineReady],
  );
  const savedStep = steps.find(
    ({ challenge }) => challenge._id === place?.challengeId,
  );
  const suggestedStep =
    steps.find(({ submission }) => !submission) || steps[steps.length - 1];
  const settled = !account.checking && mine.status !== "loading";
  const step = savedStep || (settled ? suggestedStep : undefined);

  useEffect(() => {
    if (account.checking) return;
    adoptGuestPlace(account.id);
    const lastPlace = placeIn(params) || loadPlace(account.id) || {};
    setPlace(lastPlace);
    setResumed(Boolean(lastPlace.challengeId));
  }, [account.checking, account.id]);

  // Keeps the shown challenge on screen when the next one opens after a send.
  useEffect(() => {
    if (!step) return;
    const here = {
      categoryId: category._id,
      levelId: level._id,
      challengeId: step.challenge._id,
    };
    setPlace(here);
    savePlace(account.id, here);
    setParams(
      {
        topic: here.categoryId,
        level: here.levelId,
        challenge: here.challengeId,
      },
      { replace: true },
    );
  }, [category?._id, level?._id, step?.challenge._id]);

  return {
    account,
    mine,
    categories,
    categoriesLoad,
    category,
    levels,
    levelsLoad,
    level,
    challengesLoad,
    steps,
    step,
    place,
    setPlace,
    resumed,
  };
};

export default useMilestones;
