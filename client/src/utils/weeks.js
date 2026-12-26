// The one name of a week, everywhere. Old data can miss the week or its title.
export const weekName = (week) => {
  if (!week?.week_number) return week?.title || "Week no longer exists";
  const number = `Week ${week.week_number}`;
  return week.title ? `${number}: ${week.title}` : number;
};
