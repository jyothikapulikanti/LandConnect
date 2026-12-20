import React, { useState } from "react";
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { api } from "../api";
import { saveToken } from "../services/session";
import { theme } from "../theme";
import type { Role, User } from "../types";

export default function AuthScreen({ onAuthenticated }: { onAuthenticated: (user: User) => void }) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState(""); const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("BUYER"); const [busy, setBusy] = useState(false);
  const submit = async () => {
    if (!email.trim() || !password) return Alert.alert("Missing details", "Enter your email and password.");
    if (mode === "register" && name.trim().length < 2) return Alert.alert("Name required", "Enter your full name.");
    if (password.length < 8) return Alert.alert("Password too short", "Use at least 8 characters.");
    try {
      setBusy(true);
      const endpoint = mode === "register" ? "/auth/register" : "/auth/login";
      const payload = mode === "register" ? { name: name.trim(), email: email.trim().toLowerCase(), password, role } : { email: email.trim().toLowerCase(), password };
      const { data } = await api.post(endpoint, payload);
      await saveToken(data.token); onAuthenticated(data.user);
    } catch (error: any) { Alert.alert("Unable to continue", error?.response?.data?.message || "Check the server connection and try again."); }
    finally { setBusy(false); }
  };
  return <KeyboardAvoidingView style={s.root} behavior={Platform.OS === "ios" ? "padding" : undefined}>
    <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
      <View style={s.logo}><Text style={{ fontSize: 32 }}>⌂</Text></View>
      <Text style={s.brand}>LandConnect</Text><Text style={s.tag}>Find land. Build connections.</Text>
      <Text style={s.heading}>{mode === "login" ? "Welcome back" : "Create your account"}</Text>
      <Text style={s.help}>A trusted space for buyers, sellers and brokers.</Text>
      {mode === "register" && <TextInput style={s.input} placeholder="Full name" value={name} onChangeText={setName} />}
      <TextInput style={s.input} placeholder="Email address" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
      <TextInput style={s.input} placeholder="Password (minimum 8 characters)" secureTextEntry value={password} onChangeText={setPassword} />
      {mode === "register" && <><Text style={s.label}>Continue as</Text><View style={s.roles}>{(["BUYER", "SELLER", "BROKER"] as Role[]).map(item => <Pressable key={item} onPress={() => setRole(item)} style={[s.role, role === item && s.roleActive]}><Text style={[s.roleText, role === item && { color: "#fff" }]}>{item}</Text></Pressable>)}</View></>}
      <Pressable style={[s.button, busy && { opacity: .7 }]} disabled={busy} onPress={submit}>{busy ? <ActivityIndicator color="#fff" /> : <Text style={s.buttonText}>{mode === "login" ? "Log in" : "Create account"}</Text>}</Pressable>
      <Pressable onPress={() => setMode(mode === "login" ? "register" : "login")} style={{ padding: 18 }}><Text style={s.switch}>{mode === "login" ? "New to LandConnect? Create an account" : "Already registered? Log in"}</Text></Pressable>
    </ScrollView>
  </KeyboardAvoidingView>;
}
const s = StyleSheet.create({
 root:{flex:1,backgroundColor:"#fff"},content:{flexGrow:1,justifyContent:"center",padding:26},
 logo:{width:68,height:68,borderRadius:22,backgroundColor:theme.colors.mint,alignItems:"center",justifyContent:"center",alignSelf:"center"},
 brand:{fontSize:30,fontWeight:"800",color:theme.colors.green,textAlign:"center",marginTop:12},tag:{textAlign:"center",color:theme.colors.muted,marginTop:4,marginBottom:34},
 heading:{fontSize:23,fontWeight:"700",color:theme.colors.text},help:{color:theme.colors.muted,marginTop:6,marginBottom:20},
 input:{borderWidth:1,borderColor:theme.colors.border,borderRadius:12,padding:15,marginTop:12,color:theme.colors.text,backgroundColor:"#FAFBFC"},
 label:{marginTop:18,fontWeight:"700",color:theme.colors.text},roles:{flexDirection:"row",gap:7,marginTop:10},role:{flex:1,borderWidth:1,borderColor:theme.colors.border,borderRadius:10,paddingVertical:12,alignItems:"center"},roleActive:{backgroundColor:theme.colors.green,borderColor:theme.colors.green},roleText:{fontSize:11,fontWeight:"700",color:theme.colors.muted},
 button:{backgroundColor:theme.colors.green,borderRadius:12,padding:16,alignItems:"center",marginTop:22},buttonText:{color:"#fff",fontWeight:"700",fontSize:16},switch:{textAlign:"center",color:theme.colors.green,fontWeight:"600"}
});
