export interface ChatSender {
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface GroupChatMessage {
  id: string;
  senderId: string;
  branch?: string;
  content: string;
  createdAt: string;
  sender: ChatSender;
}

export interface ChatDateSummary {
  date: string; // YYYY-MM-DD
  count: number;
}

export interface ChatMessagesResponse {
  branch?: string;
  date: string | null;
  messages: GroupChatMessage[];
  total: number;
}
