import React, { useRef, useState } from "react";
import {
  LazyMotion,
  domAnimation,
  m,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { useSelector } from "react-redux";
import { members } from "../../content/story";
import { selectTheme } from "../../redux/selectors/themeSelectors";
import { inWaves, placeTeams } from "./dots";

const DOT = 1.05;
const [founders, ...others] = placeTeams(Math.ceil(members.now / 3));
const waves = inWaves([founders, ...others]);

const NIGHT_TEXT = "#e6ece9";
const NIGHT_EMBER = "#e9b872";
const morningText = { light: "#1c1c1c", dark: "#e6ece9" };
const morningEmber = { light: "#be7a1e", dark: "#e9b872" };

// Both numbers are hidden while the sky is half bright and no text reads well on
// it. FLIP is the point where dark text reads better than light text on the changing sky.
const SUNRISE = [0.35, 0.7];
const FLIP = [0.515, 0.535];

const circles = (team) =>
  team.map(({ x, y }) => <circle key={`${x}-${y}`} cx={x} cy={y} r={DOT} />);

const First = () => (
  <>
    <p className="text-6xl font-extralight">{members.start}</p>
    <p className="mt-4 text-xl font-light sm:text-2xl">
      At first it was only us.
    </p>
  </>
);

const Now = () => (
  <>
    <p className="text-6xl font-extralight">{members.label}</p>
    <p className="mt-4 max-w-sm text-xl font-light sm:text-2xl">
      {members.sentence}
    </p>
  </>
);

const layout =
  "shell-wide grid items-center gap-8 landscape:grid-cols-2 lg:grid-cols-2";
const art = "mx-auto w-full max-w-[min(100%,56svh)] landscape:max-w-[min(100%,80svh)]";

const StillGrowth = () => (
  <section aria-label="How we grew">
    <div className="night bg-page py-20 text-strong sm:py-28">
      <div className={layout}>
        <div>
          <First />
        </div>
        <svg viewBox="35 42 30 16" aria-hidden="true" className="mx-auto w-full max-w-sm text-ember">
          <g fill="currentColor">{circles(founders)}</g>
        </svg>
      </div>
    </div>
    <div className="bg-page py-20 text-strong sm:py-28">
      <div className={layout}>
        <div>
          <Now />
        </div>
        <svg viewBox="0 0 100 100" aria-hidden="true" className={art}>
          <g fill="currentColor">{waves.flat().map(circles)}</g>
          <g className="text-ember" fill="currentColor">
            {circles(founders)}
          </g>
        </svg>
      </div>
    </div>
  </section>
);

const Wave = ({ progress, index, teams }) => {
  const start = 0.1 + index * 0.115;
  const opacity = useTransform(progress, [start, start + 0.1], [0, 1]);
  return <m.g style={{ opacity }}>{teams.map(circles)}</m.g>;
};

const MovingGrowth = () => {
  const theme = useSelector(selectTheme) === "light" ? "light" : "dark";
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  const morning = useTransform(scrollYProgress, SUNRISE, [0, 1]);
  const color = useTransform(scrollYProgress, FLIP, [
    NIGHT_TEXT,
    morningText[theme],
  ]);
  const ember = useTransform(scrollYProgress, FLIP, [
    NIGHT_EMBER,
    morningEmber[theme],
  ]);
  const firstOpacity = useTransform(scrollYProgress, [0.36, 0.44], [1, 0]);
  const nowOpacity = useTransform(scrollYProgress, [0.56, 0.64], [0, 1]);

  return (
    <LazyMotion features={domAnimation} strict>
      <section ref={ref} aria-label="How we grew" className="relative h-[260vh]">
        <div className="sticky top-0 h-[100svh] overflow-hidden">
          <div className="night absolute inset-0 bg-page" />
          <m.div
            className="absolute inset-0 bg-page"
            style={{ opacity: morning, willChange: "opacity" }}
          />
          <m.div
            className={`relative h-full content-center py-6 ${layout}`}
            style={{ color }}
          >
            <div className="grid">
              <m.div className="[grid-area:1/1]" style={{ opacity: firstOpacity }}>
                <First />
              </m.div>
              <m.div className="[grid-area:1/1]" style={{ opacity: nowOpacity }}>
                <Now />
              </m.div>
            </div>
            <svg viewBox="0 0 100 100" aria-hidden="true" className={art}>
              <g fill="currentColor">
                {waves.map((teams, index) => (
                  <Wave
                    key={index}
                    index={index}
                    teams={teams}
                    progress={scrollYProgress}
                  />
                ))}
              </g>
              <m.g style={{ fill: ember }}>{circles(founders)}</m.g>
            </svg>
          </m.div>
        </div>
      </section>
    </LazyMotion>
  );
};

// Without JavaScript, and for people who prefer less motion, the same story
// stands still: night with three dots, then morning with all of them. It also
// stays still for someone who scrolled before the app started, because the
// moving version is taller and would push the page under them.
const Growth = () => {
  const reducedMotion = useReducedMotion();
  const [alreadyScrolled] = useState(
    () => typeof window === "undefined" || window.scrollY > 0,
  );
  return alreadyScrolled || reducedMotion ? <StillGrowth /> : <MovingGrowth />;
};

export default Growth;
