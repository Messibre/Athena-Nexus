import React, { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useDispatch, useSelector } from "react-redux";
import ChangePassword from "../components/account/ChangePassword";
import MemberFields from "../components/account/MemberFields";
import PictureField from "../components/account/PictureField";
import SettingsSection from "../components/account/SettingsSection";
import { showErrors } from "../components/account/formHelpers";
import { findErrors, toForm, toPayload } from "../components/account/profile";
import {
  canUploadPictures,
  uploadPicture,
} from "../components/account/uploadPicture";
import { Button, Field, PageHeader } from "../components/ui";
import { selectUser } from "../redux/selectors/authSelectors";
import { fetchMe } from "../redux/thunks/authThunks";
import { updateUserProfile } from "../redux/thunks/usersThunks";

const links = [
  { name: "website", label: "Website", example: "https://your-site.com" },
  { name: "github", label: "GitHub", example: "https://github.com/your-team" },
  {
    name: "linkedin",
    label: "LinkedIn",
    example: "https://www.linkedin.com/in/your-name",
  },
  { name: "x", label: "X (Twitter)", example: "https://x.com/your-name" },
  {
    name: "instagram",
    label: "Instagram",
    example: "https://www.instagram.com/your-name",
  },
];

const noFiles = { profileImageUrl: null, coverImageUrl: null };
const noStatus = { tone: "", text: "" };

const Settings = () => {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const [form, setForm] = useState(() => toForm(user));
  const [files, setFiles] = useState(noFiles);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(noStatus);
  const [busy, setBusy] = useState(false);
  const statusRef = useRef(null);

  const change = (patch, ...names) => {
    setForm((current) => ({ ...current, ...patch }));
    setErrors((current) => ({
      ...current,
      ...Object.fromEntries(names.map((name) => [name, ""])),
    }));
    setStatus(noStatus);
  };

  const field = (name) => ({
    value: form[name],
    onChange: (event) => change({ [name]: event.target.value }, name),
    error: errors[name],
  });

  const picture = (name) => ({
    url: form[name],
    file: files[name],
    error: errors[name],
    onChange: (file) => {
      setFiles((current) => ({ ...current, [name]: file }));
      change({}, name);
    },
  });

  // A picture that fails keeps its old address, so the rest is still saved.
  const uploadPictures = async () => {
    const addresses = {};
    const failed = {};
    for (const [name, file] of Object.entries(files)) {
      if (!file) continue;
      try {
        addresses[name] = await uploadPicture(file);
      } catch {
        failed[name] = file;
      }
    }
    return { addresses, failed };
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (busy) return;

    const formElement = event.currentTarget;
    const found = findErrors(form);
    setStatus(noStatus);
    showErrors(formElement, setErrors, found);
    if (Object.keys(found).length) {
      setStatus({ tone: "text-bad", text: "Check the marked fields." });
      return;
    }

    setBusy(true);
    try {
      const { addresses, failed } = await uploadPictures();
      await dispatch(
        updateUserProfile({
          id: user._id || user.id,
          payload: toPayload(form, addresses),
        }),
      ).unwrap();
      const saved = await dispatch(fetchMe()).unwrap();

      const pictureErrors = Object.fromEntries(
        Object.keys(failed).map((name) => [
          name,
          "We could not upload this picture. Save again to retry, or choose a different one.",
        ]),
      );
      const allSaved = !Object.keys(failed).length;
      flushSync(() => {
        setForm(toForm(saved));
        setFiles({ ...noFiles, ...failed });
        setErrors(pictureErrors);
        setStatus(
          allSaved
            ? { tone: "text-ok", text: "Your changes are saved." }
            : {
                tone: "text-bad",
                text: "Saved, but not every picture.",
              },
        );
      });
    } catch (reason) {
      const why = typeof reason === "string" ? ` ${reason.replace(/\.$/, "")}.` : "";
      flushSync(() =>
        setStatus({
          tone: "text-bad",
          text: `We could not save your changes.${why} They are still here. Try again.`,
        }),
      );
    } finally {
      setBusy(false);
    }
    statusRef.current?.focus();
  };

  return (
    <div className="shell pb-20">
      <PageHeader title="Settings">
        You log in as <strong>{user.username}</strong>. Everything here belongs
        to the whole team.
      </PageHeader>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="[&_.control]:scroll-mb-48 [&_.control]:scroll-mt-32"
      >
        <SettingsSection
          title="Team"
          intro="Everyone sees your team name in the gallery."
        >
          <Field
            label="Team name"
            autoComplete="organization"
            {...field("displayName")}
          />
          <Field
            label="Headline"
            optional
            hint="One short line about your team."
            {...field("headline")}
          />
          <Field label="About your team" as="textarea" optional {...field("bio")} />
          <Field
            label="Location"
            optional
            placeholder="City or country"
            {...field("location")}
          />
          <Field
            label="Account email"
            type="email"
            optional
            hint="We use it to find your account when you log in with Google or GitHub."
            autoComplete="email"
            {...field("email")}
          />
          <Field
            label="Contact email"
            type="email"
            optional
            hint="So we can reach your team."
            autoComplete="email"
            {...field("contactEmail")}
          />
        </SettingsSection>

        <SettingsSection title="Members" intro="A team is three people.">
          <MemberFields
            members={form.members}
            errors={errors}
            onChange={(members) =>
              change({ members }, ...members.map(({ key }) => key))
            }
          />
        </SettingsSection>

        <SettingsSection title="Links" intro="Leave empty what you don't have.">
          {links.map(({ name, label, example }) => (
            <Field
              key={name}
              label={label}
              type="url"
              placeholder={example}
              value={form.socialLinks[name] || ""}
              onChange={(event) =>
                change(
                  {
                    socialLinks: {
                      ...form.socialLinks,
                      [name]: event.target.value,
                    },
                  },
                  name,
                )
              }
              error={errors[name]}
            />
          ))}
        </SettingsSection>

        <SettingsSection
          title="Pictures"
          intro={
            canUploadPictures()
              ? "We store your pictures with a service called Cloudinary."
              : "You can't upload new pictures at the moment. Everything else works."
          }
        >
          <div className="space-y-12">
            <PictureField
              label="Profile picture"
              shape="aspect-square w-40"
              {...picture("profileImageUrl")}
            />
            <PictureField
              label="Cover picture"
              shape="aspect-[3/1] w-full"
              {...picture("coverImageUrl")}
            />
          </div>
        </SettingsSection>

        <div className="sticky bottom-[var(--notices,0px)] z-10 flex flex-col-reverse items-start gap-x-5 gap-y-2 border-t border-line bg-page py-4 sm:flex-row sm:items-center">
          <Button type="submit" busy={busy} busyLabel="Saving">
            Save your changes
          </Button>
          <p
            ref={statusRef}
            role="status"
            tabIndex={-1}
            className={`min-w-0 outline-none sm:flex-1 ${status.tone}`}
          >
            {status.text}
          </p>
        </div>
      </form>

      <div className="mt-10">
        <SettingsSection
          title="Password"
          intro="If you only log in with Google or GitHub, you don't need one."
        >
          <ChangePassword username={user.username} />
        </SettingsSection>
      </div>
    </div>
  );
};

export default Settings;
