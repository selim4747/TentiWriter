import { MaterialIcons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { Card, Field, GhostButton, PrimaryButton, SectionLabel, TagPill } from "@/components/writer-ui";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { countWords, parseTags, storyWordCount, tagsToText } from "@/lib/writer/model";
import { useWriter } from "@/lib/writer/writer-context";
import { shareArchiveZip, shareStoryDocx, shareStoryTxt } from "@/lib/writer/export";

export default function StoryScreen() {
  const colors = useColors();
  const router = useRouter();
  const { storyId } = useLocalSearchParams<{ storyId: string }>();
  const { findStory, createChapter, updateStory, deleteStory } = useWriter();
  const story = findStory(storyId);
  const [chapterModal, setChapterModal] = useState(false);
  const [chapterTitle, setChapterTitle] = useState("");
  const [storyTags, setStoryTags] = useState(story ? tagsToText(story.tags) : "");
  const [exportModal, setExportModal] = useState(false);

  if (!story) return <ScreenContainer safeAreaClassName="px-5"><View style={styles.missing}><Text style={[styles.missingTitle, { color: colors.foreground }]}>Hikâye bulunamadı.</Text><GhostButton label="Kütüphaneye dön" onPress={() => router.replace("/")} icon="arrow-back" /></View></ScreenContainer>;

  const addChapter = () => {
    const id = createChapter(story.id, chapterTitle);
    if (id) { setChapterTitle(""); setChapterModal(false); router.push({ pathname: "/chapter/[chapterId]", params: { chapterId: id } }); }
  };
  const saveTags = () => updateStory(story.id, { tags: parseTags(storyTags) });
  const confirmDelete = () => Alert.alert("Hikâyeyi sil?", "Bu işlem hikâyenin tüm bölümlerini kaldırır.", [{ text: "Vazgeç", style: "cancel" }, { text: "Sil", style: "destructive", onPress: () => { deleteStory(story.id); router.replace("/"); } }]);

  return <ScreenContainer safeAreaClassName="px-5"><ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
    <Pressable onPress={() => router.back()} style={styles.back}><MaterialIcons name="arrow-back" size={21} color={colors.primary} /><Text style={[styles.backText, { color: colors.primary }]}>Kütüphane</Text></Pressable>
    <View style={styles.hero}><View style={[styles.heroMark, { backgroundColor: colors.primary }]}><Text style={styles.heroMarkText}>{story.title.slice(0, 1).toLocaleUpperCase("tr-TR")}</Text></View><Text style={[styles.title, { color: colors.foreground }]}>{story.title}</Text><Text style={[styles.description, { color: colors.muted }]}>{story.description || "Bu hikâyeye kısa bir tanım ekleyebilirsin."}</Text><View style={styles.tagRow}>{story.tags.map((tag) => <TagPill key={tag} label={tag} />)}</View></View>
    <Card style={styles.summary}><View style={styles.summaryStat}><Text style={[styles.summaryNumber, { color: colors.primary }]}>{story.chapters.length}</Text><Text style={[styles.summaryLabel, { color: colors.muted }]}>bölüm</Text></View><View style={styles.summaryLine} /><View style={styles.summaryStat}><Text style={[styles.summaryNumber, { color: colors.foreground }]}>{storyWordCount(story).toLocaleString("tr-TR")}</Text><Text style={[styles.summaryLabel, { color: colors.muted }]}>kelime</Text></View><View style={styles.summaryLine} /><View style={styles.summaryStat}><Text style={[styles.summaryNumber, { color: colors.foreground }]}>{story.chapters.filter((chapter) => chapter.hookNote.trim()).length}</Text><Text style={[styles.summaryLabel, { color: colors.muted }]}>kanca</Text></View></Card>
    <View style={styles.exportRow}><GhostButton label="Dışa aktar" icon="ios-share" onPress={() => setExportModal(true)} /><View style={{ flex: 1 }} /><PrimaryButton label="Bölüm ekle" icon="add" compact onPress={() => setChapterModal(true)} /></View>
    <View style={styles.sectionHeader}><SectionLabel>BÖLÜMLER</SectionLabel></View>
    {story.chapters.slice().sort((a, b) => a.order - b.order).map((chapter) => <Pressable key={chapter.id} onPress={() => router.push({ pathname: "/chapter/[chapterId]", params: { chapterId: chapter.id } })} style={({ pressed }) => [styles.chapter, { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.72 : 1 }]}><View style={[styles.chapterNumber, { backgroundColor: colors.primarySoft }]}><Text style={[styles.chapterNumberText, { color: colors.primary }]}>{String(chapter.order).padStart(2, "0")}</Text></View><View style={styles.chapterCopy}><Text style={[styles.chapterTitle, { color: colors.foreground }]} numberOfLines={1}>{chapter.title}</Text><Text style={[styles.chapterMeta, { color: colors.muted }]}>{countWords(chapter.content)} kelime {chapter.hookNote.trim() ? "· Kancalı" : "· Kanca boş"}</Text><View style={styles.tagRow}>{[...chapter.tags, ...chapter.characterTags].slice(0, 3).map((tag) => <TagPill key={tag} label={tag} muted />)}</View></View><MaterialIcons name="chevron-right" size={22} color={colors.muted} /></Pressable>)}
    {!story.chapters.length ? <Card><Text style={[styles.emptyTitle, { color: colors.foreground }]}>İlk sahneni aç.</Text><Text style={[styles.chapterMeta, { color: colors.muted }]}>Bölüm ekleyerek bu hikâyenin ritmini kur.</Text></Card> : null}
    <View style={styles.settings}><SectionLabel>HİKÂYE NOTU</SectionLabel><Field label="Hikâye etiketleri" value={storyTags} onChangeText={setStoryTags} onBlur={saveTags} placeholder="#UH #Evrengezer" /><GhostButton label="Hikâyeyi sil" onPress={confirmDelete} icon="delete-outline" /></View>
    <Text style={[styles.syncHint, { color: colors.muted }]}>Değişiklikler bu cihazda otomatik saklanır.</Text>
  </ScrollView>
  <Modal visible={chapterModal} animationType="slide" transparent onRequestClose={() => setChapterModal(false)}><View style={[styles.modalBackdrop, { backgroundColor: colors.overlay }]}><View style={[styles.modal, { backgroundColor: colors.surface }]}><View style={styles.modalHeader}><View><Text style={[styles.modalKicker, { color: colors.primary }]}>YENİ SAHNE</Text><Text style={[styles.modalTitle, { color: colors.foreground }]}>Bölümü adlandır</Text></View><Pressable onPress={() => setChapterModal(false)}><MaterialIcons name="close" size={24} color={colors.muted} /></Pressable></View><Field label="Bölüm başlığı" placeholder={`Bölüm ${story.chapters.length + 1}`} value={chapterTitle} onChangeText={setChapterTitle} autoFocus /><PrimaryButton label="Bölümü aç" onPress={addChapter} /></View></View></Modal>
  <Modal visible={exportModal} animationType="slide" transparent onRequestClose={() => setExportModal(false)}><View style={[styles.modalBackdrop, { backgroundColor: colors.overlay }]}><View style={[styles.modal, { backgroundColor: colors.surface }]}><View style={styles.modalHeader}><View><Text style={[styles.modalKicker, { color: colors.primary }]}>TEMİZ ÇIKTI</Text><Text style={[styles.modalTitle, { color: colors.foreground }]}>Nereye göndermek istersin?</Text></View><Pressable onPress={() => setExportModal(false)}><MaterialIcons name="close" size={24} color={colors.muted} /></Pressable></View><Text style={[styles.description, { color: colors.muted, marginBottom: 16 }]}>Başlık, etiket, bölüm metni ve kanca/not alanları korunur. JSON dışa aktarımı yoktur.</Text><View style={styles.exportOptions}><GhostButton label="Hikâyeyi TXT paylaş" icon="description" onPress={() => { void shareStoryTxt(story); setExportModal(false); }} /><GhostButton label="Hikâyeyi DOCX paylaş" icon="article" onPress={() => { void shareStoryDocx(story); setExportModal(false); }} /><GhostButton label="Tüm arşivi ZIP paylaş" icon="folder-zip" onPress={() => { void shareArchiveZip([story]); setExportModal(false); }} /></View></View></View></Modal>
  </ScreenContainer>;
}

const styles = StyleSheet.create({
  scroll: { paddingTop: 20, paddingBottom: 36 },
  back: { flexDirection: "row", alignItems: "center", gap: 7, marginBottom: 22 },
  backText: { fontSize: 14, fontWeight: "800" },
  hero: { marginBottom: 22 },
  heroMark: { width: 52, height: 52, borderRadius: 18, alignItems: "center", justifyContent: "center", marginBottom: 15 },
  heroMarkText: { color: "#fff", fontSize: 22, fontWeight: "900" },
  title: { fontSize: 32, fontWeight: "900", letterSpacing: -0.5 },
  description: { fontSize: 15, lineHeight: 22, marginTop: 7 },
  tagRow: { flexDirection: "row", flexWrap: "wrap", marginTop: 12 },
  summary: { flexDirection: "row", alignItems: "center", justifyContent: "space-around", paddingVertical: 15 },
  summaryStat: { alignItems: "center", flex: 1 },
  summaryNumber: { fontSize: 21, fontWeight: "900" },
  summaryLabel: { fontSize: 11, marginTop: 3 },
  summaryLine: { height: 32, width: 1, backgroundColor: "#ded8d0" },
  exportRow: { flexDirection: "row", alignItems: "center", marginTop: 5, marginBottom: 16 },
  sectionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 10, marginBottom: 12 },
  chapter: { flexDirection: "row", alignItems: "center", borderWidth: 1, borderRadius: 19, padding: 13, marginBottom: 10 },
  chapterNumber: { width: 46, height: 46, borderRadius: 15, alignItems: "center", justifyContent: "center", marginRight: 12 },
  chapterNumberText: { fontSize: 14, fontWeight: "900", letterSpacing: 0.5 },
  chapterCopy: { flex: 1 },
  chapterTitle: { fontSize: 16, fontWeight: "800" },
  chapterMeta: { fontSize: 12, marginTop: 4 },
  emptyTitle: { fontSize: 18, fontWeight: "800", marginBottom: 4 },
  settings: { marginTop: 22, paddingTop: 20, borderTopWidth: 1, borderTopColor: "#ded8d0" },
  syncHint: { textAlign: "center", fontSize: 12, marginTop: 20 },
  modalBackdrop: { flex: 1, justifyContent: "flex-end" },
  modal: { borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 22, paddingBottom: 28 },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 },
  modalKicker: { fontSize: 11, fontWeight: "800", letterSpacing: 1.3, marginBottom: 5 },
  modalTitle: { fontSize: 25, fontWeight: "800" },
  exportOptions: { gap: 9 },
  missing: { flex: 1, justifyContent: "center", alignItems: "center", gap: 16 },
  missingTitle: { fontSize: 22, fontWeight: "800" },
});
