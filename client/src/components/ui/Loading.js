import React from "react";

const Bar = ({ className }) => (
  <div className={`rounded-sm bg-raised ${className}`} />
);

const lines = (
  <div className="space-y-3">
    <Bar className="h-5 w-4/5 max-w-text" />
    <Bar className="h-5 w-3/5 max-w-lg" />
    <Bar className="h-5 w-2/5 max-w-sm" />
  </div>
);

const list = (
  <div className="divide-y divide-line border-y border-line">
    {[0, 1, 2, 3].map((row) => (
      <div key={row} className="py-5">
        <Bar className="h-5 w-3/5 max-w-md" />
      </div>
    ))}
  </div>
);

// Each shape has the layout of what comes after it, so the page does not jump.
const shapes = {
  lines,
  list,
  page: (
    <div className="shell space-y-8 pt-10">
      <Bar className="h-10 w-2/3 max-w-sm" />
      {lines}
      {list}
    </div>
  ),
  cards: (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {[0, 1, 2].map((card) => (
        <Bar key={card} className="h-64" />
      ))}
    </div>
  ),
  split: (
    <div className="md:grid md:grid-cols-[17rem_minmax(0,1fr)] md:gap-10 lg:grid-cols-[22rem_minmax(0,1fr)] lg:gap-16">
      {list}
      <div className="hidden space-y-6 md:block">
        <Bar className="h-8 w-2/5" />
        {lines}
      </div>
    </div>
  ),
};

const Loading = ({ label = "Loading", shape = "lines", className = "" }) => (
  <div role="status" className={`loading ${className}`}>
    <span className="sr-only">{label}</span>
    <div aria-hidden="true">{shapes[shape]}</div>
  </div>
);

export default Loading;
