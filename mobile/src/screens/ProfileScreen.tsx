import React from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Avatar from "../components/Avatar";
import ScreenHeader from "../components/ScreenHeader";
import { theme } from "../theme";
import type { User } from "../types";
export default function ProfileScreen({user,onLogout,navigation}:{user:User;onLogout:()=>void;navigation:any}) {
 return <View style={s.root}><ScreenHeader title="Profile" subtitle="Your LandConnect account"/>
 <ScrollView contentContainerStyle={{padding:18}}>
  <View style={s.profile}><Avatar name={user.name} uri={user.avatarUrl} size={76}/><Text style={s.name}>{user.name}</Text><Text style={s.email}>{user.email}</Text><View style={s.role}><Text style={s.roleText}>{user.role}</Text></View></View>
  {(user.role==="SELLER"||user.role==="BROKER")&&<Pressable style={s.primary} onPress={()=>navigation.navigate("CreateListing")}><Text style={s.primaryText}>＋  Create a land listing</Text></Pressable>}
  <View style={s.group}><Text style={s.groupTitle}>Account & privacy</Text><Text style={s.line}>🔒  Your phone number is not displayed publicly</Text><Text style={s.line}>🛡️  Listings can only be edited by their owner</Text><Text style={s.line}>💬  Conversations are limited to participants</Text></View>
  <Pressable style={s.logout} onPress={()=>Alert.alert("Log out","Are you sure you want to log out?",[{text:"Cancel",style:"cancel"},{text:"Log out",style:"destructive",onPress:onLogout}])}><Text style={s.logoutText}>Log out</Text></Pressable>
 </ScrollView></View>
}
const s=StyleSheet.create({root:{flex:1,backgroundColor:theme.colors.canvas},profile:{backgroundColor:"#fff",alignItems:"center",padding:24,borderRadius:16,borderWidth:1,borderColor:theme.colors.border},name:{fontSize:20,fontWeight:"800",color:theme.colors.text,marginTop:12},email:{color:theme.colors.muted,marginTop:4},role:{backgroundColor:theme.colors.mint,borderRadius:20,paddingHorizontal:14,paddingVertical:6,marginTop:12},roleText:{fontSize:11,fontWeight:"800",color:theme.colors.green},group:{backgroundColor:"#fff",padding:16,borderRadius:14,marginTop:16,borderWidth:1,borderColor:theme.colors.border},groupTitle:{fontWeight:"800",color:theme.colors.text,marginBottom:12},line:{color:theme.colors.muted,paddingVertical:8,fontSize:13},primary:{backgroundColor:theme.colors.green,borderRadius:12,padding:15,alignItems:"center",marginTop:16},primaryText:{color:"#fff",fontWeight:"700"},logout:{backgroundColor:"#FCE8E7",borderRadius:12,padding:15,alignItems:"center",marginTop:16},logoutText:{color:theme.colors.danger,fontWeight:"800"}});
