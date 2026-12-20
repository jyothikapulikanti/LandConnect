import React, { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { api } from "../api";
import Avatar from "../components/Avatar";
import ScreenHeader from "../components/ScreenHeader";
import { theme } from "../theme";
import type { Conversation, User } from "../types";

export default function ChatsScreen({ navigation, user }: { navigation:any; user:User }) {
 const [items,setItems]=useState<Conversation[]>([]); const [loading,setLoading]=useState(true);
 const load=useCallback(async()=>{try{const {data}=await api.get("/conversations");setItems(data.conversations||[]);}catch{}finally{setLoading(false);}},[]);
 useEffect(()=>{const unsub=navigation.addListener("focus",load);return unsub;},[navigation,load]);
 const row=({item}:{item:Conversation})=>{const other=item.participants?.find(p=>p._id!==user._id);return <Pressable style={s.row} onPress={()=>navigation.navigate("ChatDetail",{conversation:item,other})}><Avatar name={other?.name||"Member"} uri={other?.avatarUrl}/><View style={s.info}><Text style={s.name}>{other?.name||"LandConnect member"}</Text><Text style={s.preview} numberOfLines={1}>{item.lastMessage?.text|| (item.listing ? `Enquiry: ${item.listing.title}` : "Start a conversation")}</Text></View><Text style={s.time}>{item.lastMessageAt?new Date(item.lastMessageAt).toLocaleDateString():""}</Text></Pressable>};
 return <View style={s.root}><ScreenHeader title="Chats" subtitle="Private conversations"/>{loading?<ActivityIndicator style={{marginTop:40}} color={theme.colors.green}/>:<FlatList data={items} keyExtractor={x=>x._id} renderItem={row} ListEmptyComponent={<View style={s.empty}><Text style={{fontSize:34}}>💬</Text><Text style={s.emptyTitle}>No conversations yet</Text><Text style={s.preview}>Start a chat from a land listing.</Text></View>}/>}</View>;
}
const s=StyleSheet.create({root:{flex:1,backgroundColor:"#fff"},row:{flexDirection:"row",alignItems:"center",paddingHorizontal:16,paddingVertical:13,gap:12,borderBottomWidth:1,borderBottomColor:theme.colors.border},info:{flex:1},name:{fontWeight:"700",fontSize:15,color:theme.colors.text},preview:{color:theme.colors.muted,marginTop:4,fontSize:13},time:{fontSize:10,color:theme.colors.muted},empty:{alignItems:"center",padding:50},emptyTitle:{fontWeight:"700",fontSize:17,marginTop:12,color:theme.colors.text}});
