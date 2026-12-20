# API reference

Base path: `/api`. Private endpoints require `Authorization: Bearer <JWT>`.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/health` | Public | Service health (outside the `/api` route table) |
| POST | `/auth/register` | Public | Create Buyer/Seller/Broker account |
| POST | `/auth/login` | Public | Login and issue JWT |
| GET | `/auth/me` | Authenticated | Current account |
| GET | `/listings` | Public | Browse/search active listings (`q`, `city`, `minPrice`, `maxPrice`, `page`, `limit`) |
| GET | `/listings/:id` | Public | Listing detail |
| GET | `/listings/mine` | Seller/Broker | Current user's listings |
| POST | `/listings` | Seller/Broker | Create listing |
| PATCH | `/listings/:id` | Owner Seller/Broker | Update listing |
| DELETE | `/listings/:id` | Owner Seller/Broker | Delete listing |
| POST | `/uploads/images` | Seller/Broker | Upload up to 6 images |
| GET | `/conversations` | Authenticated participant | List conversations |
| POST | `/conversations` | Authenticated | Create/reuse a private conversation |
| GET | `/conversations/:id/messages` | Participant | Read paginated message history |
| POST | `/conversations/:id/messages` | Participant | Persist a message |
| GET | `/meetings` | Authenticated participant | List meeting rooms |
| POST | `/meetings` | Conversation participant | Create meeting room and code |
| GET | `/calls` | Caller/recipient | Call history |
| POST | `/calls` | Conversation participant | Create audio/video call session |
| PATCH | `/calls/:id/status` | Call participant | Accept/reject/end/miss call |

## Socket.IO events

Client to server:
- `conversation:join` — join a conversation room after membership check.
- `message:send` — persist and broadcast a chat message.
- `call:signal` — relay `ringing`, `accepted`, `rejected`, `ended`, `offer`, `answer` and `ice-candidate` to the other call participant.

Server to client:
- `connection:ready`
- `message:new`
- `call:signal`

The server authenticates Socket.IO connections using the same JWT as REST APIs and authorizes conversation/call membership before joining rooms or relaying call signals.

\n## Current prototype boundaries\n\n- Meeting endpoints create and list meeting-room records and room codes only. They do not create a multiparty media session.\n- Call signaling relays WebRTC offer/answer/ICE messages for one caller and one recipient. It is not a hosted media relay; configure TURN for networks where direct peer connectivity fails.\n- Socket signaling enforces caller/recipient direction for ringing, acceptance, offers and answers.\n