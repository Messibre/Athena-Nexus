import React, { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import Choices from "../components/explore/Choices";
import MilestoneDetail from "../components/explore/MilestoneDetail";
import MilestoneOutline from "../components/explore/MilestoneOutline";
import useMilestones from "../components/explore/useMilestones";
import {
  Button,
  EmptyState,
  Loading,
  Notice,
  PageHeader,
} from "../components/ui";

export { selectTheme } from "../redux/selectors/themeSelectors";

// Shows how a list is loading, or why there is nothing in it.
const NoItems = ({ load, loadingLabel, errorTitle, children }) => {
  if (load.status === "failed") {
    return (
      <Notice
        tone="bad"
        title={errorTitle}
        action={<Button onClick={load.retry}>Try again</Button>}
        className="mt-8"
      >
        Check your connection, then try again.
      </Notice>
    );
  }
  return load.status === "ready" ? children : <Loading label={loadingLabel} />;
};

const Milestones = () => {
  const milestones = useMilestones();
  const { categories, category, levels, level, step, place, setPlace } =
    milestones;
  // A phone shows the list or one challenge. Wider screens show both.
  const [chosenView, setChosenView] = useState(null);
  const phoneView = chosenView || (milestones.resumed ? "challenge" : "list");
  const outlineRef = useRef(null);
  const headingRef = useRef(null);

  const loading =
    !place ||
    [milestones.levelsLoad, milestones.challengesLoad].some(
      ({ status }) => status === "loading",
    );
  const phoneDetail = phoneView === "challenge" && Boolean(step || loading);
  const onlyInList = phoneDetail ? "max-md:hidden" : "";

  const openChallenge = (challengeId) => {
    flushSync(() => {
      setPlace({ ...place, challengeId });
      setChosenView("challenge");
    });
    headingRef.current?.focus();
  };

  const showList = () => {
    flushSync(() => setChosenView("list"));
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

  return (
    <div className="shell-wide pb-20">
      <PageHeader
        title="Milestones"
        className={phoneDetail ? "max-md:sr-only" : ""}
      >
        Pick a topic, go through its levels and send in your work for review.
      </PageHeader>

      {categories.length > 0 ? (
        <div className={onlyInList}>
          <Choices
            label="Topic"
            options={categories.map(({ _id, name }) => ({
              value: _id,
              label: name,
            }))}
            value={category?._id}
            onChange={(categoryId) => setPlace({ categoryId })}
          />
          {category?.description && (
            <p className="mt-2">{category.description}</p>
          )}
        </div>
      ) : (
        <NoItems
          load={milestones.categoriesLoad}
          loadingLabel="Loading the milestones"
          errorTitle="We could not load the milestones"
        >
          <EmptyState
            title="No milestones yet"
            action={<Button to="/challenges">See the weekly challenge</Button>}
          >
            The topics appear here when we post them.
          </EmptyState>
        </NoItems>
      )}

      {categories.length > 0 && !levels.length && (
        <NoItems
          load={milestones.levelsLoad}
          loadingLabel="Loading the levels"
          errorTitle="We could not load the levels"
        >
          <EmptyState title={`Nothing in ${category?.name} yet`}>
            The levels appear here when we post them. Until then, pick another
            topic above.
          </EmptyState>
        </NoItems>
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
              load={milestones.challengesLoad}
              steps={milestones.steps}
              shown={step}
              onOpen={openChallenge}
            />
          </div>
          <div className={phoneDetail ? "" : "max-md:hidden"}>
            {step ? (
              <MilestoneDetail
                ref={headingRef}
                milestones={milestones}
                onOpen={openChallenge}
                onBack={showList}
              />
            ) : (
              loading && <Loading label="Loading the challenge" />
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Milestones;
