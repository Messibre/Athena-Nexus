import React from "react";
import { formatDateTime, timeLeft } from "../../utils/dates";

const DeadlineLine = ({ week }) => (
  <>
    {timeLeft(week.deadlineDate)}
    {week.deadlineDate && `, until ${formatDateTime(week.deadlineDate)}`}
  </>
);

export default DeadlineLine;
