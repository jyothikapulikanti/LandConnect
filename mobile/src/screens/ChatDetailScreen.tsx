import React, { useEffect, useState } from "react";
import { ActivityIndicator, Alert, FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { api } from "../api";
import { connectSocket, getSocket } from "../services/socket";
import { getToken } from "../services/session";
import Avatar from "../components/Avatar";
import { theme } from "../theme";
import type { Message, User } from "../types";

export default function ChatDetailScreen({ route, navigation, user }: { route: any; navigation: any; user: User }) {
  const { conversation, other } = route.params;
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [socketReady, setSocketReady] = useState(false);

  useEffect(() => {
    let active = true;
    let socket: any;
    const onMessage = (message: Message) => {
      if (message.conversation === conversation._id) {
        setMessages(previous => previous.some(item => item._id === message._id) ? previous : [...previous, message]);
      }
    };
    const setup = async () => {
      try {
        const { data } = await api.get(`/conversations/${conversation._id}/messages`);
        if (active) setMessages(data.messages || []);
      } catch (error) {
        console.warn("Unable to load messages", error);
      } finally {
        if (active) setLoading(false);
      }
      const token = await getToken();
      if (!token || !active) return;
      socket = connectSocket(token);
      socket.on("message:new", onMessage);
      socket.emit("conversation:join", { conversationId: conversation._id }, (result: any) => {
        if (active) setSocketReady(!!result?.ok);
      });
    };
    setup();
    navigation.setOptions({ title: other?.name || "Chat" });
    return () => {
      active = false;
      socket?.off("message:new", onMessage);
    };
  }, [conversation._id, navigation, other?.name]);

  const send = async () => {
    const value = text.trim();
    if (!value) return;
    setText("");
    const socket = getSocket();
    if (socket?.connected && socketReady) {
      socket.emit("message:send", { conversationId: conversation._id, text: value }, (result: any) => {
        if (!result?.ok) {
          setText(value);
          Alert.alert("Message not sent", result?.message || "Please try again.");
        }
      });
      return;
    }
    try {
      const { data } = await api.post(`/conversations/${conversation._id}/messages`, { text: value });
      setMessages(previous => previous.some(item => item._id === data.message._id) ? previous : [...previous, data.message]);
    } catch (error: any) {
      setText(value);
      Alert.alert("Message not sent", error?.response?.data?.message || "Check your connection and try again.");
    }
  };

  const createMeeting = async () => {
    try {
      const { data } = await api.post("/meetings", { conversationId: conversation._id, title: "LandConnect property discussion" });
      Alert.alert("Meeting room created", `Share this room code with the participant: ${data.room.roomCode}`);
    } catch (error: any) {
      Alert.alert("Unable to create meeting", error?.response?.data?.message || "Try again.");
    }
  };

  const bubble = ({ item }: { item: Message }) => {
    const mine = item.sender?._id === user._id;
    return <View style={[styles.bubble, mine ? styles.mine : styles.theirs]}>
      <Text style={styles.message}>{item.text}</Text>
      <Text style={styles.time}>{new Date(item.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}{mine ? "  ✓" : ""}</Text>
    </View>;
  };

  return <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={90}>
    <View style={styles.chatHeader}>
      <Avatar name={other?.name || "Member"} size={38} />
      <View><Text style={styles.name}>{other?.name || "Member"}</Text><Text style={styles.online}>{socketReady ? "Connected securely" : "Private conversation"}</Text></View>
      <View style={{ flex: 1 }} />
      <Pressable onPress={() => navigation.navigate("Call", { conversation, other, mode: "AUDIO" })}><Text style={styles.call}>☎</Text></Pressable>
      <Pressable onPress={() => navigation.navigate("Call", { conversation, other, mode: "VIDEO" })}><Text style={styles.call}>▣</Text></Pressable>
      <Pressable onPress={createMeeting}><Text style={styles.call}>▦</Text></Pressable>
    </View>
    {loading ? <ActivityIndicator style={{ flex: 1 }} color={theme.colors.green} /> :
      <FlatList style={{ flex: 1 }} contentContainerStyle={{ padding: 14 }} data={messages} keyExtractor={item => item._id} renderItem={bubble} />}
    <View style={styles.composer}><TextInput style={styles.input} placeholder="Message" multiline value={text} onChangeText={setText} /><Pressable onPress={send} style={styles.send}><Text style={{ color: "#fff", fontWeight: "800" }}>➤</Text></Pressable></View>
  </KeyboardAvoidingView>;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#EAF0F2" },
  chatHeader: { height: 62, backgroundColor: "#F7F9FA", flexDirection: "row", alignItems: "center", paddingHorizontal: 12, gap: 8, borderBottomWidth: 1, borderColor: theme.colors.border },
  name: { fontWeight: "700", color: theme.colors.text },
  online: { fontSize: 11, color: theme.colors.muted, marginTop: 2 },
  call: { fontSize: 21, color: theme.colors.green, padding: 6 },
  bubble: { maxWidth: "82%", paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, marginBottom: 8 },
  mine: { alignSelf: "flex-end", backgroundColor: theme.colors.outgoing, borderTopRightRadius: 3 },
  theirs: { alignSelf: "flex-start", backgroundColor: "#fff", borderTopLeftRadius: 3 },
  message: { fontSize: 15, color: theme.colors.text },
  time: { fontSize: 9, color: theme.colors.muted, textAlign: "right", marginTop: 4 },
  composer: { flexDirection: "row", alignItems: "flex-end", padding: 8, gap: 8, backgroundColor: "#F7F9FA" },
  input: { flex: 1, backgroundColor: "#fff", borderRadius: 22, paddingHorizontal: 16, paddingVertical: 10, maxHeight: 110, color: theme.colors.text },
  send: { width: 42, height: 42, borderRadius: 21, backgroundColor: theme.colors.green, alignItems: "center", justifyContent: "center" }
});
