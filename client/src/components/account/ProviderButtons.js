import React from "react";
import { Button } from "../ui";

const ProviderButtons = ({ onSelect }) => (
  <div className="flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
    <Button
      variant="secondary"
      className="flex-1"
      onClick={() => onSelect("google")}
    >
      Continue with Google
    </Button>
    <Button
      variant="secondary"
      className="flex-1"
      onClick={() => onSelect("github")}
    >
      Continue with GitHub
    </Button>
  </div>
);

export default ProviderButtons;
