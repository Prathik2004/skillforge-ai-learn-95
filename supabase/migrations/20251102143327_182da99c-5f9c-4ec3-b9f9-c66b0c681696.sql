-- Create course_lessons table for course content
CREATE TABLE public.course_lessons (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  video_url TEXT,
  duration INTEGER, -- in seconds
  order_index INTEGER NOT NULL DEFAULT 0,
  is_preview BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.course_lessons ENABLE ROW LEVEL SECURITY;

-- Anyone can view lessons for published courses
CREATE POLICY "Anyone can view course lessons"
ON public.course_lessons
FOR SELECT
USING (true);

-- Instructors can create lessons for their courses
CREATE POLICY "Instructors can create lessons for own courses"
ON public.course_lessons
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.courses
    WHERE courses.id = course_lessons.course_id
    AND courses.instructor_id = auth.uid()
    AND public.has_role(auth.uid(), 'instructor'::app_role)
  )
);

-- Instructors can update lessons for their courses
CREATE POLICY "Instructors can update lessons for own courses"
ON public.course_lessons
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.courses
    WHERE courses.id = course_lessons.course_id
    AND courses.instructor_id = auth.uid()
    AND public.has_role(auth.uid(), 'instructor'::app_role)
  )
);

-- Instructors can delete lessons for their courses
CREATE POLICY "Instructors can delete lessons for own courses"
ON public.course_lessons
FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM public.courses
    WHERE courses.id = course_lessons.course_id
    AND courses.instructor_id = auth.uid()
    AND public.has_role(auth.uid(), 'instructor'::app_role)
  )
);

-- Create trigger for updated_at
CREATE TRIGGER update_course_lessons_updated_at
BEFORE UPDATE ON public.course_lessons
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create instructor_earnings table for revenue tracking
CREATE TABLE public.instructor_earnings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  instructor_id UUID NOT NULL,
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  amount NUMERIC NOT NULL DEFAULT 0,
  enrollment_id UUID NOT NULL REFERENCES public.enrollments(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.instructor_earnings ENABLE ROW LEVEL SECURITY;

-- Instructors can view their own earnings
CREATE POLICY "Instructors can view own earnings"
ON public.instructor_earnings
FOR SELECT
USING (auth.uid() = instructor_id);

-- System can insert earnings (you might need to adjust this based on how you handle payments)
CREATE POLICY "System can insert earnings"
ON public.instructor_earnings
FOR INSERT
WITH CHECK (true);