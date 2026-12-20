export type Role = "BUYER" | "SELLER" | "BROKER";
export type User = { _id: string; name: string; email: string; role: Role; avatarUrl?: string; bio?: string };
export type Listing = {
  _id: string; title: string; description: string; price: number; area: number; areaUnit: string;
  propertyType?: string; images?: string[];
  location: { address: string; city: string; state: string; coordinates?: number[] };
  owner?: { _id?: string; name: string; role: Role; avatarUrl?: string };
};
export type Conversation = {
  _id: string; participants: User[]; listing?: Listing | null; lastMessage?: { text: string; createdAt: string; sender?: { name: string } } | null;
  lastMessageAt: string;
};
export type Message = { _id: string; conversation: string; sender: User; text: string; createdAt: string; readBy: string[] };
