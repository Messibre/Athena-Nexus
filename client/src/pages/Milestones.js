import React, { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useSelector } from "react-redux";
import Choices from "../components/explore/Choices";
import MilestoneDetail from "../components/explore/MilestoneDetail";
import MilestoneOutline from "../components/explore/MilestoneOutline";
import {
  adoptGuestPlace,
  loadPlace,
  savePlace,
} from "../components/explore/milestonePlace";
import useAccount from "../components/explore/useAccount";
import useRequest from "../components/explore/useRequest";
import {
  Button,
  EmptyState,
  Loading,
  Notice,
  PageHeader,
} from "../components/ui";
import {
  selectMilestoneCategories,
  selectMilestoneChallenges,
  selectMilestoneLevels,
  selectMyMilestoneSubmissions,
} from "../redux/selectors/milestonesSelectors";
import {
  fetchMilestoneCategories,
  fetchMilestoneChallenges,
  fetchMilestoneLevels,
  fetchMyMilestoneSubmissions,
} from "../redux/thunks/milestonesThunks";

export { selectTheme } from "../redux/selectors/themeSelectors";

const pick = (items, id) => items.find(({ _id }) => _id === id) || items[0];

const LoadError = ({ title, onRetry }) => (
  <Notice
    tone="bad"
    title={title}
    action={<Button onClick={onRetry}>Try again</Button>}
  >
    Check your connection, then try again.
  </Notice>
);

