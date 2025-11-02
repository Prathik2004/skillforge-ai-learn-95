import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { CheckCircle2, XCircle, Award } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

interface Question {
  id: string;
  question: string;
  options: string[];
  correct_answer: string;
  order_index: number;
}

interface Quiz {
  id: string;
  title: string;
  description: string;
  passing_score: number;
}

interface QuizPlayerProps {
  courseId: string;
  onComplete?: (passed: boolean) => void;
}

export const QuizPlayer = ({ courseId, onComplete }: QuizPlayerProps) => {
  const { user } = useAuth();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchQuiz();
  }, [courseId]);

  const fetchQuiz = async () => {
    const { data: quizData } = await supabase
      .from("quizzes")
      .select("*")
      .eq("course_id", courseId)
      .single();

    if (!quizData) {
      setLoading(false);
      return;
    }

    setQuiz(quizData);

    const { data: questionsData } = await supabase
      .from("quiz_questions")
      .select("*")
      .eq("quiz_id", quizData.id)
      .order("order_index");

    const formattedQuestions = (questionsData || []).map(q => ({
      ...q,
      options: Array.isArray(q.options) ? q.options : JSON.parse(q.options as string)
    }));

    setQuestions(formattedQuestions as Question[]);
    setLoading(false);
  };

  const handleAnswerSelect = (answer: string) => {
    setAnswers({
      ...answers,
      [questions[currentQuestionIndex].id]: answer,
    });
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleSubmit = async () => {
    let correctAnswers = 0;
    questions.forEach((q) => {
      if (answers[q.id] === q.correct_answer) {
        correctAnswers++;
      }
    });

    const finalScore = Math.round((correctAnswers / questions.length) * 100);
    setScore(finalScore);
    setShowResults(true);

    const passed = finalScore >= (quiz?.passing_score || 70);

    if (user && quiz) {
      await supabase.from("quiz_attempts").insert({
        user_id: user.id,
        quiz_id: quiz.id,
        score: finalScore,
        total_questions: questions.length,
        passed,
        answers,
      });
    }

    if (passed) {
      toast.success("Congratulations! You passed the quiz!");
    } else {
      toast.error("You didn't pass. Try again!");
    }

    onComplete?.(passed);
  };

  if (loading) {
    return <div className="text-center py-8">Loading quiz...</div>;
  }

  if (!quiz || questions.length === 0) {
    return (
      <Card className="p-6 text-center">
        <p className="text-muted-foreground">No quiz available for this course yet.</p>
      </Card>
    );
  }

  if (showResults) {
    const passed = score >= quiz.passing_score;
    return (
      <Card className="p-8 text-center">
        <div className="mb-6">
          {passed ? (
            <Award className="h-16 w-16 text-success mx-auto mb-4" />
          ) : (
            <XCircle className="h-16 w-16 text-destructive mx-auto mb-4" />
          )}
          <h2 className="text-3xl font-bold mb-2">
            {passed ? "Congratulations!" : "Keep Learning"}
          </h2>
          <p className="text-xl text-muted-foreground mb-4">Your Score: {score}%</p>
          <p className="text-muted-foreground">
            Passing Score: {quiz.passing_score}%
          </p>
        </div>
        <div className="space-y-4 max-w-md mx-auto">
          {questions.map((q, idx) => {
            const userAnswer = answers[q.id];
            const isCorrect = userAnswer === q.correct_answer;
            return (
              <div
                key={q.id}
                className="text-left p-4 rounded-lg border bg-card"
              >
                <div className="flex items-start gap-2">
                  {isCorrect ? (
                    <CheckCircle2 className="h-5 w-5 text-success mt-0.5 flex-shrink-0" />
                  ) : (
                    <XCircle className="h-5 w-5 text-destructive mt-0.5 flex-shrink-0" />
                  )}
                  <div className="flex-1">
                    <p className="font-medium mb-1">Question {idx + 1}</p>
                    <p className="text-sm text-muted-foreground">{q.question}</p>
                    {!isCorrect && (
                      <p className="text-sm mt-2">
                        <span className="text-destructive">Your answer: {userAnswer}</span>
                        <br />
                        <span className="text-success">Correct: {q.correct_answer}</span>
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <Button onClick={() => window.location.reload()} className="mt-6">
          Retake Quiz
        </Button>
      </Card>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  return (
    <Card className="p-6">
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-lg font-semibold">{quiz.title}</h3>
          <span className="text-sm text-muted-foreground">
            Question {currentQuestionIndex + 1} of {questions.length}
          </span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      <div className="mb-8">
        <h4 className="text-xl font-semibold mb-4">{currentQuestion.question}</h4>
        <RadioGroup
          value={answers[currentQuestion.id] || ""}
          onValueChange={handleAnswerSelect}
        >
          {currentQuestion.options.map((option, idx) => (
            <div key={idx} className="flex items-center space-x-2 mb-3">
              <RadioGroupItem value={option} id={`option-${idx}`} />
              <Label
                htmlFor={`option-${idx}`}
                className="cursor-pointer flex-1 p-3 rounded-lg border hover:bg-muted/50 transition-colors"
              >
                {option}
              </Label>
            </div>
          ))}
        </RadioGroup>
      </div>

      <div className="flex justify-between">
        <Button
          onClick={handlePrevious}
          variant="outline"
          disabled={currentQuestionIndex === 0}
        >
          Previous
        </Button>
        {currentQuestionIndex === questions.length - 1 ? (
          <Button
            onClick={handleSubmit}
            disabled={Object.keys(answers).length !== questions.length}
          >
            Submit Quiz
          </Button>
        ) : (
          <Button onClick={handleNext}>Next</Button>
        )}
      </div>
    </Card>
  );
};
