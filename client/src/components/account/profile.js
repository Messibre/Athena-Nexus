import { isEmail, isWebAddress } from "./formHelpers";

const emptySocialLinks = {
  website: "",
  github: "",
  linkedin: "",
  x: "",
  instagram: "",
};

let lastKey = 0;

// The key only helps the page tell members apart. It is never sent.
export const newMember = (member = {}) => ({
  key: `member-${(lastKey += 1)}`,
  name: member.name || "",
  role: member.role || "",
  githubUsername: member.githubUsername || "",
  email: member.email || "",
  bio: member.bio || "",
});

export const hasData = ({ key: _key, ...fields }) =>
  Object.values(fields).some((value) => value.trim());

export const toForm = (user) => ({
  displayName: user.displayName || "",
  email: user.email || "",
  contactEmail: user.contactEmail || "",
  profileImageUrl: user.profileImageUrl || "",
  coverImageUrl: user.coverImageUrl || "",
  headline: user.headline || "",
  bio: user.bio || "",
  location: user.location || "",
  socialLinks: { ...emptySocialLinks, ...(user.socialLinks || {}) },
  members: (user.members || []).filter(Boolean).map(newMember),
});

// The server replaces the whole list of members and links, so every field goes
// back to it, also the ones nobody changed. A member with nothing typed is no member.
export const toPayload = (form, images) => ({
  ...form,
  ...images,
  members: form.members.filter(hasData).map(({ key: _key, ...member }) => member),
});

const emailError = "Write a full email address, like name@example.com.";
const linkError = "Write the full address. It starts with https://";

export const findErrors = (form) => {
  const errors = {};
  if (form.email && !isEmail(form.email)) errors.email = emailError;
  if (form.contactEmail && !isEmail(form.contactEmail)) {
    errors.contactEmail = emailError;
  }
  form.members.forEach((member) => {
    if (member.email && !isEmail(member.email)) errors[member.key] = emailError;
  });
  Object.entries(form.socialLinks).forEach(([name, value]) => {
    if (value && !isWebAddress(value)) errors[name] = linkError;
  });
  return errors;
};