const Milestones = () => {
  const account = useAccount();
  // Stays null until we know whose place to open.
  const [place, setPlace] = useState(null);
  // A phone shows the list or one challenge. Wider screens show both.
  const [phoneView, setPhoneView] = useState("list");
  const outlineRef = useRef(null);
  const headingRef = useRef(null);

  const categories = useSelector(selectMilestoneCategories);
  const allMine = useSelector(selectMyMilestoneSubmissions);
  const loadCategories = useRequest("categories", fetchMilestoneCategories);
  const mine = useRequest(
    account.signedIn && `mine:${account.id}`,
    fetchMyMilestoneSubmissions,
  );

  const category = place ? pick(categories, place.categoryId) : undefined;
  const levels = useSelector((state) =>
    selectMilestoneLevels(state, category?._id),
  );
  const loadLevels = useRequest(category && `levels:${category._id}`, () =>
    fetchMilestoneLevels(category._id),
  );

  const level = place ? pick(levels, place.levelId) : undefined;
  const challenges = useSelector((state) =>
    selectMilestoneChallenges(state, level?._id),
  );
  const loadChallenges = useRequest(level && `challenges:${level._id}`, () =>
    fetchMilestoneChallenges(level._id),
  );

  const mineReady = mine.status === "ready";
  const submissionAt = (index) =>
    mineReady
      ? allMine.find(
          ({ challengeId }) =>
            (challengeId?._id || challengeId) === challenges[index]._id,
        )
      : undefined;
  const firstOpen = challenges.findIndex((_, index) => !submissionAt(index));
  const nextIndex = firstOpen === -1 ? challenges.length : firstOpen;

  const saved = challenges.findIndex(({ _id }) => _id === place?.challengeId);
  const canSuggest = !account.checking && mine.status !== "loading";
  const suggested = canSuggest
    ? Math.min(nextIndex, challenges.length - 1)
    : -1;
  const shownIndex = saved === -1 ? suggested : saved;
  const challenge = challenges[shownIndex];

  const loading =
    !place ||
    [loadLevels, loadChallenges].some(({ status }) => status === "loading");
  const phoneDetail =
    phoneView === "challenge" && Boolean(challenge || loading);

  useEffect(() => {
    if (account.checking) return;
    adoptGuestPlace(account.id);
    const lastPlace = loadPlace(account.id) || {};
    setPlace(lastPlace);
    if (lastPlace.challengeId) setPhoneView("challenge");
  }, [account.checking, account.id]);

  // Keeps the shown challenge on screen when the next one opens after a send.
  useEffect(() => {
    if (!challenge) return;
    const here = {
      categoryId: category._id,
      levelId: level._id,
      challengeId: challenge._id,
    };
    setPlace(here);
    savePlace(account.id, here);
  }, [category?._id, level?._id, challenge?._id]);

  const openChallenge = (challengeId) => {
    flushSync(() => {
      setPlace((current) => ({ ...current, challengeId }));
      setPhoneView("challenge");
    });
    headingRef.current?.focus();
  };

  const showList = () => {
    flushSync(() => setPhoneView("list"));
    outlineRef.current?.querySelector("[aria-current]")?.focus();
  };

  useEffect(() => {
    const onMobileBack = (event) => {
      if (window.innerWidth >= 768 || !phoneDetail) return;
      showList();
      event.preventDefault();
    };

    window.addEventListener("app:mobile-back", onMobileBack);
    return () => window.removeEventListener("app:mobile-back", onMobileBack);
  }, [phoneDetail]);

  const stateOf = (index) => {
    if (!mineReady) return null;
    if (index > nextIndex) return "locked";
    return submissionAt(index)?.status || "next";
  };

  const onlyInList = phoneDetail ? "max-md:hidden" : "";

  const content = () => {
    if (!categories.length) {
      if (loadCategories.status === "loading") {
        return <Loading label="Loading the milestones" />;
      }
      return loadCategories.status === "failed" ? (
        <LoadError
          title="We could not load the milestones"
          onRetry={loadCategories.retry}
        />
      ) : (
        <EmptyState
          title="No milestones yet"
          action={<Button to="/challenges">See the weekly challenge</Button>}
        >
          The topics appear here when we post them.
        </EmptyState>
      );
    }

    return (
      <>
        <Choices
          label="Topic"
          options={categories.map(({ _id, name }) => ({
            value: _id,
            label: name,
          }))}
          value={category?._id}
          onChange={(categoryId) => setPlace({ categoryId })}
          className={onlyInList}
        />
        {category?.description && (
          <p className={`mt-2 ${onlyInList}`}>{category.description}</p>
        )}

        {levels.length > 0 && (
          <div className="mt-8 md:grid md:grid-cols-[17rem_minmax(0,1fr)] md:gap-10 lg:grid-cols-[22rem_minmax(0,38rem)] lg:gap-24">
            <div ref={outlineRef} className={onlyInList}>
              <MilestoneOutline
                levels={levels}
                openLevelId={level?._id}
                onOpenLevel={(levelId) =>
                  setPlace({ categoryId: category._id, levelId })
                }
                load={loadChallenges}
                challenges={challenges}
                sentCount={
                  mineReady
                    ? challenges.filter((_, index) => submissionAt(index))
                        .length
                    : null
                }
                stateOf={stateOf}
                shownId={challenge?._id}
                onOpen={openChallenge}
              />
            </div>
            <div className={phoneDetail ? "" : "max-md:hidden"}>
              {challenge ? (
                <MilestoneDetail
                  ref={headingRef}
                  challenge={challenge}
                  position={`${category.name}, level ${level.levelNumber}. Challenge ${shownIndex + 1} of ${challenges.length}.`}
                  onBack={showList}
                  account={account}
                  mine={mine}
                  submission={submissionAt(shownIndex)}
                  sendFirst={
                    mineReady && shownIndex > nextIndex
                      ? challenges[nextIndex]
                      : null
                  }
                  next={challenges[shownIndex + 1]}
                  onOpen={openChallenge}
                />
              ) : (
                loading && <Loading label="Loading the challenge" />
              )}
            </div>
          </div>
        )}

        {!levels.length && loading && <Loading label="Loading the levels" />}
        {!levels.length && loadLevels.status === "failed" && (
          <div className="mt-8">
            <LoadError
              title="We could not load the levels"
              onRetry={loadLevels.retry}
            />
          </div>
        )}
        {!levels.length && loadLevels.status === "ready" && (
          <EmptyState title={`Nothing in ${category.name} yet`}>
            The levels appear here when we post them. Until then, pick another
            topic above.
          </EmptyState>
        )}
      </>
    );
  };

  return (
    <div className="shell-wide pb-20">
      <PageHeader
        title="Milestones"
        className={phoneDetail ? "max-md:sr-only" : ""}
      >
        Pick a topic, go through its levels and send in your work for review.
      </PageHeader>
      {content()}
    </div>
  );
};

export default Milestones;
