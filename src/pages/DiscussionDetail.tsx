import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle, MessageSquare } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

const DiscussionDetail = () => {
  const { discussionId } = useParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const [discussion, setDiscussion] = useState<any>(null);
  const [replies, setReplies] = useState<any[]>([]);
  const [newReply, setNewReply] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (discussionId) {
      fetchData();
    }
  }, [discussionId]);

  const fetchData = async () => {
    try {
      setLoading(true);

      const [discussionRes, repliesRes] = await Promise.all([
        supabase
          .from("course_discussions")
          .select("*, profiles(full_name, avatar_url), courses(title)")
          .eq("id", discussionId)
          .single(),
        supabase
          .from("discussion_replies")
          .select("*, profiles(full_name, avatar_url)")
          .eq("discussion_id", discussionId)
          .order("created_at", { ascending: true }),
      ]);

      if (discussionRes.error) throw discussionRes.error;
      if (repliesRes.error) throw repliesRes.error;

      setDiscussion(discussionRes.data);
      setReplies(repliesRes.data || []);
    } catch (error: any) {
      toast({
        title: "Error loading discussion",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePostReply = async () => {
    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please log in to reply",
        variant: "destructive",
      });
      return;
    }

    if (!newReply.trim()) {
      toast({
        title: "Empty reply",
        description: "Please enter a reply",
        variant: "destructive",
      });
      return;
    }

    try {
      const { error } = await supabase.from("discussion_replies").insert({
        discussion_id: discussionId,
        user_id: user.id,
        content: newReply,
      });

      if (error) throw error;

      toast({
        title: "Reply posted",
      });

      setNewReply("");
      fetchData();
    } catch (error: any) {
      toast({
        title: "Error posting reply",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <p className="text-center">Loading...</p>
        </div>
        <Footer />
      </div>
    );
  }

  if (!discussion) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <p className="text-center">Discussion not found</p>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h1 className="text-3xl font-bold mb-2">{discussion.title}</h1>
                <p className="text-sm text-muted-foreground mb-4">
                  in {discussion.courses?.title}
                </p>
              </div>
              {discussion.is_resolved && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  <CheckCircle className="h-3 w-3" />
                  Resolved
                </Badge>
              )}
            </div>

            <div className="flex items-center gap-3">
              <Avatar>
                <AvatarImage src={discussion.profiles?.avatar_url} />
                <AvatarFallback>
                  {discussion.profiles?.full_name?.charAt(0) || "U"}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium">{discussion.profiles?.full_name || "Anonymous"}</p>
                <p className="text-sm text-muted-foreground">
                  {formatDistanceToNow(new Date(discussion.created_at), { addSuffix: true })}
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap">{discussion.content}</p>
          </CardContent>
        </Card>

        <div className="space-y-4 mb-6">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            {replies.length} {replies.length === 1 ? "Reply" : "Replies"}
          </h2>

          {replies.map((reply) => (
            <Card key={reply.id}>
              <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarImage src={reply.profiles?.avatar_url} />
                    <AvatarFallback>
                      {reply.profiles?.full_name?.charAt(0) || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="font-medium">{reply.profiles?.full_name || "Anonymous"}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatDistanceToNow(new Date(reply.created_at), { addSuffix: true })}
                    </p>
                  </div>
                  {reply.is_solution && (
                    <Badge variant="secondary">Solution</Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap">{reply.content}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader>
            <h3 className="font-semibold">Your Reply</h3>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              placeholder="Write your reply..."
              value={newReply}
              onChange={(e) => setNewReply(e.target.value)}
              rows={6}
            />
            <Button onClick={handlePostReply} className="w-full">
              Post Reply
            </Button>
          </CardContent>
        </Card>
      </div>
      <Footer />
    </div>
  );
};

export default DiscussionDetail;