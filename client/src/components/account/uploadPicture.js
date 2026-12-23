const settings = () => ({
  cloudName: process.env.REACT_APP_CLOUDINARY_CLOUD_NAME,
  uploadPreset: process.env.REACT_APP_CLOUDINARY_UPLOAD_PRESET,
});

export const canUploadPictures = () => {
  const { cloudName, uploadPreset } = settings();
  return Boolean(cloudName && uploadPreset);
};

export const uploadPicture = async (file) => {
  const { cloudName, uploadPreset } = settings();
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", uploadPreset);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    { method: "POST", body: formData },
  );
  if (!response.ok) throw new Error(`Upload failed: ${response.status}`);

  return (await response.json()).secure_url;
};
