
import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  RTCPeerConnection,
  RTCIceCandidate,
  RTCSessionDescription,
  mediaDevices,
  RTCView,
} from "react-native-webrtc";

import { api } from "../api";
import { connectSocket } from "../services/socket";
import { getToken } from "../services/session";

// ICE server configuration
const ICE_SERVERS: any[] = [
  {
    urls: "stun:stun.l.google.com:19302",
  },
];

if (process.env.EXPO_PUBLIC_TURN_URL) {
  ICE_SERVERS.push({
    urls: process.env.EXPO_PUBLIC_TURN_URL,
    username: process.env.EXPO_PUBLIC_TURN_USERNAME || "",
    credential: process.env.EXPO_PUBLIC_TURN_CREDENTIAL || "",
  });
}

export default function CallScreen({ route, navigation }: any) {
  const {
    conversation,
    other,
    mode,
    incoming = false,
    existingCallId,
  } = route.params;

  const [callId, setCallId] = useState<string | null>(
    existingCallId || null
  );

  const [stream, setStream] = useState<any>(null);
  const [remoteStream, setRemoteStream] = useState<any>(null);

  const [status, setStatus] = useState(
    incoming ? "Connecting…" : "Starting call…"
  );

  const [muted, setMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);

  const peerRef = useRef<any>(null);
  const socketRef = useRef<any>(null);
  const signalHandlerRef = useRef<any>(null);
  const pendingIceRef = useRef<any[]>([]);
  const localStreamRef = useRef<any>(null);
  const callIdRef = useRef<string | null>(existingCallId || null);

  useEffect(() => {
    let disposed = false;

    const start = async () => {
      try {
        // Authenticate socket connection
        const token = await getToken();

        if (!token) {
          throw new Error("Please sign in again.");
        }

        const socket = connectSocket(token);
        socketRef.current = socket;

        // Create a new call if this is an outgoing call
        let activeCallId = existingCallId || null;

        if (!incoming) {
          const callResponse = await api.post("/calls", {
            conversationId: conversation._id,
            mode,
          });

          activeCallId = callResponse.data.call._id;

          callIdRef.current = activeCallId;
          setCallId(activeCallId);
        }

        if (!activeCallId) {
          throw new Error("Call session is missing.");
        }

        // Request microphone and camera permissions
        const local = await mediaDevices.getUserMedia({
          audio: true,
          video:
            mode === "VIDEO"
              ? {
                  facingMode: "user",
                  width: 640,
                  height: 480,
                  frameRate: 24,
                }
              : false,
        });

        if (disposed) {
          local.getTracks().forEach((track: any) => track.stop());
          return;
        }

        localStreamRef.current = local;
        setStream(local);

        // Create WebRTC peer connection
        const peer = new RTCPeerConnection({
          iceServers: ICE_SERVERS,
        });

        peerRef.current = peer;

        // Add local audio/video tracks
        local.getTracks().forEach((track: any) => {
          peer.addTrack(track, local);
        });

        // Handle incoming remote media
        peer.addEventListener("track", (event: any) => {
          if (event.streams?.[0]) {
            setRemoteStream(event.streams[0]);
          }

          setStatus("Connected");
        });

        // Handle ICE candidates
        peer.addEventListener("icecandidate", (event: any) => {
          if (event.candidate) {
            socket.emit("call:signal", {
              callId: activeCallId,
              type: "ice-candidate",
              payload: event.candidate,
            });
          }
        });

        // Monitor connection state
        peer.addEventListener("connectionstatechange", () => {
          if (peer.connectionState === "connected") {
            setStatus("Connected");
          }

          if (peer.connectionState === "failed") {
            setStatus(
              "Connection failed — check network/TURN configuration"
            );
          }

          if (peer.connectionState === "disconnected") {
            setStatus("Reconnecting…");
          }
        });

        // Handle signaling messages
        const signalHandler = async (message: any) => {
          if (message.callId !== activeCallId) {
            return;
          }

          try {
            // Caller receives acceptance and creates an offer
            if (!incoming && message.type === "accepted") {
              const offer = await peer.createOffer({});

              await peer.setLocalDescription(offer);

              socket.emit("call:signal", {
                callId: activeCallId,
                type: "offer",
                payload: offer,
              });

              setStatus("Connecting…");
            }

            // Caller receives answer
            if (!incoming && message.type === "answer") {
              await peer.setRemoteDescription(
                new RTCSessionDescription(message.payload)
              );

              for (const candidate of pendingIceRef.current.splice(0)) {
                await peer.addIceCandidate(
                  new RTCIceCandidate(candidate)
                );
              }

              setStatus("Connected");
            }

            // Receiver receives offer and creates answer
            if (incoming && message.type === "offer") {
              await peer.setRemoteDescription(
                new RTCSessionDescription(message.payload)
              );

              for (const candidate of pendingIceRef.current.splice(0)) {
                await peer.addIceCandidate(
                  new RTCIceCandidate(candidate)
                );
              }

              const answer = await peer.createAnswer();

              await peer.setLocalDescription(answer);

              socket.emit("call:signal", {
                callId: activeCallId,
                type: "answer",
                payload: answer,
              });

              setStatus("Connected");
            }

            // Handle incoming ICE candidates
            if (
              message.type === "ice-candidate" &&
              message.payload
            ) {
              if (peer.remoteDescription) {
                await peer.addIceCandidate(
                  new RTCIceCandidate(message.payload)
                );
              } else {
                pendingIceRef.current.push(message.payload);
              }
            }

            // Handle rejected or ended calls
            if (
              message.type === "rejected" ||
              message.type === "ended"
            ) {
              setStatus("Call ended");
              navigation.goBack();
            }
          } catch (error) {
            console.warn("Call negotiation error", error);

            setStatus("Unable to establish media connection");
          }
        };

        signalHandlerRef.current = signalHandler;

        socket.on("call:signal", signalHandler);

        // Start outgoing call
        if (!incoming) {
          socket.emit("call:signal", {
            callId: activeCallId,
            type: "ringing",
            payload: {
              mode,
              callerName: "LandConnect member",
            },
          });

          setStatus("Ringing… waiting for the other participant");
        } else {
          // Accept incoming call
          await api.patch(`/calls/${activeCallId}/status`, {
            status: "ACCEPTED",
          });

          socket.emit("call:signal", {
            callId: activeCallId,
            type: "accepted",
          });

          setStatus("Connecting…");
        }
      } catch (error: any) {
        if (incoming && existingCallId) {
          try {
            await api.patch(`/calls/${existingCallId}/status`, {
              status: "REJECTED",
            });

            socketRef.current?.emit("call:signal", {
              callId: existingCallId,
              type: "rejected",
            });
          } catch {}
        }

        Alert.alert(
          "Call could not start",
          error?.response?.data?.message ||
            error?.message ||
            "Check camera and microphone permissions."
        );

        navigation.goBack();
      }
    };

    start();

    return () => {
      disposed = true;

      if (signalHandlerRef.current) {
        socketRef.current?.off(
          "call:signal",
          signalHandlerRef.current
        );
      }

      peerRef.current?.close();

      localStreamRef.current
        ?.getTracks?.()
        .forEach((track: any) => track.stop());
    };
  }, []);

  // End the call
  const finish = async () => {
    const id = callIdRef.current;

    try {
      if (id) {
        await api.patch(`/calls/${id}/status`, {
          status: "ENDED",
        });

        socketRef.current?.emit("call:signal", {
          callId: id,
          type: "ended",
        });
      }
    } catch {}

    peerRef.current?.close();

    localStreamRef.current
      ?.getTracks?.()
      .forEach((track: any) => track.stop());

    navigation.goBack();
  };

  // Mute/unmute microphone
  const toggleMute = () => {
    localStreamRef.current
      ?.getAudioTracks()
      .forEach((track: any) => {
        track.enabled = muted;
      });

    setMuted(!muted);
  };

  // Turn camera on/off
  const toggleCamera = () => {
    localStreamRef.current
      ?.getVideoTracks()
      .forEach((track: any) => {
        track.enabled = cameraOff;
      });

    setCameraOff(!cameraOff);
  };

  return (
    <View style={styles.root}>
      {remoteStream ? (
        <RTCView
          streamURL={remoteStream.toURL()}
          style={styles.remote}
          objectFit="cover"
        />
      ) : (
        <View style={styles.remote}>
          <Text style={styles.initial}>
            {other?.name?.[0]?.toUpperCase() || "L"}
          </Text>

          <Text style={styles.name}>
            {other?.name || "LandConnect member"}
          </Text>

          <Text style={styles.status}>{status}</Text>
        </View>
      )}

      {stream && mode === "VIDEO" && (
        <RTCView
          streamURL={stream.toURL()}
          style={styles.local}
          objectFit="cover"
          mirror
        />
      )}

      <View style={styles.controls}>
        <Pressable
          style={styles.control}
          onPress={toggleMute}
        >
          <Text style={styles.controlText}>
            {muted ? "Unmute" : "Mute"}
          </Text>
        </Pressable>

        {mode === "VIDEO" && (
          <Pressable
            style={styles.control}
            onPress={toggleCamera}
          >
            <Text style={styles.controlText}>
              {cameraOff ? "Camera on" : "Camera off"}
            </Text>
          </Pressable>
        )}

        <Pressable
          style={styles.end}
          onPress={finish}
        >
          <Text style={styles.endText}>End</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#102A27",
  },

  remote: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#163D37",
  },

  initial: {
    fontSize: 72,
    color: "#fff",
    fontWeight: "700",
  },

  name: {
    fontSize: 22,
    fontWeight: "800",
    color: "#fff",
    marginTop: 14,
  },

  status: {
    color: "#C9DFDA",
    marginTop: 8,
    textAlign: "center",
    paddingHorizontal: 24,
  },

  local: {
    position: "absolute",
    top: 45,
    right: 18,
    width: 112,
    height: 160,
    borderRadius: 14,
    overflow: "hidden",
  },

  controls: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 18,
    paddingBottom: 50,
    paddingTop: 24,
  },

  control: {
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: 28,
    backgroundColor: "#315B55",
  },

  controlText: {
    color: "#fff",
    fontWeight: "700",
  },

  end: {
    paddingHorizontal: 26,
    paddingVertical: 14,
    borderRadius: 28,
    backgroundColor: "#D93025",
  },

  endText: {
    color: "#fff",
    fontWeight: "800",
  },
});
