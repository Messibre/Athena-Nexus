import React, { useId } from "react";

const SettingsSection = ({ title, intro, children }) => {
  const titleId = useId();

  return (
    <section
      aria-labelledby={titleId}
      className="grid gap-x-12 gap-y-4 border-t border-line py-8 md:grid-cols-[14rem_minmax(0,1fr)]"
    >
      <div>
        <h2 id={titleId} className="text-xl font-light">
          {title}
        </h2>
        {intro && <p className="mt-1 text-sm text-muted">{intro}</p>}
      </div>
      <div className="min-w-0 max-w-3xl space-y-5">{children}</div>
    </section>
  );
};

export default SettingsSection;
