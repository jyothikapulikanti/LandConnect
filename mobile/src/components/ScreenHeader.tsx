import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { theme } from "../theme";
export default function ScreenHeader({ title, subtitle, action, onAction }: { title: string; subtitle?: string; action?: string; onAction?: () => void }) {
  return <View style={s.wrap}><View style={{ flex: 1 }}><Text style={s.title}>{title}</Text>{!!subtitle && <Text style={s.sub}>{subtitle}</Text>}</View>{!!action && <Pressable onPress={onAction}><Text style={s.action}>{action}</Text></Pressable>}</View>;
}
const s = StyleSheet.create({ wrap: { backgroundColor: theme.colors.green, paddingHorizontal: 18, paddingTop: 12, paddingBottom: 16, flexDirection: "row", alignItems: "center" }, title: { color: "#fff", fontSize: 23, fontWeight: "700" }, sub: { color: "#D6E8E5", marginTop: 3, fontSize: 12 }, action: { color: "#fff", fontWeight: "700", padding: 8 } });
