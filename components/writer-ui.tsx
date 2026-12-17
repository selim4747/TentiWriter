import { MaterialIcons } from "@expo/vector-icons";
import { PropsWithChildren, ReactNode } from "react";
import { Pressable, StyleSheet, Text, TextInput, TextInputProps, View } from "react-native";

import { useColors } from "@/hooks/use-colors";

export function ScreenHeader({ eyebrow, title, subtitle, action }: { eyebrow?: string; title: string; subtitle?: string; action?: ReactNode }) {
  const colors = useColors();
  return (
    <View style={styles.header}>
      <View style={styles.headerCopy}>
        {eyebrow ? <Text style={[styles.eyebrow, { color: colors.primary }]}>{eyebrow}</Text> : null}
        <Text style={[styles.title, { color: colors.foreground }]}>{title}</Text>
        {subtitle ? <Text style={[styles.subtitle, { color: colors.muted }]}>{subtitle}</Text> : null}
      </View>
      {action}
    </View>
  );
}

export function Card({ children, style }: PropsWithChildren<{ style?: object }>) {
  const colors = useColors();
  return <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }, style]}>{children}</View>;
}

export function TagPill({ label, muted = false }: { label: string; muted?: boolean }) {
  const colors = useColors();
  return <View style={[styles.tag, { backgroundColor: muted ? colors.background : colors.primarySoft, borderColor: muted ? colors.border : colors.primary + "44" }]}><Text style={[styles.tagText, { color: muted ? colors.muted : colors.primary }]}>{label}</Text></View>;
}

export function PrimaryButton({ label, onPress, icon = "add", compact = false }: { label: string; onPress: () => void; icon?: keyof typeof MaterialIcons.glyphMap; compact?: boolean }) {
  const colors = useColors();
  return <Pressable onPress={onPress} style={({ pressed }) => [styles.primaryButton, compact && styles.compactButton, { backgroundColor: colors.primary, opacity: pressed ? 0.78 : 1 }]}><MaterialIcons name={icon} size={compact ? 18 : 20} color={colors.onPrimary} /><Text style={[styles.primaryButtonText, { color: colors.onPrimary }]}>{label}</Text></Pressable>;
}

export function GhostButton({ label, onPress, icon }: { label: string; onPress: () => void; icon?: keyof typeof MaterialIcons.glyphMap }) {
  const colors = useColors();
  return <Pressable onPress={onPress} style={({ pressed }) => [styles.ghostButton, { borderColor: colors.border, opacity: pressed ? 0.65 : 1 }]}>{icon ? <MaterialIcons name={icon} size={18} color={colors.primary} /> : null}<Text style={[styles.ghostButtonText, { color: colors.primary }]}>{label}</Text></Pressable>;
}

export function Field({ label, ...props }: TextInputProps & { label?: string }) {
  const colors = useColors();
  return <View style={styles.fieldWrap}>{label ? <Text style={[styles.fieldLabel, { color: colors.muted }]}>{label}</Text> : null}<TextInput {...props} placeholderTextColor={colors.muted} style={[styles.field, { color: colors.foreground, backgroundColor: colors.background, borderColor: colors.border }, props.style]} /></View>;
}

export function SectionLabel({ children }: PropsWithChildren) {
  const colors = useColors();
  return <Text style={[styles.sectionLabel, { color: colors.muted }]}>{children}</Text>;
}

export function WordStat({ value, label, accent = false }: { value: string | number; label: string; accent?: boolean }) {
  const colors = useColors();
  return <View style={styles.wordStat}><Text style={[styles.wordValue, { color: accent ? colors.primary : colors.foreground }]}>{value}</Text><Text style={[styles.wordLabel, { color: colors.muted }]}>{label}</Text></View>;
}

export const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 22 },
  headerCopy: { flex: 1, paddingRight: 12 },
  eyebrow: { fontSize: 12, fontWeight: "800", letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 6 },
  title: { fontSize: 32, lineHeight: 37, fontWeight: "800", letterSpacing: -0.5 },
  subtitle: { fontSize: 15, lineHeight: 22, marginTop: 7 },
  card: { borderWidth: 1, borderRadius: 22, padding: 17, marginBottom: 14 },
  tag: { borderWidth: 1, borderRadius: 99, paddingHorizontal: 10, paddingVertical: 6, marginRight: 6, marginBottom: 6 },
  tagText: { fontSize: 11, fontWeight: "700", letterSpacing: 0.3 },
  primaryButton: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, borderRadius: 15, paddingHorizontal: 16, paddingVertical: 13 },
  compactButton: { paddingVertical: 10, paddingHorizontal: 13 },
  primaryButtonText: { fontWeight: "800", fontSize: 14 },
  ghostButton: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 7, borderWidth: 1, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 11 },
  ghostButtonText: { fontWeight: "700", fontSize: 13 },
  fieldWrap: { marginBottom: 15 },
  fieldLabel: { fontSize: 12, fontWeight: "800", letterSpacing: 0.5, marginBottom: 7, textTransform: "uppercase" },
  field: { borderWidth: 1, borderRadius: 14, paddingHorizontal: 13, paddingVertical: 12, minHeight: 48, fontSize: 15 },
  sectionLabel: { fontSize: 12, fontWeight: "800", letterSpacing: 1.1, textTransform: "uppercase", marginBottom: 10 },
  wordStat: { flex: 1 },
  wordValue: { fontSize: 21, fontWeight: "800", marginBottom: 3 },
  wordLabel: { fontSize: 12 },
});
