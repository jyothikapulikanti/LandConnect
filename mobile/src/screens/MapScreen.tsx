import React from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import MapView, { Marker } from "react-native-maps";
import { theme } from "../theme";
export default function MapScreen({ route }: any) {
  const listing = route.params?.listing;
  const coordinates = listing?.location?.coordinates;
  if (!coordinates || coordinates.length !== 2) {
    return <View style={s.empty}><Text style={s.title}>Location not available</Text><Text style={s.sub}>This listing does not have GPS coordinates yet.</Text></View>;
  }
  const [longitude, latitude] = coordinates;
  return <View style={s.root}>
    <MapView style={s.map} initialRegion={{ latitude, longitude, latitudeDelta: 0.012, longitudeDelta: 0.012 }}>
      <Marker coordinate={{ latitude, longitude }} title={listing.title} description={`${listing.location.city}, ${listing.location.state}`} />
    </MapView>
    <View style={s.card}><Text style={s.title}>{listing.title}</Text><Text style={s.sub}>{listing.location.address}, {listing.location.city}</Text></View>
  </View>;
}
const s=StyleSheet.create({root:{flex:1},map:{flex:1},empty:{flex:1,alignItems:"center",justifyContent:"center",padding:30,backgroundColor:"#fff"},title:{fontSize:17,fontWeight:"800",color:theme.colors.text},sub:{color:theme.colors.muted,marginTop:6,textAlign:"center"},card:{position:"absolute",bottom:20,left:16,right:16,padding:16,backgroundColor:"#fff",borderRadius:14,elevation:4}});
