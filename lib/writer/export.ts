import { Document, HeadingLevel, Packer, Paragraph, TextRun } from "docx";
import { File, Paths, EncodingType } from "expo-file-system";
import * as Sharing from "expo-sharing";
import JSZip from "jszip";

import { formatChapterAsTxt, formatStoryAsTxt } from "./format";
import type { Chapter, Story } from "./model";

function safeName(value: string): string {
  return value.replace(/[^a-zA-Z0-9çğıöşüÇĞİÖŞÜ _-]/gu, "").trim().replace(/\s+/gu, "-") || "tentiwriter";
}

async function shareLocalFile(filename: string, mimeType: string, content: string, encoding: EncodingType = EncodingType.UTF8): Promise<void> {
  const file = new File(Paths.cache, filename);
  file.create({ overwrite: true });
  await file.write(content, { encoding });
  if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(file.uri, { mimeType, dialogTitle: "TentiWriter dışa aktarımı" });
}

async function storyToDocxBase64(story: Story, chapters = story.chapters): Promise<string> {
  const children = chapters.slice().sort((a, b) => a.order - b.order).flatMap((chapter) => [
    new Paragraph({ text: story.title, heading: HeadingLevel.TITLE }),
    new Paragraph({ text: `${chapter.order}. Bölüm — ${chapter.title}`, heading: HeadingLevel.HEADING_1 }),
    new Paragraph({ children: [new TextRun({ text: `Etiketler: ${chapter.tags.join(" ") || "—"}`, italics: true })] }),
    new Paragraph({ children: [new TextRun({ text: `Karakterler: ${chapter.characterTags.join(" ") || "—"}`, italics: true })] }),
    ...chapter.content.split(/\n/gu).map((line) => new Paragraph(line)),
    new Paragraph({ text: "Kanca / Not", heading: HeadingLevel.HEADING_2 }),
    new Paragraph(chapter.hookNote || "—"),
  ]);
  return Packer.toBase64String(new Document({ sections: [{ children }] }));
}

export async function shareChapterTxt(story: Story, chapter: Chapter): Promise<void> {
  await shareLocalFile(`${safeName(story.title)}-${safeName(chapter.title)}.txt`, "text/plain", formatChapterAsTxt(story, chapter));
}

export async function shareStoryTxt(story: Story): Promise<void> {
  await shareLocalFile(`${safeName(story.title)}.txt`, "text/plain", formatStoryAsTxt(story));
}

export async function shareStoryDocx(story: Story): Promise<void> {
  await shareLocalFile(`${safeName(story.title)}.docx`, "application/vnd.openxmlformats-officedocument.wordprocessingml.document", await storyToDocxBase64(story), EncodingType.Base64);
}

export async function shareArchiveZip(stories: Story[]): Promise<void> {
  const zip = new JSZip();
  for (const story of stories) {
    const folder = safeName(story.title);
    zip.file(`${folder}/${folder}.txt`, formatStoryAsTxt(story));
    zip.file(`${folder}/${folder}.docx`, await storyToDocxBase64(story), { base64: true });
  }
  const base64 = await zip.generateAsync({ type: "base64", compression: "DEFLATE" });
  await shareLocalFile("tentiwriter-arşiv.zip", "application/zip", base64, EncodingType.Base64);
}
