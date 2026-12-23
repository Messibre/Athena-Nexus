// Places dots in groups of three, like seeds in a sunflower: the first three sit
// in the middle and every new team joins on the outside. The math has no random
// part, so the server, the browser and the preview image all draw the same dots.

const GOLDEN_ANGLE = 2.399963;
const SIZE = 100;

const placeTeam = (index, teams, spread) => {
  const reach = SIZE / 2 - spread * 2;
  const distance = reach * Math.sqrt(index ? (index + 0.7) / (teams - 0.3) : 0);
  const angle = index * GOLDEN_ANGLE;
  const x = SIZE / 2 + distance * Math.cos(angle);
  const y = SIZE / 2 + distance * Math.sin(angle);
  const turn = index * 1.7 + 0.5;

  return [0, 1, 2].map((member) => {
    const around = turn + (member * 2 * Math.PI) / 3 + 0.14 * Math.sin(index * 5 + member * 3);
    return {
      x: Number((x + spread * Math.cos(around)).toFixed(2)),
      y: Number((y + spread * Math.sin(around)).toFixed(2)),
    };
  });
};

export const placeTeams = (teams, spread = 1.75) =>
  Array.from({ length: teams }, (_, index) => placeTeam(index, teams, spread));

// Rings of teams that arrive together. Six groups keep the drawing cheap to animate.
export const inWaves = (teams) => {
  const ends = [4, 10, 19, 31, 46, teams.length];
  return ends.map((end, index) => teams.slice(index ? ends[index - 1] : 1, end));
};
