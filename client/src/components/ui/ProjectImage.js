import React, { useEffect, useState } from "react";

// Shows an image a team uploaded, and nothing when it is missing or broken.
const ProjectImage = ({
  src,
  alt = "",
  className = "aspect-[4/3] w-full",
  imageClassName = "object-cover",
  ...props
}) => {
  const [broken, setBroken] = useState(false);

  useEffect(() => setBroken(false), [src]);

  if (!src || broken) return null;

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
