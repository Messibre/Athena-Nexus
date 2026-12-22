import React, { useEffect, useState } from "react";
import { Field, ProjectImage } from "../ui";
import { canUploadPictures } from "./uploadPicture";

const PictureField = ({ label, shape, url, file, error, onChange }) => {
  const [preview, setPreview] = useState("");

  useEffect(() => {
    if (!file) {
      setPreview("");
      return undefined;
    }
    const address = URL.createObjectURL(file);
    setPreview(address);
    return () => URL.revokeObjectURL(address);
  }, [file]);

  const picture = (
    <ProjectImage
      src={preview || url}
      alt={`${label} of your team`}
      className={shape}
    />
  );

  if (!canUploadPictures()) {
    return (
      <div>
        <p className="mb-2 font-normal text-strong">{label}</p>
        {picture}
      </div>
    );
  }

  return (
    <div className="min-w-0">
      {picture}
      <Field
        label={label}
        type="file"
        accept="image/*"
        className="mt-4"
        controlClassName="file:mr-4 file:cursor-pointer file:border-0 file:bg-transparent file:p-0 file:font-normal file:text-strong file:underline"
        hint={file && "This picture is saved together with your changes."}
        error={error}
        onChange={(event) => onChange(event.target.files?.[0] || null)}
      />
    </div>
  );
};

export default PictureField;
