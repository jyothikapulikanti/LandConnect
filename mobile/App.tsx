
import "react-native-gesture-handler";

import React, { useEffect, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { NavigationContainer, createNavigationContainerRef } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { StatusBar } from "expo-status-bar";

import AuthScreen from "./src/screens/AuthScreen";
import CommunityScreen from "./src/screens/CommunityScreen";
import ChatsScreen from "./src/screens/ChatsScreen";
import CallsScreen from "./src/screens/CallsScreen";
import ProfileScreen from "./src/screens/ProfileScreen";
import ChatDetailScreen from "./src/screens/ChatDetailScreen";
import ListingDetailScreen from "./src/screens/ListingDetailScreen";
import CreateListingScreen from "./src/screens/CreateListingScreen";
import CallScreen from "./src/screens/CallScreen";
import IncomingCallScreen from "./src/screens/IncomingCallScreen";
import MyListingsScreen from "./src/screens/MyListingsScreen";
import MapScreen from "./src/screens/MapScreen";

import { api } from "./src/api";
import { clearToken, getToken } from "./src/services/session";
import { connectSocket, disconnectSocket } from "./src/services/socket";
import { theme } from "./src/theme";
import type { User } from "./src/types";

const Tabs = createBottomTabNavigator();
const Stack = createNativeStackNavigator();
const navigationRef = createNavigationContainerRef<any>();

function MainTabs({ user, onLogout }: any) {
  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: theme.colors.green,
        tabBarInactiveTintColor: theme.colors.muted,
        tabBarStyle: {
          height: 64,
          paddingBottom: 8,
          paddingTop: 6,
          borderTopColor: theme.colors.border,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: "700",
        },
        tabBarIcon: ({ color }) => (
          <Text style={{ fontSize: 19, color }}>
            {(
              {
                Community: "⌂",
                Chats: "◉",
                Calls: "☎",
                "My Listings": "▤",
                Profile: "●",
              } as any
            )[route.name]}
          </Text>
        ),
      })}
    >
      <Tabs.Screen name="Community">
        {(p) => <CommunityScreen {...p} />}
      </Tabs.Screen>

      <Tabs.Screen name="Chats">
        {(p) => <ChatsScreen {...p} user={user} />}
      </Tabs.Screen>

      <Tabs.Screen name="Calls" component={CallsScreen} />

      {(user.role === "SELLER" || user.role === "BROKER") && (
        <Tabs.Screen
          name="My Listings"
          component={MyListingsScreen}
          options={{
            tabBarIcon: ({ color }) => (
              <Text style={{ fontSize: 18, color }}>▤</Text>
            ),
          }}
        />
      )}

      <Tabs.Screen name="Profile">
        {(p) => (
          <ProfileScreen
            {...p}
            user={user}
            onLogout={onLogout}
          />
        )}
      </Tabs.Screen>
    </Tabs.Navigator>
  );
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);

  // Restore the logged-in user when the app opens.
  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const token = await getToken();

        if (token) {
          const { data } = await api.get("/auth/me");

          if (active) {
            setUser(data.user);
            connectSocket(token);
          }
        }
      } catch {
        await clearToken();
      } finally {
        if (active) {
          setChecking(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  // Listen for incoming calls.
  useEffect(() => {
    if (!user) return;

    let socket: any;
    let active = true;

    (async () => {
      const token = await getToken();

      if (!token || !active) return;

      socket = connectSocket(token);

      const handleCallSignal = async (message: any) => {
        if (
          message.type !== "ringing" ||
          !navigationRef.isReady()
        ) {
          return;
        }

        try {
          const { data } = await api.get("/calls");

          const call = (data.calls || []).find(
            (item: any) => item._id === message.callId
          );

          if (!call || call.status !== "RINGING") return;

          const { data: convData } = await api.get("/conversations");

          const conversation = (
            convData.conversations || []
          ).find(
            (item: any) => item._id === call.conversation
          );

          const other = call.caller;

          navigationRef.navigate("IncomingCall", {
            callId: message.callId,
            mode: call.mode,
            caller: other,
            other,
            conversation,
          });
        } catch (error) {
          console.warn("Unable to open incoming call", error);
        }
      };

      socket.on("call:signal", handleCallSignal);
    })();

    return () => {
      active = false;
      socket?.off("call:signal", handleCallSignal);
    };
  }, [user]);

  const logout = async () => {
    await clearToken();
    disconnectSocket();
    setUser(null);
  };

  if (checking) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <ActivityIndicator color={theme.colors.green} />
        <Text
          style={{
            marginTop: 10,
            color: theme.colors.muted,
          }}
        >
          Loading LandConnect…
        </Text>
      </View>
    );
  }

  if (!user) {
    return (
      <>
        <StatusBar style="dark" />
        <AuthScreen
          onAuthenticated={(u) => {
            setUser(u);
            getToken().then((t) => t && connectSocket(t));
          }}
        />
      </>
    );
  }

  return (
    <NavigationContainer ref={navigationRef}>
      <StatusBar style="light" />

      <Stack.Navigator
        screenOptions={{
          headerStyle: {
            backgroundColor: theme.colors.green,
          },
          headerTintColor: "#fff",
          headerTitleStyle: {
            fontWeight: "700",
          },
        }}
      >
        <Stack.Screen
          name="Home"
          options={{ headerShown: false }}
        >
          {(p) => (
            <MainTabs
              {...p}
              user={user}
              onLogout={logout}
            />
          )}
        </Stack.Screen>

        <Stack.Screen
          name="ChatDetail"
          options={{ title: "Chat" }}
        >
          {(p) => (
            <ChatDetailScreen
              {...p}
              user={user}
            />
          )}
        </Stack.Screen>

        <Stack.Screen
          name="ListingDetail"
          options={{ title: "Property" }}
        >
          {(p) => (
            <ListingDetailScreen
              {...p}
              user={user}
            />
          )}
        </Stack.Screen>

        <Stack.Screen
          name="CreateListing"
          component={CreateListingScreen}
          options={{ title: "Land listing" }}
        />

        <Stack.Screen
          name="Map"
          component={MapScreen}
          options={{ title: "Property location" }}
        />

        <Stack.Screen
          name="Call"
          component={CallScreen}
          options={{ headerShown: false }}
        />

        <Stack.Screen
          name="IncomingCall"
          component={IncomingCallScreen}
          options={{
            headerShown: false,
            presentation: "fullScreenModal",
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
