import { MaterialIcons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { Card, Field, GhostButton, PrimaryButton, ScreenHeader, SectionLabel } from "@/components/writer-ui";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { countWords, parseTags, tagsToText } from "@/lib/writer/model";
import { getLocalHelperSuggestion, type HelperMode } from "@/lib/writer/local-helper";
import { useWriter } from "@/lib/writer/writer-context";
import { shareChapterTxt } from "@/lib/writer/export";

export default function ChapterEditorScreen() {
  const colors = useColors();
  const router = useRouter();
  const { chapterId } = useLocalSearchParams<{ chapterId: string }>();
  const { findChapter, updateChapter, deleteChapter } = useWriter();
  const found = findChapter(chapterId);
  const [title, setTitle] = useState(found?.chapter.title ?? "");
  const [content, setContent] = useState(found?.chapter.content ?? "");
  const [tags, setTags] = useState(found ? tagsToText(found.chapter.tags) : "");
  const [characters, setCharacters] = useState(found ? tagsToText(found.chapter.characterTags) : "");
  const [hookNote, setHookNote] = useState(found?.chapter.hookNote ?? "");
  const [helperOn, setHelperOn] = useState(true);
  const [helperMode, setHelperMode] = useState<HelperMode>("sahne");
  const [helperSeed, setHelperSeed] = useState(0);

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (!found) return;
    setTitle(found.chapter.title); setContent(found.chapter.content); setTags(tagsToText(found.chapter.tags)); setCharacters(tagsToText(found.chapter.characterTags)); setHookNote(found.chapter.hookNote);
  }, [found]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const words = useMemo(() => countWords(content), [content]);
  if (!found) return <ScreenContainer safeAreaClassName="px-5"><View style={styles.missing}><Text style={[styles.missingTitle, { color: colors.foreground }]}>Bölüm bulunamadı.</Text><GhostButton label="Geri dön" onPress={() => router.back()} icon="arrow-back" /></View></ScreenContainer>;

  const save = () => {
    updateChapter(found.chapter.id, { title: title.trim() || `Bölüm ${found.chapter.order}`, content, tags: parseTags(tags), characterTags: parseTags(characters), hookNote });
    router.back();
  };
  const saveInPlace = () => updateChapter(found.chapter.id, { title: title.trim() || `Bölüm ${found.chapter.order}`, content, tags: parseTags(tags), characterTags: parseTags(characters), hookNote });
  const confirmDelete = () => Alert.alert("Bölümü sil?", "Bu sahne hikâyeden kaldırılır.", [{ text: "Vazgeç", style: "cancel" }, { text: "Sil", style: "destructive", onPress: () => { deleteChapter(found.story.id, found.chapter.id); router.replace({ pathname: "/story/[storyId]", params: { storyId: found.story.id } }); } }]);

  return <ScreenContainer edges={["top", "left", "right"]}><KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}><ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
    <View style={styles.topbar}><Pressable onPress={() => router.back()} style={styles.back}><MaterialIcons name="arrow-back" size={21} color={colors.primary} /><Text style={[styles.backText, { color: colors.primary }]}>{found.story.title}</Text></Pressable><View style={styles.topActions}><Pressable onPress={() => { saveInPlace(); void shareChapterTxt(found.story, { ...found.chapter, title: title.trim() || found.chapter.title, content, tags: parseTags(tags), characterTags: parseTags(characters), hookNote }); }} style={[styles.savePill, { backgroundColor: colors.primarySoft }]}><MaterialIcons name="ios-share" size={17} color={colors.primary} /><Text style={[styles.saveText, { color: colors.primary }]}>TXT</Text></Pressable><Pressable onPress={saveInPlace} style={[styles.savePill, { backgroundColor: colors.primarySoft }]}><MaterialIcons name="cloud-done" size={17} color={colors.primary} /><Text style={[styles.saveText, { color: colors.primary }]}>Kaydet</Text></Pressable></View></View>
    <ScreenHeader eyebrow={`BÖLÜM ${String(found.chapter.order).padStart(2, "0")}`} title={title || `Bölüm ${found.chapter.order}`} subtitle={`${words.toLocaleString("tr-TR")} kelime · çevrimdışı taslak`} />
    <Field label="Bölüm başlığı" value={title} onChangeText={setTitle} placeholder="Bölüm başlığı" />
    <Field label="Metin" value={content} onChangeText={setContent} placeholder="Sahneyi burada kur…" multiline textAlignVertical="top" style={styles.editor} />
    <View style={styles.editorMeta}><Text style={[styles.metaText, { color: colors.muted }]}>Karakter ve satır etiketleri metin aramasında görünür.</Text><Text style={[styles.wordCount, { color: colors.primary }]}>{words} kelime</Text></View>
    <View style={styles.twoCol}><View style={{ flex: 1 }}><Field label="Bölüm etiketleri" value={tags} onChangeText={setTags} placeholder="#UH #Sır" /></View><View style={{ flex: 1 }}><Field label="Karakterler" value={characters} onChangeText={setCharacters} placeholder="#Tarı #Feil" /></View></View>
    <Card style={[styles.hookCard, { backgroundColor: colors.primarySoft, borderColor: colors.primary + "33" }]}><View style={styles.hookTitleRow}><MaterialIcons name="push-pin" size={19} color={colors.primary} /><Text style={[styles.hookTitle, { color: colors.foreground }]}>Kanca / Not</Text></View><Text style={[styles.hookHint, { color: colors.muted }]}>Bir sonraki bölümün kıvılcımını veya inceleme notunu burada bırak.</Text><Field value={hookNote} onChangeText={setHookNote} placeholder="Sonraki sahnede…" multiline style={styles.hookInput} /></Card>
    <View style={styles.helperHeader}><View><SectionLabel>HAFİF YEREL YARDIMCI</SectionLabel><Text style={[styles.helperSub, { color: colors.muted }]}>Dış API yok · kural tabanlı</Text></View><Pressable onPress={() => setHelperOn((value) => !value)} style={[styles.toggle, { backgroundColor: helperOn ? colors.primary : colors.border }]}><View style={[styles.toggleDot, { backgroundColor: colors.onPrimary, transform: [{ translateX: helperOn ? 18 : 0 }] }]} /></Pressable></View>
    {helperOn ? <Card style={styles.helperCard}><View style={styles.helperModes}>{(["sahne", "betimleme", "tempo", "tıkanıklık"] as HelperMode[]).map((mode) => <Pressable key={mode} onPress={() => setHelperMode(mode)} style={[styles.helperMode, { backgroundColor: helperMode === mode ? colors.primary : colors.background, borderColor: helperMode === mode ? colors.primary : colors.border }]}><Text style={{ color: helperMode === mode ? colors.onPrimary : colors.muted, fontSize: 11, fontWeight: "800" }}>{mode}</Text></Pressable>)}</View><Text style={[styles.suggestion, { color: colors.foreground }]}>{getLocalHelperSuggestion(helperMode, helperSeed)}</Text><Pressable onPress={() => setHelperSeed((value) => value + 1)}><Text style={[styles.nextSuggestion, { color: colors.primary }]}>Başka bir kıvılcım getir ↗</Text></Pressable></Card> : null}
    <PrimaryButton label="Bölümü kaydet ve dön" icon="check" onPress={save} /><View style={styles.deleteWrap}><GhostButton label="Bölümü sil" icon="delete-outline" onPress={confirmDelete} /></View>
  </ScrollView></KeyboardAvoidingView></ScreenContainer>;
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 44 },
  topbar: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 17 },
  topActions: { flexDirection: "row", alignItems: "center", gap: 7 },
  back: { flexDirection: "row", alignItems: "center", gap: 7, flex: 1 },
  backText: { fontSize: 14, fontWeight: "800" },
  savePill: { flexDirection: "row", alignItems: "center", gap: 5, borderRadius: 99, paddingHorizontal: 10, paddingVertical: 7 },
  saveText: { fontSize: 12, fontWeight: "800" },
  editor: { minHeight: 250, lineHeight: 23, paddingTop: 14 },
  editorMeta: { flexDirection: "row", justifyContent: "space-between", marginTop: -4, marginBottom: 12 },
  metaText: { flex: 1, fontSize: 11, lineHeight: 16, paddingRight: 8 },
  wordCount: { fontSize: 12, fontWeight: "800" },
  twoCol: { flexDirection: "row", gap: 10 },
  hookCard: { marginTop: 3 },
  hookTitleRow: { flexDirection: "row", alignItems: "center", gap: 7 },
  hookTitle: { fontSize: 16, fontWeight: "800" },
  hookHint: { fontSize: 12, lineHeight: 18, marginTop: 5, marginBottom: 12 },
  hookInput: { minHeight: 84, backgroundColor: "transparent", borderColor: "#d8c8c1" },
  helperHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 21, marginBottom: 10 },
  helperSub: { fontSize: 12, marginTop: -7 },
  toggle: { width: 40, height: 23, borderRadius: 99, justifyContent: "center", paddingHorizontal: 3 },
  toggleDot: { width: 17, height: 17, borderRadius: 99 },
  helperCard: { padding: 13 },
  helperModes: { flexDirection: "row", gap: 6, flexWrap: "wrap" },
  helperMode: { borderWidth: 1, borderRadius: 99, paddingHorizontal: 9, paddingVertical: 7 },
  suggestion: { fontFamily: "serif", fontSize: 16, lineHeight: 24, marginTop: 15 },
  nextSuggestion: { fontSize: 12, fontWeight: "800", marginTop: 12 },
  deleteWrap: { marginTop: 10 },
  missing: { flex: 1, justifyContent: "center", alignItems: "center", gap: 16 },
  missingTitle: { fontSize: 22, fontWeight: "800" },
});
