import React, { useEffect, useState } from "react";
import Dots from "./Dots";

// Shows an image a team uploaded. When it is missing or broken, a quiet panel
// takes its place, or whatever "fallback" says. Pass fallback={null} for nothing.
const ProjectImage = ({
  src,
  alt = "",
  className = "aspect-[4/3] w-full",
  imageClassName = "object-cover",
  fallback,
  ...props
}) => {
  const [broken, setBroken] = useState(false);

  useEffect(() => setBroken(false), [src]);

  if (!src || broken) {
    if (fallback !== undefined) return fallback;
    return (
      <div
        className={`flex flex-col items-center justify-center gap-3 rounded-sm border border-line bg-raised text-sm text-muted ${className}`}
      >
        <Dots size={10} />
        No picture yet
      </div>
    );
  }

  return (
    <div
      className={`overflow-hidden rounded-sm border border-line bg-raised ${className}`}
    >
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        onError={() => setBroken(true)}
        className={`h-full w-full ${imageClassName}`}
        {...props}
      />
    </div>
  );
};

export default ProjectImage;
