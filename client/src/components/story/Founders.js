import React from "react";
import { founders } from "../../content/story";

const Founders = ({ className = "" }) => (
  <ul className={`space-y-8 ${className}`}>
    {founders.map(({ name, studies }) => (
      <li key={name}>
        <span className="block text-3xl font-extralight text-strong">{name}</span>
        <span className="mt-1 block text-ink">{studies} student</span>
      </li>
    ))}
  </ul>
);

export default Founders;
