import researchLinks from "../content/murderkernel-articles.json";
import { getAllPosts, type Post } from "./posts";
import { courses } from "./courses";
import { getCourseNotes } from "./notes";

type ArticleLink = Pick<Post, "slug" | "title" | "date" | "description" | "tags">;
export type FeedEntry = Omit<ArticleLink, "slug"> & { href: string; type?: string; readingTime?: string };

export async function getWritingFeed(): Promise<FeedEntry[]> {
  const posts = await getAllPosts();
  const reports: ArticleLink[] = researchLinks;
  const entries: FeedEntry[] = [
    ...reports.map(({ slug, ...metadata }) => ({
      ...metadata,
      href: `https://murderkernel.com/research/${encodeURIComponent(slug)}/`,
      type: "MurderKernel Labs",
    })),
    ...posts.filter((post) => post.html.trim()).map((post) => ({ ...post, href: `/blog/${post.slug}` })),
    ...courses.flatMap((course) => getCourseNotes(course.slug).map((note) => ({
      ...note,
      href: `/notes/${course.slug}/${note.slug}`,
      type: `${course.title} · Lecture notes`,
    }))),
  ];
  return entries.sort((a, b) => Date.parse(b.date) - Date.parse(a.date) || a.href.localeCompare(b.href));
}
