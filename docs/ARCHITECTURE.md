# Architecture

## Runtime components

1. React Native mobile client communicates with the backend over HTTPS REST APIs.
2. Socket.IO establishes an authenticated WebSocket connection for chat events and call signaling.
3. Express controllers validate inputs and enforce authentication, role permissions and resource ownership.
4. Mongoose models persist users, listings, conversations, messages, meetings and call sessions in MongoDB.
5. WebRTC peers exchange SDP offers/answers and ICE candidates through authenticated Socket.IO events. Media flows peer-to-peer when network conditions permit; STUN/TURN configuration is required.

## Data model

- User: name, email, passwordHash, role, avatar, active status.
- Listing: owner, title, description, price, area, type, location, coordinates, images, status.
- Conversation: participants, optional listing context, latest message and activity timestamp.
- Message: conversation, sender, text, readBy and timestamps.
- MeetingRoom: conversation, creator, room code, schedule and status.
- CallSession: caller, recipient, conversation, media mode, status and lifecycle timestamps.

## Authorization rules

- Any authenticated user may browse active listings.
- Only Seller and Broker accounts may create, update or delete listings.
- A listing can only be updated or deleted by its owner.
- Only conversation participants can view/send messages or join a conversation socket room.
- Only call participants can change call state or exchange call signaling messages.
- Personal phone numbers are not part of the public user profile schema.

## Important implementation boundary

WebRTC signaling is not the same as a completed calling product. The current mobile code includes incoming/outgoing one-to-one call screens and offer/answer/ICE handling, but this remains unverified until two physical devices complete bidirectional audio/video tests. TURN relay credentials are needed for reliable connectivity across restrictive NAT/mobile networks.\n\nMeetingRoom currently stores a scheduled meeting record and shareable room code. It does not implement a multiparty media plane or group conference UI. A real multiparty meeting requires an SFU service (for example, a managed LiveKit deployment) or a carefully bounded peer mesh, plus participant admission, room lifecycle and device testing.
