import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { Card, Field, GhostButton, PrimaryButton, ScreenHeader, SectionLabel, TagPill, WordStat } from "@/components/writer-ui";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useWriter } from "@/lib/writer/writer-context";
import { parseTags, storyWordCount } from "@/lib/writer/model";
import { scheduleDailyWritingReminder } from "@/lib/writer/notifications";

export default function LibraryScreen() {
  const colors = useColors();
  const router = useRouter();
  const { state, loaded, todayWords, streak, createStory, setDailyGoal } = useWriter();
  const [modalVisible, setModalVisible] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState("");
  const [goalModal, setGoalModal] = useState(false);
  const [goalText, setGoalText] = useState(String(state.dailyGoal));
  const totalWords = useMemo(() => state.stories.reduce((sum, story) => sum + storyWordCount(story), 0), [state.stories]);
  const progress = state.dailyGoal ? Math.min(todayWords / state.dailyGoal, 1) : 0;

  const submitStory = () => {
    if (!title.trim()) return;
    createStory({ title: title.trim(), description: description.trim(), tags: parseTags(tags) });
    setTitle(""); setDescription(""); setTags(""); setModalVisible(false);
  };
  const saveGoal = () => {
    const goal = Number.parseInt(goalText, 10);
    if (Number.isFinite(goal) && goal >= 0) setDailyGoal(goal);
    setGoalModal(false);
  };

  return (
    <ScreenContainer safeAreaClassName="px-5">
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <ScreenHeader eyebrow="YAZI MASASI" title="TentiWriter" subtitle="Sahneyi kaldığın yerden aç." action={<Pressable onPress={() => router.push("/search")} style={[styles.searchIcon, { backgroundColor: colors.surface }]}><MaterialIcons name="search" size={24} color={colors.primary} /></Pressable>} />

        <Card style={[styles.goalCard, { backgroundColor: colors.ink }]}>
          <View style={styles.goalTop}><View><Text style={[styles.cardKicker, { color: colors.inkMuted }]}>BUGÜNÜN RİTMİ</Text><Text style={[styles.goalTitle, { color: colors.inkText }]}>{todayWords.toLocaleString("tr-TR")} <Text style={{ color: colors.inkMuted, fontSize: 16 }}>/ {state.dailyGoal.toLocaleString("tr-TR")} kelime</Text></Text></View><View style={[styles.streakBadge, { backgroundColor: colors.primary + "28" }]}><MaterialIcons name="local-fire-department" size={18} color={colors.primary} /><Text style={{ color: colors.primary, fontWeight: "800" }}>{streak} gün</Text></View></View>
          <View style={[styles.progressTrack, { backgroundColor: colors.inkMuted + "55" }]}><View style={[styles.progressFill, { backgroundColor: colors.primary, width: `${progress * 100}%` }]} /></View>
          <View style={styles.goalFoot}><Pressable onPress={() => setGoalModal(true)}><Text style={[styles.goalFootText, { color: colors.primary }]}>Hedefi düzenle</Text></Pressable><Text style={[styles.goalFootText, { color: colors.inkMuted }]}>{Math.round(progress * 100)}% tamamlandı</Text><Text style={[styles.goalFootText, { color: colors.inkMuted }]}>{totalWords.toLocaleString("tr-TR")} toplam kelime</Text></View>
        </Card>

        <View style={styles.statsRow}><WordStat value={state.stories.length} label="hikâye" accent /><WordStat value={state.stories.reduce((sum, story) => sum + story.chapters.length, 0)} label="bölüm" /><WordStat value={streak} label="streak" /></View>

        <View style={styles.sectionHeader}><SectionLabel>HİKÂYELERİN</SectionLabel><Pressable onPress={() => setModalVisible(true)}><Text style={[styles.link, { color: colors.primary }]}>+ Yeni hikâye</Text></Pressable></View>
        {!loaded ? <Text style={[styles.loading, { color: colors.muted }]}>Yazı rafın hazırlanıyor…</Text> : null}
        {state.stories.map((story) => {
          const words = storyWordCount(story);
          return <Pressable key={story.id} onPress={() => router.push({ pathname: "/story/[storyId]", params: { storyId: story.id } })} style={({ pressed }) => [styles.storyRow, { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.74 : 1 }]}><View style={[styles.storyMark, { backgroundColor: colors.primary }]}><Text style={styles.storyMarkText}>{story.title.slice(0, 1).toLocaleUpperCase("tr-TR")}</Text></View><View style={styles.storyCopy}><Text style={[styles.storyTitle, { color: colors.foreground }]} numberOfLines={1}>{story.title}</Text><Text style={[styles.storyMeta, { color: colors.muted }]}>{story.chapters.length} bölüm · {words.toLocaleString("tr-TR")} kelime</Text><View style={styles.tagRow}>{story.tags.slice(0, 3).map((tag) => <TagPill key={tag} label={tag} />)}</View></View><MaterialIcons name="chevron-right" size={22} color={colors.muted} /></Pressable>;
        })}
        {!state.stories.length ? <Card><Text style={[styles.emptyTitle, { color: colors.foreground }]}>Rafın hazır.</Text><Text style={[styles.storyMeta, { color: colors.muted }]}>İlk hikâyeni oluşturarak sahneyi kur.</Text><View style={{ marginTop: 14 }}><PrimaryButton label="Hikâye oluştur" onPress={() => setModalVisible(true)} /></View></Card> : null}
      </ScrollView>

      <Modal visible={modalVisible} animationType="slide" transparent onRequestClose={() => setModalVisible(false)}><View style={[styles.modalBackdrop, { backgroundColor: colors.overlay }]}><View style={[styles.modal, { backgroundColor: colors.surface }]}><View style={styles.modalHeader}><View><Text style={[styles.modalKicker, { color: colors.primary }]}>YENİ RAF</Text><Text style={[styles.modalTitle, { color: colors.foreground }]}>Hikâyeni başlat</Text></View><Pressable onPress={() => setModalVisible(false)}><MaterialIcons name="close" size={24} color={colors.muted} /></Pressable></View><Field label="Hikâye adı" placeholder="Örn. Küller Atlası" value={title} onChangeText={setTitle} autoFocus /><Field label="Kısa tanım" placeholder="Bu hikâyenin kalbinde ne var?" value={description} onChangeText={setDescription} multiline /><Field label="Etiketler" placeholder="#UH #GTBT" value={tags} onChangeText={setTags} /><PrimaryButton label="Rafa ekle" onPress={submitStory} /></View></View></Modal>
      <Modal visible={goalModal} animationType="slide" transparent onRequestClose={() => setGoalModal(false)}><View style={[styles.modalBackdrop, { backgroundColor: colors.overlay }]}><View style={[styles.modal, { backgroundColor: colors.surface }]}><View style={styles.modalHeader}><View><Text style={[styles.modalKicker, { color: colors.primary }]}>YAZMA RİTMİ</Text><Text style={[styles.modalTitle, { color: colors.foreground }]}>Bugünün hedefi</Text></View><Pressable onPress={() => setGoalModal(false)}><MaterialIcons name="close" size={24} color={colors.muted} /></Pressable></View><Field label="Günlük kelime hedefi" value={goalText} onChangeText={setGoalText} keyboardType="number-pad" /><PrimaryButton label="Hedefi kaydet" onPress={saveGoal} /><View style={{ height: 10 }} /><GhostButton label="20:00 yerel hatırlatıcıyı aç" icon="notifications-none" onPress={() => { void scheduleDailyWritingReminder(20, 0); setGoalModal(false); }} /></View></View></Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingTop: 22, paddingBottom: 28 },
  searchIcon: { width: 46, height: 46, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  goalCard: { padding: 19, borderWidth: 0 },
  goalTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  cardKicker: { fontSize: 11, fontWeight: "800", letterSpacing: 1.2, marginBottom: 7 },
  goalTitle: { fontSize: 26, fontWeight: "800" },
  streakBadge: { flexDirection: "row", alignItems: "center", gap: 4, borderRadius: 99, paddingHorizontal: 9, paddingVertical: 7 },
  progressTrack: { height: 8, borderRadius: 8, overflow: "hidden", marginTop: 18 },
  progressFill: { height: "100%", borderRadius: 8 },
  goalFoot: { flexDirection: "row", justifyContent: "space-between", marginTop: 9 },
  goalFootText: { fontSize: 12 },
  statsRow: { flexDirection: "row", gap: 14, paddingVertical: 22 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  link: { fontSize: 13, fontWeight: "800" },
  loading: { paddingVertical: 20 },
  storyRow: { flexDirection: "row", alignItems: "center", borderWidth: 1, borderRadius: 20, padding: 14, marginBottom: 11 },
  storyMark: { width: 48, height: 48, borderRadius: 16, alignItems: "center", justifyContent: "center", marginRight: 12 },
  storyMarkText: { color: "#fff", fontSize: 20, fontWeight: "900" },
  storyCopy: { flex: 1 },
  storyTitle: { fontSize: 17, fontWeight: "800", marginBottom: 4 },
  storyMeta: { fontSize: 13, lineHeight: 19 },
  tagRow: { flexDirection: "row", flexWrap: "wrap", marginTop: 8 },
  emptyTitle: { fontSize: 18, fontWeight: "800", marginBottom: 5 },
  modalBackdrop: { flex: 1, justifyContent: "flex-end" },
  modal: { borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 22, paddingBottom: 28 },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 },
  modalKicker: { fontSize: 11, fontWeight: "800", letterSpacing: 1.3, marginBottom: 5 },
  modalTitle: { fontSize: 25, fontWeight: "800" },
});
