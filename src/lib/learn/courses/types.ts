export type Chapter = [
  title: string,
  concept: string,
  example: string,
  walkthrough: string,
  question: string,
  answer: string,
  visual?: string,
];
export type Course = {
  slug: string;
  title: string;
  group: string;
  summary: string;
  project: string;
  brief: string;
  rubric: string;
  lab?: string;
  lessons: Chapter[];
};
