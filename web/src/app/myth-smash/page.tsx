import type { Metadata } from "next";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { MythSmash } from "@/components/myth/MythSmash";
import { MYTH_SMASH_TITLE } from "@/lib/brand";
import { parseSmashStoryboards } from "@/lib/myth-smash-scenes";

export const metadata: Metadata = { title: MYTH_SMASH_TITLE };

export default async function MythSmashPage() {
  const markdown = await readFile(join(process.cwd(), "public", "myth-smash-storyboards.md"), "utf8");
  return <MythSmash storyboards={parseSmashStoryboards(markdown)} />;
}
