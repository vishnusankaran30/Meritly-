export const EXAMS = [
  { value: "group1", label: "Group 1" },
  { value: "group2", label: "Group 2/2A" },
  { value: "group4", label: "Group 4" },
  { value: "vao", label: "VAO" },
  { value: "other", label: "Other" },
] as const;

export const MEDIUMS = [
  { value: "tamil", label: "தமிழ் (Tamil)" },
  { value: "english", label: "English" },
] as const;

export type Exam = (typeof EXAMS)[number]["value"];
export type Medium = (typeof MEDIUMS)[number]["value"];

export const isExam = (value: unknown): value is Exam =>
  EXAMS.some((exam) => exam.value === value);
export const isMedium = (value: unknown): value is Medium =>
  MEDIUMS.some((medium) => medium.value === value);

/** Labels of the chosen exams, in the order they are listed above. */
export const examsLabel = (values: readonly Exam[]) =>
  EXAMS.filter((exam) => values.includes(exam.value))
    .map((exam) => exam.label)
    .join(", ") || "Not set";
