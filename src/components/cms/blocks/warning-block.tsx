import { Section } from "@/components/layout/section";
import { EditorialParagraphs } from "@/components/shared/editorial-paragraphs";
import { Notice } from "@/components/ui/notice";
import type { BlockData } from "@/lib/cms/schemas";

/** Status or safety message (for example "Recovery 90 is under development"). */
export function WarningBlock({ data, id }: { data: BlockData<"warning">; id?: string }) {
  return <Section className="cms-warning" id={id}><Notice title={data.title} tone="warning"><EditorialParagraphs text={data.description} /></Notice></Section>;
}
