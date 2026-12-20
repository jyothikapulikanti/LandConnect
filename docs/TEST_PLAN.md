# LandConnect manual test plan

## API / backend
- [ ] Health endpoint returns status ok.
- [ ] Register one Buyer, one Seller and one Broker.
- [ ] Duplicate email registration returns 409.
- [ ] Invalid email / short password returns 400.
- [ ] Login with valid credentials succeeds; invalid credentials return 401.
- [ ] Buyer cannot create a listing (403).
- [ ] Seller/Broker can create a listing.
- [ ] Another user cannot edit/delete a listing they do not own (403).
- [ ] Listing search, city filter and pagination work.
- [ ] Non-participant cannot read or send conversation messages.
- [ ] Socket connection without JWT is rejected.
- [ ] Call signaling is rejected for non-participants.

## Mobile
- [ ] Register and log in.
- [ ] Token persists across app restart.
- [ ] Community listing feed loads from API.
- [ ] Search and property detail navigation work.
- [ ] Seller/Broker can create a listing.
- [ ] Start a conversation from a listing.
- [ ] Send/receive messages with two signed-in clients.
- [ ] Call permissions are requested on both devices.
- [ ] Verify recipient can accept/reject; caller cannot accept its own call.
- [ ] Verify caller offer, recipient answer, and ICE candidate exchange.
- [ ] Verify two-way audio and (for VIDEO) two-way video on two physical devices.
- [ ] Repeat over different networks with TURN configured; STUN-only success on one Wi-Fi is not sufficient.
- [ ] Verify either participant can end an active call and the other client exits cleanly.
- [ ] Verify rejected/ended calls cannot continue exchanging signaling messages.

## Meetings (current limitation)
- [ ] Verify meeting creation and room-code listing.
- [ ] Do not mark multiparty audio/video meetings as complete: the current implementation stores meeting metadata only.

## Release checks
- [ ] Configure HTTPS backend and production MongoDB.
- [ ] Configure TURN credentials and test mobile networks.
- [ ] Configure Android package/signing and build APK.
- [ ] Test on at least one physical Android device.
- [ ] Remove sample credentials, debug logs and development origins.
- [ ] Record a demo video showing only verified features.
