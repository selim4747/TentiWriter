import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { Card, Field, ScreenHeader, SectionLabel, TagPill } from "@/components/writer-ui";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { searchStories } from "@/lib/writer/search";
import { useWriter } from "@/lib/writer/writer-context";

export default function SearchScreen() {
  const colors = useColors();
  const router = useRouter();
  const { state } = useWriter();
  const [query, setQuery] = useState("");
  const results = useMemo(() => searchStories(state.stories, query), [query, state.stories]);

  return <ScreenContainer safeAreaClassName="px-5"><ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
    <ScreenHeader eyebrow="ARŞİV TARAMASI" title="Bul" subtitle="Metin, etiket, karakter ve kancalarda ara." />
    <Field placeholder="Örn. #Tarı veya istasyon" value={query} onChangeText={setQuery} autoFocus />
    {!query.trim() ? <Card style={{ backgroundColor: colors.primarySoft, borderColor: colors.primary + "22" }}><MaterialIcons name="travel-explore" size={28} color={colors.primary} /><Text style={[styles.tipTitle, { color: colors.foreground }]}>Hikâyenin izini sür.</Text><Text style={[styles.tipText, { color: colors.muted }]}>Karakter etiketlerini aradığında, geçtiği bölümü ve ilgili sahne bağlamını burada göreceksin.</Text></Card> : null}
    {query.trim() ? <View style={styles.resultHeader}><SectionLabel>{results.length} EŞLEŞME</SectionLabel><Pressable onPress={() => setQuery("")}><Text style={[styles.clear, { color: colors.primary }]}>Temizle</Text></Pressable></View> : null}
    {results.map((result, index) => <Pressable key={`${result.storyId}-${result.chapterId ?? "story"}-${result.kind}-${index}`} onPress={() => result.chapterId ? router.push({ pathname: "/chapter/[chapterId]", params: { chapterId: result.chapterId } }) : router.push({ pathname: "/story/[storyId]", params: { storyId: result.storyId } })} style={({ pressed }) => [styles.result, { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.72 : 1 }]}><View style={[styles.resultIcon, { backgroundColor: colors.primarySoft }]}><MaterialIcons name={result.kind === "karakter" ? "person" : result.kind === "kanca" ? "push-pin" : result.kind === "metin" ? "notes" : "auto-stories"} size={20} color={colors.primary} /></View><View style={styles.resultCopy}><View style={styles.resultTitleRow}><Text style={[styles.resultTitle, { color: colors.foreground }]} numberOfLines={1}>{result.chapterTitle ?? result.storyTitle}</Text><Text style={[styles.kind, { color: colors.primary }]}>{result.kind}</Text></View><Text style={[styles.storyName, { color: colors.muted }]} numberOfLines={1}>{result.chapterId ? result.storyTitle : "Hikâye"}</Text><Text style={[styles.excerpt, { color: colors.foreground }]} numberOfLines={2}>{result.excerpt}</Text><View style={styles.tagRow}>{result.matchedTags.slice(0, 4).map((tag) => <TagPill key={tag} label={tag} muted />)}</View></View><MaterialIcons name="chevron-right" size={21} color={colors.muted} /></Pressable>)}
    {query.trim() && !results.length ? <Card><Text style={[styles.tipTitle, { color: colors.foreground }]}>Bu iz bulunamadı.</Text><Text style={[styles.tipText, { color: colors.muted }]}>Etiketin # işaretini deneyebilir veya daha kısa bir kelime yazabilirsin.</Text></Card> : null}
  </ScrollView></ScreenContainer>;
}

const styles = StyleSheet.create({
  scroll: { paddingTop: 22, paddingBottom: 28 },
  tipTitle: { fontSize: 18, fontWeight: "800", marginTop: 11, marginBottom: 4 },
  tipText: { fontSize: 14, lineHeight: 21 },
  resultHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 11 },
  clear: { fontSize: 13, fontWeight: "800" },
  result: { flexDirection: "row", alignItems: "flex-start", borderWidth: 1, borderRadius: 18, padding: 13, marginBottom: 10 },
  resultIcon: { width: 38, height: 38, borderRadius: 13, alignItems: "center", justifyContent: "center", marginRight: 11 },
  resultCopy: { flex: 1 },
  resultTitleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  resultTitle: { flex: 1, fontSize: 16, fontWeight: "800" },
  kind: { fontSize: 10, fontWeight: "800", textTransform: "uppercase" },
  storyName: { fontSize: 12, marginTop: 3 },
  excerpt: { fontSize: 14, lineHeight: 20, marginTop: 7 },
  tagRow: { flexDirection: "row", flexWrap: "wrap", marginTop: 8 },
});
