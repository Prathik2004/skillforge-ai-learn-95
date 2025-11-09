import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { MapPin, Link as LinkIcon, Linkedin, Twitter, Users, BookOpen, Award, MessageCircle, Edit } from "lucide-react";
import ProfileEditDialog from "@/components/ProfileEditDialog";
import FollowButton from "@/components/FollowButton";

const Profile = () => {
  const { userId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [profile, setProfile] = useState<any>(null);
  const [stats, setStats] = useState({ followers: 0, following: 0, courses: 0, certificates: 0 });
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [certificates, setCertificates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editDialogOpen, setEditDialogOpen] = useState(false);

  const isOwnProfile = user?.id === userId;

  useEffect(() => {
    if (!userId) return;
    fetchProfileData();
  }, [userId]);

  const fetchProfileData = async () => {
    try {
      setLoading(true);

      // Fetch profile
      const { data: profileData, error: profileError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();

      if (profileError) throw profileError;
      setProfile(profileData);

      // Fetch stats
      const [followersRes, followingRes, coursesRes, certsRes] = await Promise.all([
        supabase.from("user_follows").select("*", { count: "exact", head: true }).eq("following_id", userId),
        supabase.from("user_follows").select("*", { count: "exact", head: true }).eq("follower_id", userId),
        supabase.from("enrollments").select("*", { count: "exact", head: true }).eq("user_id", userId),
        supabase.from("certificates").select("*", { count: "exact", head: true }).eq("user_id", userId),
      ]);

      setStats({
        followers: followersRes.count || 0,
        following: followingRes.count || 0,
        courses: coursesRes.count || 0,
        certificates: certsRes.count || 0,
      });

      // Fetch enrollments if showing courses
      if (profileData?.show_courses || isOwnProfile) {
        const { data: enrollmentsData } = await supabase
          .from("enrollments")
          .select("*, courses(*)")
          .eq("user_id", userId)
          .order("enrolled_at", { ascending: false });

        setEnrollments(enrollmentsData || []);
      }

      // Fetch certificates if showing achievements
      if (profileData?.show_achievements || isOwnProfile) {
        const { data: certsData } = await supabase
          .from("certificates")
          .select("*, courses(title)")
          .eq("user_id", userId)
          .order("issued_at", { ascending: false });

        setCertificates(certsData || []);
      }
    } catch (error: any) {
      toast({
        title: "Error loading profile",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleMessageClick = () => {
    navigate(`/messages/${userId}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <p className="text-center">Loading profile...</p>
        </div>
        <Footer />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <p className="text-center">Profile not found</p>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <Card className="mb-8">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-6">
              <Avatar className="h-32 w-32">
                <AvatarImage src={profile.avatar_url} />
                <AvatarFallback className="text-2xl">
                  {profile.full_name?.charAt(0) || "U"}
                </AvatarFallback>
              </Avatar>

              <div className="flex-1">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h1 className="text-3xl font-bold mb-2">{profile.full_name}</h1>
                    {profile.bio && <p className="text-muted-foreground mb-4">{profile.bio}</p>}
                    
                    <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                      {profile.location && (
                        <span className="flex items-center gap-1">
                          <MapPin className="h-4 w-4" />
                          {profile.location}
                        </span>
                      )}
                      {profile.website && (
                        <a href={profile.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-primary">
                          <LinkIcon className="h-4 w-4" />
                          Website
                        </a>
                      )}
                      {profile.linkedin_url && (
                        <a href={profile.linkedin_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-primary">
                          <Linkedin className="h-4 w-4" />
                          LinkedIn
                        </a>
                      )}
                      {profile.twitter_url && (
                        <a href={profile.twitter_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-primary">
                          <Twitter className="h-4 w-4" />
                          Twitter
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    {isOwnProfile ? (
                      <Button onClick={() => setEditDialogOpen(true)}>
                        <Edit className="h-4 w-4 mr-2" />
                        Edit Profile
                      </Button>
                    ) : (
                      <>
                        <FollowButton targetUserId={userId!} />
                        <Button variant="outline" onClick={handleMessageClick}>
                          <MessageCircle className="h-4 w-4 mr-2" />
                          Message
                        </Button>
                      </>
                    )}
                  </div>
                </div>

                {profile.skills && profile.skills.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-4">
                    {profile.skills.map((skill: string) => (
                      <Badge key={skill} variant="secondary">{skill}</Badge>
                    ))}
                  </div>
                )}

                <div className="flex gap-6 text-sm">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    <span><strong>{stats.followers}</strong> Followers</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    <span><strong>{stats.following}</strong> Following</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4" />
                    <span><strong>{stats.courses}</strong> Courses</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Award className="h-4 w-4" />
                    <span><strong>{stats.certificates}</strong> Certificates</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="courses" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="courses">Courses</TabsTrigger>
            <TabsTrigger value="certificates">Certificates</TabsTrigger>
          </TabsList>

          <TabsContent value="courses" className="space-y-4">
            {(profile.show_courses || isOwnProfile) ? (
              enrollments.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {enrollments.map((enrollment) => (
                    <Card key={enrollment.id} className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => navigate(`/course/${enrollment.courses.id}`)}>
                      <CardHeader>
                        <CardTitle className="text-lg">{enrollment.courses.title}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          <p className="text-sm text-muted-foreground">Progress: {enrollment.progress}%</p>
                          <div className="w-full bg-secondary rounded-full h-2">
                            <div className="bg-primary h-2 rounded-full" style={{ width: `${enrollment.progress}%` }} />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-8">No courses yet</p>
              )
            ) : (
              <p className="text-center text-muted-foreground py-8">Course history is private</p>
            )}
          </TabsContent>

          <TabsContent value="certificates" className="space-y-4">
            {(profile.show_achievements || isOwnProfile) ? (
              certificates.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2">
                  {certificates.map((cert) => (
                    <Card key={cert.id}>
                      <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                          <Award className="h-5 w-5 text-primary" />
                          {cert.courses.title}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground">
                          Certificate #{cert.certificate_number}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Issued: {new Date(cert.issued_at).toLocaleDateString()}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-8">No certificates yet</p>
              )
            ) : (
              <p className="text-center text-muted-foreground py-8">Achievements are private</p>
            )}
          </TabsContent>
        </Tabs>
      </div>
      <Footer />
      
      {isOwnProfile && (
        <ProfileEditDialog
          open={editDialogOpen}
          onOpenChange={setEditDialogOpen}
          profile={profile}
          onUpdate={fetchProfileData}
        />
      )}
    </div>
  );
};

export default Profile;