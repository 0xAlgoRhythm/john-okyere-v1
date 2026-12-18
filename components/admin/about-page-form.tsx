"use client";

import {
  ArrowDown01Icon,
  ArrowUp01Icon,
  Delete02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";
import { saveAboutPage } from "@/app/admin/actions";
import { FormFooter } from "@/components/admin/form-footer";
import { MediaInput } from "@/components/admin/media-input";
import {
  cardClass,
  errorClass,
  helpClass,
  inputClass,
  labelClass,
} from "@/components/admin/styles";
import { SubmitButton } from "@/components/admin/submit-button";
import { useFormAction } from "@/components/admin/use-form-action";
import { Button } from "@/components/ui/button";
import type {
  AboutPage,
  EducationItem,
  StoryChapter,
} from "@/lib/content/about-page";
import { MAX_EDUCATION, MAX_STORY_CHAPTERS } from "@/lib/content/about-page";

interface AboutPageFormProps {
  about: AboutPage;
  blobEnabled: boolean;
  /** Which language version this form saves (en, pt or es). */
  lang: string;
  /** When the stored page last changed; a save from an older copy is refused */
  version: string;
}

type Row<T> = T & { key: string };

function withKeys<T extends object>(items: T[]): Row<T>[] {
  return items.map((item) => ({ ...item, key: crypto.randomUUID() }));
}

function move<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

const EMPTY_CHAPTER: StoryChapter = {
  period: "",
  title: "",
  text: "",
  image: "",
  caption: "",
};
const EMPTY_EDUCATION: EducationItem = {
  school: "",
  credential: "",
  period: "",
  detail: "",
};

interface RowToolsProps {
  index: number;
  count: number;
  label: string;
  onMove: (to: number) => void;
  onRemove: () => void;
}

function RowTools({ index, count, label, onMove, onRemove }: RowToolsProps) {
  return (
    <div className="flex items-center gap-1">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        disabled={index === 0}
        onClick={() => onMove(index - 1)}
        aria-label={`Move ${label} up`}
      >
        <HugeiconsIcon icon={ArrowUp01Icon} size={16} aria-hidden="true" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        disabled={index === count - 1}
        onClick={() => onMove(index + 1)}
        aria-label={`Move ${label} down`}
      >
        <HugeiconsIcon icon={ArrowDown01Icon} size={16} aria-hidden="true" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={onRemove}
        aria-label={`Remove ${label}`}
      >
        <HugeiconsIcon icon={Delete02Icon} size={16} aria-hidden="true" />
      </Button>
    </div>
  );
}

export function AboutPageForm({
  about,
  blobEnabled,
  lang,
  version,
}: AboutPageFormProps) {
  const { state, pending, onSubmit } = useFormAction(saveAboutPage);
  const [story, setStory] = useState(() => withKeys(about.story));
  const [education, setEducation] = useState(() => withKeys(about.education));
  const err = (k: string) => state.fieldErrors?.[k];
  // Portuguese and Spanish follow the English structure: only the wording is edited here
  const textOnly = lang !== "en";

  function input(
    name: string,
    label: string,
    value: string,
    kind: "input" | "textarea" = "input",
  ) {
    const id = `a-${name}`;
    return (
      <div className="space-y-2">
        <label htmlFor={id} className={labelClass}>
          {label}
        </label>
        {kind === "textarea" ? (
          <textarea
            id={id}
            name={name}
            defaultValue={value}
            rows={4}
            className={inputClass}
            aria-invalid={err(name) ? true : undefined}
          />
        ) : (
          <input
            id={id}
            name={name}
            defaultValue={value}
            className={inputClass}
            aria-invalid={err(name) ? true : undefined}
          />
        )}
        {err(name) && <p className={errorClass}>{err(name)}</p>}
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <input type="hidden" name="lang" value={lang} />
      <input type="hidden" name="version" value={state.version ?? version} />
      {textOnly && (
        <p className={`${cardClass} text-sm text-muted-foreground`}>
          Photos, chapter order, schools and the photo wall follow the English
          page. Here you correct the wording only; your corrections are kept
          until the English text they translate changes.
        </p>
      )}

      <section className={`${cardClass} space-y-5`}>
        <h2 className="text-sm font-medium text-foreground">Opening</h2>
        {input("headline", "Headline", about.headline)}
        {input("intro", "Introduction", about.intro, "textarea")}
        <p className={`-mt-3 ${helpClass}`}>
          Wrap words in **double asterisks** to highlight them.
        </p>
        {!textOnly && (
          <div className="space-y-2">
            <span className={labelClass}>Portrait photo</span>
            <MediaInput
              name="portrait"
              defaultValue={about.portrait}
              blobEnabled={blobEnabled}
              invalid={Boolean(err("portrait"))}
            />
            {err("portrait") && <p className={errorClass}>{err("portrait")}</p>}
          </div>
        )}
      </section>

      <section className={`${cardClass} space-y-5`}>
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-medium text-foreground">
              Story chapters
            </h2>
            <p className={helpClass}>
              Shown in order as an animated timeline. Up to {MAX_STORY_CHAPTERS}
              .
            </p>
          </div>
          {!textOnly && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={story.length >= MAX_STORY_CHAPTERS}
              onClick={() =>
                setStory((s) => [...s, ...withKeys([EMPTY_CHAPTER])])
              }
            >
              Add chapter
            </Button>
          )}
        </div>
        {story.length === 0 && (
          <p className={helpClass}>
            No chapters yet. Add one to start the story.
          </p>
        )}
        <ol className="space-y-4">
          {story.map((c, i) => (
            <li
              key={c.key}
              className="space-y-4 rounded-xl border border-border p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm text-muted-foreground">
                  Chapter {i + 1}
                </span>
                {!textOnly && (
                  <RowTools
                    index={i}
                    count={story.length}
                    label={`chapter ${i + 1}`}
                    onMove={(to) => setStory((s) => move(s, i, to))}
                    onRemove={() =>
                      setStory((s) => s.filter((_, j) => j !== i))
                    }
                  />
                )}
              </div>
              <div className="grid gap-4 sm:grid-cols-[10rem_1fr]">
                {input(`story.${i}.period`, "When", c.period)}
                {input(`story.${i}.title`, "Title", c.title)}
              </div>
              {input(`story.${i}.text`, "Story", c.text, "textarea")}
              {!textOnly && (
                <div className="space-y-2">
                  <span className={labelClass}>Photo</span>
                  <MediaInput
                    name={`story.${i}.image`}
                    defaultValue={c.image}
                    blobEnabled={blobEnabled}
                    invalid={Boolean(err(`story.${i}.image`))}
                  />
                  {err(`story.${i}.image`) && (
                    <p className={errorClass}>{err(`story.${i}.image`)}</p>
                  )}
                </div>
              )}
              {input(`story.${i}.caption`, "Photo caption", c.caption)}
            </li>
          ))}
        </ol>
      </section>

      <section className={`${cardClass} space-y-5`}>
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-medium text-foreground">
              Education and programmes
            </h2>
            <p className={helpClass}>Degrees, scholarships, fellowships.</p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            hidden={textOnly}
            disabled={education.length >= MAX_EDUCATION}
            onClick={() =>
              setEducation((s) => [...s, ...withKeys([EMPTY_EDUCATION])])
            }
          >
            Add entry
          </Button>
        </div>
        <ol className="space-y-4">
          {education.map((e, i) => (
            <li
              key={e.key}
              className="space-y-4 rounded-xl border border-border p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm text-muted-foreground">
                  Entry {i + 1}
                </span>
                {!textOnly && (
                  <RowTools
                    index={i}
                    count={education.length}
                    label={`entry ${i + 1}`}
                    onMove={(to) => setEducation((s) => move(s, i, to))}
                    onRemove={() =>
                      setEducation((s) => s.filter((_, j) => j !== i))
                    }
                  />
                )}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {textOnly ? (
                  <div className="space-y-2">
                    <span className={labelClass}>School or programme</span>
                    <p className="py-2.5 text-sm text-foreground">{e.school}</p>
                    <input
                      type="hidden"
                      name={`education.${i}.school`}
                      value={e.school}
                    />
                  </div>
                ) : (
                  input(
                    `education.${i}.school`,
                    "School or programme",
                    e.school,
                  )
                )}
                {input(
                  `education.${i}.credential`,
                  "Degree or title",
                  e.credential,
                )}
              </div>
              <div className="grid gap-4 sm:grid-cols-[10rem_1fr]">
                {input(`education.${i}.period`, "When", e.period)}
                {input(`education.${i}.detail`, "Detail (optional)", e.detail)}
              </div>
            </li>
          ))}
        </ol>
      </section>

      {!textOnly && (
        <section className={`${cardClass} space-y-3`}>
          <label className="flex items-center gap-3 text-sm text-foreground">
            <input
              type="checkbox"
              name="showGallery"
              defaultChecked={about.showGallery}
              className="size-4 accent-current"
            />
            Show the photo wall (photos come from Highlights)
          </label>
        </section>
      )}

      <FormFooter state={state}>
        <SubmitButton pending={pending}>Save about page</SubmitButton>
      </FormFooter>
    </form>
  );
}
