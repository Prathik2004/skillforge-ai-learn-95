import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Award, Download } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

interface CertificateProps {
  courseId: string;
  courseTitle: string;
}

interface CertificateData {
  id: string;
  certificate_number: string;
  issued_at: string;
}

export const Certificate = ({ courseId, courseTitle }: CertificateProps) => {
  const { user } = useAuth();
  const [certificate, setCertificate] = useState<CertificateData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCertificate();
  }, [courseId, user]);

  const fetchCertificate = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    const { data } = await supabase
      .from("certificates")
      .select("*")
      .eq("user_id", user.id)
      .eq("course_id", courseId)
      .maybeSingle();

    setCertificate(data);
    setLoading(false);
  };

  const generateCertificate = async () => {
    if (!user) return;

    // Check if course is completed (at least 90% progress)
    const { data: enrollment } = await supabase
      .from("enrollments")
      .select("progress")
      .eq("user_id", user.id)
      .eq("course_id", courseId)
      .maybeSingle();

    if (!enrollment || enrollment.progress < 90) {
      alert("Complete at least 90% of the course to earn your certificate!");
      return;
    }

    // Generate certificate number
    const { data: certData } = await supabase.rpc("generate_certificate_number");
    
    const { data, error } = await supabase
      .from("certificates")
      .insert({
        user_id: user.id,
        course_id: courseId,
        certificate_number: certData,
      })
      .select()
      .single();

    if (!error && data) {
      setCertificate(data);
    }
  };

  const downloadCertificate = () => {
    if (!certificate || !user) return;

    // Create a simple certificate HTML
    const certificateHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body {
            font-family: 'Georgia', serif;
            text-align: center;
            padding: 50px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          }
          .certificate {
            background: white;
            padding: 60px;
            border-radius: 10px;
            box-shadow: 0 10px 40px rgba(0,0,0,0.3);
            max-width: 800px;
            margin: 0 auto;
          }
          h1 { color: #667eea; font-size: 48px; margin-bottom: 20px; }
          h2 { font-size: 32px; margin: 20px 0; }
          .details { margin: 30px 0; color: #666; }
          .number { margin-top: 40px; font-size: 14px; color: #999; }
        </style>
      </head>
      <body>
        <div class="certificate">
          <h1>🎓 Certificate of Completion</h1>
          <p class="details">This is to certify that</p>
          <h2>${user.email}</h2>
          <p class="details">has successfully completed</p>
          <h2>${courseTitle}</h2>
          <p class="details">Issued on ${new Date(certificate.issued_at).toLocaleDateString()}</p>
          <p class="number">Certificate No: ${certificate.certificate_number}</p>
        </div>
      </body>
      </html>
    `;

    const blob = new Blob([certificateHTML], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `certificate-${certificate.certificate_number}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return <div>Loading certificate...</div>;
  }

  if (!certificate) {
    return (
      <Card className="p-8 text-center">
        <Award className="h-16 w-16 mx-auto mb-4 text-primary" />
        <h3 className="text-xl font-bold mb-2">Earn Your Certificate</h3>
        <p className="text-muted-foreground mb-6">
          Complete at least 90% of the course to earn your certificate of completion.
        </p>
        <Button onClick={generateCertificate}>Check Eligibility</Button>
      </Card>
    );
  }

  return (
    <Card className="p-8 text-center">
      <Award className="h-16 w-16 mx-auto mb-4 text-success" />
      <h3 className="text-xl font-bold mb-2">Certificate Earned!</h3>
      <p className="text-muted-foreground mb-2">
        Congratulations on completing this course!
      </p>
      <p className="text-sm text-muted-foreground mb-6">
        Certificate No: {certificate.certificate_number}
      </p>
      <Button onClick={downloadCertificate}>
        <Download className="mr-2 h-4 w-4" />
        Download Certificate
      </Button>
    </Card>
  );
};
