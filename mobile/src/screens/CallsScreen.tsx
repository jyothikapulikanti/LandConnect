import React, { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { api } from "../api";
import Avatar from "../components/Avatar";
import ScreenHeader from "../components/ScreenHeader";
import { theme } from "../theme";
export default function CallsScreen({navigation}:any){
 const [calls,setCalls]=useState<any[]>([]);const [loading,setLoading]=useState(true);
 const load=useCallback(async()=>{try{const {data}=await api.get("/calls");setCalls(data.calls||[]);}catch{}finally{setLoading(false);}},[]);
 useEffect(()=>{const u=navigation.addListener("focus",load);return u;},[navigation,load]);
 return <View style={s.root}><ScreenHeader title="Calls" subtitle="Private audio and video calls"/>
 <View style={s.banner}><Text style={{fontSize:26}}>🔒</Text><View style={{flex:1}}><Text style={s.bannerTitle}>Private by design</Text><Text style={s.sub}>Connect inside LandConnect. Phone numbers stay private.</Text></View></View>
 <Text style={s.section}>Recent</Text>{loading?<ActivityIndicator style={{marginTop:30}} color={theme.colors.green}/>:<FlatList data={calls} keyExtractor={x=>x._id} renderItem={({item})=>{const person=item.caller?.name||"LandConnect member";return <View style={s.row}><Avatar name={person}/><View style={{flex:1}}><Text style={s.name}>{person}</Text><Text style={s.sub}>{item.mode==="VIDEO"?"Video":"Audio"} · {item.status.toLowerCase()}</Text></View><Text style={s.sub}>{new Date(item.createdAt).toLocaleDateString()}</Text></View>}} ListEmptyComponent={<Text style={s.empty}>Your call history will appear here.</Text>}/>}
 </View>
}
const s=StyleSheet.create({root:{flex:1,backgroundColor:"#fff"},banner:{margin:16,padding:16,borderRadius:14,backgroundColor:theme.colors.mint,flexDirection:"row",alignItems:"center",gap:12},bannerTitle:{fontWeight:"800",color:theme.colors.green},sub:{fontSize:12,color:theme.colors.muted,marginTop:4},section:{fontWeight:"800",fontSize:16,color:theme.colors.text,marginHorizontal:18,marginBottom:8},row:{flexDirection:"row",alignItems:"center",gap:12,padding:14,borderBottomWidth:1,borderColor:theme.colors.border},name:{fontWeight:"700",color:theme.colors.text},empty:{padding:30,textAlign:"center",color:theme.colors.muted}});
