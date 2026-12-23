import React from "react";
import { formatDateTime, timeLeft } from "../../utils/dates";
import { weekName } from "./projects";

const DeadlineLine = ({ week }) => (
  <>
    {weekName(week)}. {timeLeft(week.deadlineDate)}
    {week.deadlineDate && `, until ${formatDateTime(week.deadlineDate)}`}.
  </>
);

export default DeadlineLine;
