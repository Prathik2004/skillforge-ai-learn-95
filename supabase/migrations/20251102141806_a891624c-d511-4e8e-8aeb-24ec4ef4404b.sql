-- Fix the infinite recursion issue in user_roles RLS policies
DROP POLICY IF EXISTS "Only admins can manage roles" ON public.user_roles;

-- Recreate the admin policy using the has_role function (which has SECURITY DEFINER)
CREATE POLICY "Only admins can manage roles"
ON public.user_roles
FOR ALL
USING (public.has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));