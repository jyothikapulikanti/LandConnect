import React, { useState } from "react";
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { api } from "../api";
import { connectSocket } from "../services/socket";
import { getToken } from "../services/session";
import { theme } from "../theme";

export default function IncomingCallScreen({ route, navigation }: any) {
  const { callId, mode, caller, conversation, other } = route.params;
  const [busy, setBusy] = useState(false);
  const respond = async (accept: boolean) => {
    try {
      setBusy(true);
      if (!accept) {
        await api.patch(`/calls/${callId}/status`, { status: "REJECTED" });
        const token = await getToken();
        if (token) connectSocket(token).emit("call:signal", { callId, type: "rejected" });
        navigation.goBack();
        return;
      }
      navigation.replace("Call", { conversation, other, mode, incoming: true, existingCallId: callId });
    } catch (error: any) {
      setBusy(false);
      Alert.alert("Call response failed", error?.response?.data?.message || "Unable to respond to this call.");
    }
  };
  return <View style={s.root}>
    <View style={s.avatar}><Text style={s.initial}>{(caller?.name || other?.name || "L")[0].toUpperCase()}</Text></View>
    <Text style={s.caller}>{caller?.name || other?.name || "LandConnect member"}</Text>
    <Text style={s.label}>Incoming {mode === "VIDEO" ? "video" : "audio"} call</Text>
    <View style={s.actions}>
      <Pressable disabled={busy} onPress={() => respond(false)} style={s.reject}><Text style={s.actionText}>Decline</Text></Pressable>
      <Pressable disabled={busy} onPress={() => respond(true)} style={s.accept}>{busy ? <ActivityIndicator color="#fff"/> : <Text style={s.actionText}>Accept</Text>}</Pressable>
    </View>
    <Text style={s.privacy}>Private call · Your phone number is not shared</Text>
  </View>;
}
const s=StyleSheet.create({root:{flex:1,backgroundColor:"#075E54",alignItems:"center",justifyContent:"center",padding:28},avatar:{width:112,height:112,borderRadius:56,backgroundColor:"#D9FDD3",alignItems:"center",justifyContent:"center"},initial:{fontSize:48,fontWeight:"800",color:"#075E54"},caller:{fontSize:25,fontWeight:"800",color:"#fff",marginTop:24},label:{fontSize:15,color:"#D7EEE9",marginTop:8},actions:{flexDirection:"row",gap:26,marginTop:72},reject:{backgroundColor:"#D93025",paddingHorizontal:26,paddingVertical:16,borderRadius:30},accept:{backgroundColor:"#25D366",paddingHorizontal:30,paddingVertical:16,borderRadius:30,minWidth:116,alignItems:"center"},actionText:{color:"#fff",fontWeight:"800"},privacy:{color:"#D7EEE9",fontSize:12,marginTop:36}});
