import summary from "../../../docs/src/SUMMARY.md?raw";
import {
  baseHref,
  chapterHref,
  introductionChapter,
  parseSummary,
} from "./gpui-docs.mjs";

export const introductionHref = chapterHref(introductionChapter.id);

const sourceGroups = parseSummary(summary);
const gettingStartedChapterIds = new Set([
  "examples",
  "reference/versioning",
  "contributing",
]);
const gettingStartedAdditions = sourceGroups
  .flatMap(({ chapters }) => chapters)
  .filter(({ id }) => gettingStartedChapterIds.has(id))
  .map((chapter) =>
    chapter.id === "examples" ? { ...chapter, title: "示例" } : chapter,
  );

export const chapterGroups = sourceGroups
  .map(({ title, chapters }) => ({
    title,
    chapters: [
      ...chapters
        .filter(
          ({ id }) =>
            id !== "introduction" && !gettingStartedChapterIds.has(id),
        )
        .map((chapter) =>
          chapter.id === introductionChapter.id ? introductionChapter : chapter,
        ),
      ...(chapters.some(({ id }) => id === introductionChapter.id)
        ? gettingStartedAdditions
        : []),
    ],
  }))
  .filter(({ chapters }) => chapters.length > 0);

export const docsGuides = {
  examples: { href: chapterHref("examples"), label: "示例" },
  community: { href: baseHref("/community/"), label: "社区" },
  apiDocs: { href: "https://docs.rs/gpui", label: "API 文档", external: true },
};

export const docsNavigationGroups = chapterGroups.map(
  ({ title, chapters }) => ({
    title,
    links: [
      ...chapters.map(({ id, title }) => ({
        href: chapterHref(id),
        label: title,
      })),
      ...(chapters.some(({ id }) => id === introductionChapter.id)
        ? [docsGuides.community, docsGuides.apiDocs]
        : []),
    ],
  }),
);
