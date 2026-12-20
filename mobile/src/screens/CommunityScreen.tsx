import React, { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Image, Pressable, RefreshControl, StyleSheet, Text, TextInput, View } from "react-native";
import { api } from "../api";
import ScreenHeader from "../components/ScreenHeader";
import { theme } from "../theme";
import type { Listing } from "../types";

const money = (n: number) => `₹${Number(n || 0).toLocaleString("en-IN")}`;
export default function CommunityScreen({ navigation }: any) {
  const [items,setItems] = useState<Listing[]>([]); const [query,setQuery] = useState(""); const [loading,setLoading] = useState(true); const [refreshing,setRefreshing] = useState(false);
  const load = useCallback(async () => {
    try { const { data } = await api.get("/listings", { params: { q: query || undefined, limit: 30 } }); setItems(data.listings || []); }
    catch { setItems([]); }
    finally { setLoading(false); setRefreshing(false); }
  },[query]);
  useEffect(()=>{ const timer=setTimeout(load,250); return ()=>clearTimeout(timer); },[load]);
  const render = ({item}: {item:Listing}) => <Pressable style={s.card} onPress={()=>navigation.navigate("ListingDetail",{listing:item})}>
    <View style={s.photo}>{item.images?.[0] ? <Image source={{uri:item.images[0]}} style={s.image}/> : <Text style={{fontSize:34}}>🌿</Text>}<View style={s.photoTag}><Text style={s.photoTagText}>{item.propertyType || "LAND"}</Text></View></View>
    <View style={s.cardBody}><Text style={s.price}>{money(item.price)}</Text><Text style={s.title}>{item.title}</Text><Text style={s.location}>⌖  {item.location.city}, {item.location.state}</Text><View style={s.foot}><Text style={s.meta}>{item.area} {item.areaUnit}</Text><Text style={s.meta}>{item.owner?.name || "LandConnect member"}</Text></View></View>
  </Pressable>;
  return <View style={s.root}><ScreenHeader title="LandConnect" subtitle="Community · Discover opportunities"/>
    <View style={s.search}><Text style={{color:theme.colors.muted,fontSize:18}}>⌕</Text><TextInput placeholder="Search land, city or area" value={query} onChangeText={setQuery} style={{flex:1,padding:0,color:theme.colors.text}} /></View>
    <View style={s.section}><Text style={s.sectionTitle}>Explore land</Text><Text style={s.count}>{items.length} listings</Text></View>
    {loading ? <ActivityIndicator color={theme.colors.green} style={{marginTop:40}}/> :
      <FlatList data={items} renderItem={render} keyExtractor={x=>x._id} contentContainerStyle={{paddingHorizontal:16,paddingBottom:24}} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={()=>{setRefreshing(true);load();}} tintColor={theme.colors.green}/>} ListEmptyComponent={<View style={s.empty}><Text style={{fontSize:32}}>⌂</Text><Text style={s.emptyTitle}>No listings found</Text><Text style={s.emptyText}>Try another search or check back later.</Text></View>}/>}
  </View>;
}
const s=StyleSheet.create({root:{flex:1,backgroundColor:theme.colors.canvas},search:{margin:14,backgroundColor:"#fff",borderRadius:12,paddingHorizontal:14,height:46,flexDirection:"row",alignItems:"center",gap:10,borderWidth:1,borderColor:theme.colors.border},section:{paddingHorizontal:18,paddingBottom:10,flexDirection:"row",justifyContent:"space-between",alignItems:"center"},sectionTitle:{fontWeight:"800",fontSize:17,color:theme.colors.text},count:{color:theme.colors.muted,fontSize:12},card:{backgroundColor:"#fff",borderRadius:16,overflow:"hidden",marginBottom:14,borderWidth:1,borderColor:theme.colors.border},photo:{height:155,backgroundColor:"#DDEBE2",alignItems:"center",justifyContent:"center"},image:{width:"100%",height:"100%"},photoTag:{position:"absolute",left:12,top:12,backgroundColor:"#FFFFFFE8",paddingHorizontal:10,paddingVertical:5,borderRadius:20},photoTagText:{fontSize:10,fontWeight:"800",color:theme.colors.green},cardBody:{padding:14},price:{fontSize:19,fontWeight:"800",color:theme.colors.green},title:{fontSize:15,fontWeight:"700",color:theme.colors.text,marginTop:5},location:{color:theme.colors.muted,marginTop:7},foot:{borderTopWidth:1,borderTopColor:theme.colors.border,marginTop:12,paddingTop:10,flexDirection:"row",justifyContent:"space-between"},meta:{fontSize:12,color:theme.colors.muted},empty:{alignItems:"center",padding:40},emptyTitle:{fontSize:17,fontWeight:"700",marginTop:10,color:theme.colors.text},emptyText:{color:theme.colors.muted,marginTop:5,textAlign:"center"}});
