import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { BookOpen, Award, Star, UserPlus } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

const ActivityFeed = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.id) {
      fetchActivities();
    }
  }, [user?.id]);

  const fetchActivities = async () => {
    if (!user?.id) return;

    try {
      // Get users that the current user follows
      const { data: followingData } = await supabase
        .from("user_follows")
        .select("following_id")
        .eq("follower_id", user.id);

      const followingIds = followingData?.map((f) => f.following_id) || [];
      followingIds.push(user.id); // Include own activities

      // Fetch activities from followed users
      const { data, error } = await supabase
        .from("user_activities")
        .select(`
          *,
          profiles(full_name, avatar_url),
          courses(title),
          target_profiles:profiles!user_activities_target_user_id_fkey(full_name)
        `)
        .in("user_id", followingIds)
        .order("created_at", { ascending: false })
        .limit(50);

      if (error) throw error;
      setActivities(data || []);
    } catch (error: any) {
      toast({
        title: "Error loading activity feed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "enrollment":
        return <BookOpen className="h-5 w-5 text-blue-500" />;
      case "completion":
        return <BookOpen className="h-5 w-5 text-green-500" />;
      case "certificate":
        return <Award className="h-5 w-5 text-yellow-500" />;
      case "review":
        return <Star className="h-5 w-5 text-orange-500" />;
      case "follow":
        return <UserPlus className="h-5 w-5 text-purple-500" />;
      default:
        return <BookOpen className="h-5 w-5" />;
    }
  };

  const getActivityText = (activity: any) => {
    const userName = activity.profiles?.full_name || "Someone";
    const courseName = activity.courses?.title;
    const targetName = activity.target_profiles?.full_name;

    switch (activity.activity_type) {
      case "enrollment":
        return `${userName} enrolled in ${courseName}`;
      case "completion":
        return `${userName} completed ${courseName}`;
      case "certificate":
        return `${userName} earned a certificate for ${courseName}`;
      case "review":
        return `${userName} reviewed ${courseName}`;
      case "follow":
        return `${userName} started following ${targetName}`;
      default:
        return `${userName} performed an activity`;
    }
  };

  const handleActivityClick = (activity: any) => {
    if (activity.course_id) {
      navigate(`/course/${activity.course_id}`);
    } else if (activity.target_user_id) {
      navigate(`/profile/${activity.target_user_id}`);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <p className="text-center">Please log in to view activity feed</p>
        </div>
        <Footer />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <p className="text-center">Loading activity feed...</p>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <h1 className="text-3xl font-bold mb-6">Activity Feed</h1>

        {activities.length > 0 ? (
          <div className="space-y-4">
            {activities.map((activity) => (
              <Card
                key={activity.id}
                className="cursor-pointer hover:shadow-lg transition-shadow"
                onClick={() => handleActivityClick(activity)}
              >
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <Avatar>
                      <AvatarImage src={activity.profiles?.avatar_url} />
                      <AvatarFallback>
                        {activity.profiles?.full_name?.charAt(0) || "U"}
                      </AvatarFallback>
                    </Avatar>

                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        {getActivityIcon(activity.activity_type)}
                        <p className="font-medium">{getActivityText(activity)}</p>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {formatDistanceToNow(new Date(activity.created_at), { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <h3 className="text-xl font-semibold mb-2">No activity yet</h3>
              <p className="text-muted-foreground">
                Follow users to see their learning activities here
              </p>
            </CardContent>
          </Card>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default ActivityFeed;