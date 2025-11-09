-- Enhanced profiles with social features
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS bio text,
ADD COLUMN IF NOT EXISTS skills text[],
ADD COLUMN IF NOT EXISTS location text,
ADD COLUMN IF NOT EXISTS website text,
ADD COLUMN IF NOT EXISTS linkedin_url text,
ADD COLUMN IF NOT EXISTS twitter_url text,
ADD COLUMN IF NOT EXISTS show_achievements boolean DEFAULT true,
ADD COLUMN IF NOT EXISTS show_courses boolean DEFAULT true;

-- User followers/following system
CREATE TABLE IF NOT EXISTS public.user_follows (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  follower_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  following_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  UNIQUE(follower_id, following_id),
  CHECK (follower_id != following_id)
);

ALTER TABLE public.user_follows ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view all follows"
ON public.user_follows FOR SELECT
USING (true);

CREATE POLICY "Users can create own follows"
ON public.user_follows FOR INSERT
WITH CHECK (auth.uid() = follower_id);

CREATE POLICY "Users can delete own follows"
ON public.user_follows FOR DELETE
USING (auth.uid() = follower_id);

-- Course wishlists
CREATE TABLE IF NOT EXISTS public.course_wishlists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  course_id uuid REFERENCES public.courses(id) ON DELETE CASCADE NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  UNIQUE(user_id, course_id)
);

ALTER TABLE public.course_wishlists ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own wishlists"
ON public.course_wishlists FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create own wishlist items"
ON public.course_wishlists FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own wishlist items"
ON public.course_wishlists FOR DELETE
USING (auth.uid() = user_id);

-- Course discussions
CREATE TABLE IF NOT EXISTS public.course_discussions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid REFERENCES public.courses(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  content text NOT NULL,
  is_pinned boolean DEFAULT false,
  is_resolved boolean DEFAULT false,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);

ALTER TABLE public.course_discussions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view discussions"
ON public.course_discussions FOR SELECT
USING (true);

CREATE POLICY "Authenticated users can create discussions"
ON public.course_discussions FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own discussions"
ON public.course_discussions FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own discussions"
ON public.course_discussions FOR DELETE
USING (auth.uid() = user_id);

-- Discussion replies
CREATE TABLE IF NOT EXISTS public.discussion_replies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  discussion_id uuid REFERENCES public.course_discussions(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  content text NOT NULL,
  is_solution boolean DEFAULT false,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);

ALTER TABLE public.discussion_replies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view replies"
ON public.discussion_replies FOR SELECT
USING (true);

CREATE POLICY "Authenticated users can create replies"
ON public.discussion_replies FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own replies"
ON public.discussion_replies FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own replies"
ON public.discussion_replies FOR DELETE
USING (auth.uid() = user_id);

-- Direct messages
CREATE TABLE IF NOT EXISTS public.direct_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  receiver_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  content text NOT NULL,
  is_read boolean DEFAULT false,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);

ALTER TABLE public.direct_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own messages"
ON public.direct_messages FOR SELECT
USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

CREATE POLICY "Users can send messages"
ON public.direct_messages FOR INSERT
WITH CHECK (auth.uid() = sender_id);

CREATE POLICY "Receivers can update read status"
ON public.direct_messages FOR UPDATE
USING (auth.uid() = receiver_id);

-- Activity feed
CREATE TABLE IF NOT EXISTS public.user_activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  activity_type text NOT NULL CHECK (activity_type IN ('enrollment', 'completion', 'certificate', 'review', 'follow')),
  course_id uuid REFERENCES public.courses(id) ON DELETE CASCADE,
  target_user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);

ALTER TABLE public.user_activities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view activities from people they follow"
ON public.user_activities FOR SELECT
USING (
  auth.uid() = user_id OR
  EXISTS (
    SELECT 1 FROM public.user_follows
    WHERE follower_id = auth.uid() AND following_id = user_activities.user_id
  )
);

-- Study groups
CREATE TABLE IF NOT EXISTS public.study_groups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  course_id uuid REFERENCES public.courses(id) ON DELETE CASCADE,
  creator_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  is_private boolean DEFAULT false,
  max_members integer DEFAULT 20,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);

ALTER TABLE public.study_groups ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view public groups"
ON public.study_groups FOR SELECT
USING (NOT is_private OR creator_id = auth.uid());

CREATE POLICY "Authenticated users can create groups"
ON public.study_groups FOR INSERT
WITH CHECK (auth.uid() = creator_id);

CREATE POLICY "Creators can update own groups"
ON public.study_groups FOR UPDATE
USING (auth.uid() = creator_id);

CREATE POLICY "Creators can delete own groups"
ON public.study_groups FOR DELETE
USING (auth.uid() = creator_id);

-- Study group members
CREATE TABLE IF NOT EXISTS public.study_group_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id uuid REFERENCES public.study_groups(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  role text DEFAULT 'member' CHECK (role IN ('admin', 'member')),
  joined_at timestamp with time zone DEFAULT now() NOT NULL,
  UNIQUE(group_id, user_id)
);

ALTER TABLE public.study_group_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view group members"
ON public.study_group_members FOR SELECT
USING (true);

CREATE POLICY "Users can join groups"
ON public.study_group_members FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can leave groups"
ON public.study_group_members FOR DELETE
USING (auth.uid() = user_id);

-- Lesson comments
CREATE TABLE IF NOT EXISTS public.lesson_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id uuid REFERENCES public.course_lessons(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  content text NOT NULL,
  parent_id uuid REFERENCES public.lesson_comments(id) ON DELETE CASCADE,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);

ALTER TABLE public.lesson_comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view comments"
ON public.lesson_comments FOR SELECT
USING (true);

CREATE POLICY "Authenticated users can create comments"
ON public.lesson_comments FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own comments"
ON public.lesson_comments FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own comments"
ON public.lesson_comments FOR DELETE
USING (auth.uid() = user_id);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_user_follows_follower ON public.user_follows(follower_id);
CREATE INDEX IF NOT EXISTS idx_user_follows_following ON public.user_follows(following_id);
CREATE INDEX IF NOT EXISTS idx_course_wishlists_user ON public.course_wishlists(user_id);
CREATE INDEX IF NOT EXISTS idx_course_discussions_course ON public.course_discussions(course_id);
CREATE INDEX IF NOT EXISTS idx_discussion_replies_discussion ON public.discussion_replies(discussion_id);
CREATE INDEX IF NOT EXISTS idx_direct_messages_sender ON public.direct_messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_direct_messages_receiver ON public.direct_messages(receiver_id);
CREATE INDEX IF NOT EXISTS idx_user_activities_user ON public.user_activities(user_id);
CREATE INDEX IF NOT EXISTS idx_user_activities_created ON public.user_activities(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_lesson_comments_lesson ON public.lesson_comments(lesson_id);

-- Update profiles RLS to allow public viewing of profiles
DROP POLICY IF EXISTS "Users can view all profiles" ON public.profiles;

CREATE POLICY "Anyone can view public profile info"
ON public.profiles FOR SELECT
USING (true);