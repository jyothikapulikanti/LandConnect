# LandConnect — Land Marketplace Mobile App

WhatsApp-inspired React Native marketplace prototype for Buyer, Seller and Broker roles.

## What is implemented

- JWT registration/login and role-based API access.
- Land listing browse/search/detail, seller/broker listing create/edit/delete.
- Local image upload endpoint and mobile multipart upload.
- GPS coordinate capture and map screen for listings with coordinates.
- Private conversations, persistent messages and Socket.IO real-time events.
- Meeting-room record creation and shareable room code (metadata only; not multiparty conferencing).
- Call session API, incoming/outgoing call UI, WebRTC offer/answer/ICE signaling (real-device media path still requires verification).
- Technical architecture, API reference and manual test plan in `docs/`.

## Prerequisites (Mac)

- Node.js 20 or newer and npm.
- Docker Desktop (for MongoDB).
- Android Studio + Android SDK for Android builds, or Xcode for iOS builds.
- A physical Android device is recommended for camera/microphone and call testing.

## One-time setup

From Terminal, enter the extracted project folder and run:

```bash
chmod +x setup-macos.sh start-backend.sh start-mobile.sh
./setup-macos.sh
```

The setup script starts MongoDB with Docker Compose, creates local environment files and installs the backend/mobile dependencies. It does not build the native app automatically.

## Start the backend

In Terminal 1:

```bash
./start-backend.sh
```

Expected log includes `MongoDB connected` and `LandConnect API listening on port 4000`.

Health check: <http://localhost:4000/api/health>

## Load demo accounts and listings

In Terminal 2:

```bash
cd backend
npm run seed
```

Demo credentials (local demonstration only):

| Role | Email | Password |
|---|---|---|
| Buyer | buyer@landconnect.demo | LandConnect@123 |
| Seller | seller@landconnect.demo | LandConnect@123 |
| Broker | broker@landconnect.demo | LandConnect@123 |

Do not deploy these demo credentials.

## Start the mobile app

In Terminal 3:

```bash
./start-mobile.sh
```

Set the API and socket URLs in `mobile/.env` before starting Expo:

- Android emulator: `EXPO_PUBLIC_API_URL=http://10.0.2.2:4000/api` and `EXPO_PUBLIC_SOCKET_URL=http://10.0.2.2:4000`.
- Physical phone: use your Mac's LAN IP, for example `http://192.168.1.20:4000/api` and `http://192.168.1.20:4000` (phone and Mac on the same Wi-Fi).

Restart Expo after changing `.env`.

## Build Android app

`react-native-webrtc` uses native code; Expo Go cannot run the calling feature. With Android Studio/SDK installed and an emulator or device connected:

```bash
cd mobile
npx expo prebuild --platform android
npx expo run:android
```

For a locally installable debug APK after prebuild:

```bash
cd android
./gradlew assembleDebug
```

APK output: `mobile/android/app/build/outputs/apk/debug/app-debug.apk`.

A release APK requires your own Android signing configuration. Do not submit an unsigned or untested build as a verified release.

## Configuration notes

- Maps: set `GOOGLE_MAPS_API_KEY` in `mobile/.env`, enable Maps SDK for Android in Google Cloud, then rebuild the native app.
- Calls: STUN is configured for initial peer discovery. For reliable calls across mobile networks/NAT, configure a TURN service using `EXPO_PUBLIC_TURN_URL`, `EXPO_PUBLIC_TURN_USERNAME`, and `EXPO_PUBLIC_TURN_CREDENTIAL` in `mobile/.env`, then rebuild/restart.
- Uploads are stored on the backend filesystem. Use persistent object storage before deployment.
- Set `CLIENT_ORIGIN` and `JWT_SECRET` appropriately before deploying. Never commit `.env` files.

## Important: what still needs testing/completion

This is a functional prototype codebase, not a certified production release. Before submission, test on two separate user accounts/devices:

1. Registration/login for all three roles and access-control restrictions.
2. Listing create/edit/delete, photo upload, GPS and map display.
3. Private chat and message delivery in real time.
4. Incoming call, accept/reject/end, two-way audio and video on real devices and different networks.
5. Meeting-room workflow. Current meeting-room feature creates a room record/code; it does not yet provide a full multi-party conference room.

The calling code includes signaling flows but must be verified with two real clients and TURN configured for reliable network traversal. Do not claim any feature as tested until you have tested it yourself.

## Documentation

- `docs/API.md` — API routes and socket events.
- `docs/ARCHITECTURE.md` — architecture and authorization.
- `docs/TEST_PLAN.md` — manual verification checklist.
- `docs/AI_USAGE_SUMMARY_TEMPLATE.md` — complete honestly with your actual AI tool usage and tests.
