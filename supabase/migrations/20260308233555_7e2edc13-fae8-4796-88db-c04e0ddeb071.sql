
-- GRC Conversations table
CREATE TABLE public.grc_conversations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT 'New Conversation',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- GRC Messages table
CREATE TABLE public.grc_messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  conversation_id UUID NOT NULL REFERENCES public.grc_conversations(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.grc_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grc_messages ENABLE ROW LEVEL SECURITY;

-- RLS for conversations
CREATE POLICY "Users can view own conversations" ON public.grc_conversations FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can create own conversations" ON public.grc_conversations FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own conversations" ON public.grc_conversations FOR UPDATE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own conversations" ON public.grc_conversations FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- RLS for messages (via conversation ownership)
CREATE POLICY "Users can view own messages" ON public.grc_messages FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.grc_conversations c WHERE c.id = grc_messages.conversation_id AND c.user_id = auth.uid()));
CREATE POLICY "Users can insert own messages" ON public.grc_messages FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM public.grc_conversations c WHERE c.id = grc_messages.conversation_id AND c.user_id = auth.uid()));
CREATE POLICY "Users can delete own messages" ON public.grc_messages FOR DELETE TO authenticated USING (EXISTS (SELECT 1 FROM public.grc_conversations c WHERE c.id = grc_messages.conversation_id AND c.user_id = auth.uid()));

-- Index for fast lookups
CREATE INDEX idx_grc_conversations_user ON public.grc_conversations(user_id, updated_at DESC);
CREATE INDEX idx_grc_messages_conversation ON public.grc_messages(conversation_id, created_at ASC);
