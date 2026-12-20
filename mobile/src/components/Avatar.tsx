import React from "react";
import { Image, Text, View, StyleSheet } from "react-native";
import { theme } from "../theme";
export default function Avatar({ name, uri, size = 52 }: { name: string; uri?: string; size?: number }) {
  return <View style={[styles.wrap, { width: size, height: size, borderRadius: size / 2 }]}>
    {uri ? <Image source={{ uri }} style={{ width: size, height: size, borderRadius: size / 2 }} /> :
      <Text style={{ color: theme.colors.green, fontWeight: "700", fontSize: size * .38 }}>{name?.trim()?.[0]?.toUpperCase() || "L"}</Text>}
  </View>;
}
const styles = StyleSheet.create({ wrap: { backgroundColor: theme.colors.mint, alignItems: "center", justifyContent: "center", overflow: "hidden" } });
