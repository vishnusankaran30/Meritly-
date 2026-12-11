"use client";

import { useActionState, useState } from "react";
import { EXAMS, MEDIUMS, type Exam } from "@/lib/constants";
import type { Profile } from "@/types/database";
import { saveProfile } from "./actions";

const chip =
  "flex min-h-11 cursor-pointer items-center justify-center rounded-control border border-border px-3 text-sm has-checked:border-primary has-checked:bg-tint has-checked:font-semibold has-focus-visible:outline-2 has-focus-visible:outline-secondary";

export function OnboardingForm({ profile }: { profile: Profile }) {
  const [state, action, pending] = useActionState(saveProfile, { error: null });
  // Controlled so values survive the form reset that follows a server action.
  const [name, setName] = useState(profile.name ?? "");
  const [exams, setExams] = useState<string[]>(profile.exams ?? ([] as Exam[]));
  const [medium, setMedium] = useState<string>(profile.medium ?? "");

  const toggleExam = (value: string) =>
    setExams((current) =>
      current.includes(value) ? current.filter((item) => item !== value) : [...current, value],
    );

  const group = (
    legend: string,
    field: string,
    options: readonly { value: string; label: string }[],
    selected: string[],
    select: (value: string) => void,
    multiple = false,
  ) => (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">{legend}</legend>
      <div className="grid grid-cols-2 gap-2">
        {options.map((option) => (
          <label key={option.value} className={chip}>
            <input
              type={multiple ? "checkbox" : "radio"}
              name={field}
              value={option.value}
              checked={selected.includes(option.value)}
              onChange={() => select(option.value)}
              className="sr-only"
              // "required" on a checkbox would force ticking every one of them.
              required={!multiple}
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );

  return (
    <form action={action} className="flex flex-col gap-5">
      <label className="flex flex-col gap-2 text-sm font-medium">
        Name
        <input
          name="name"
          className="input font-normal"
          autoComplete="name"
          maxLength={80}
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
        />
      </label>

      {group("Target exams (choose one or more)", "exams", EXAMS, exams, toggleExam, true)}
      {group("Medium", "medium", MEDIUMS, [medium], setMedium)}

      {state.error && (
        <p role="alert" className="rounded-control bg-error-bg p-3 text-sm text-error">
          {state.error}
        </p>
      )}

      <button type="submit" className="btn-primary" disabled={pending}>
        {pending ? "Saving…" : "Start studying"}
      </button>
    </form>
  );
}
