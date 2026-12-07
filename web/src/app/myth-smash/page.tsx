import type { Metadata } from "next";
import { MythSmash } from "@/components/myth/MythSmash";
import { MYTH_SMASH_TITLE } from "@/lib/brand";

export const metadata: Metadata = { title: MYTH_SMASH_TITLE };

export default function MythSmashPage() {
  return <MythSmash />;
}
