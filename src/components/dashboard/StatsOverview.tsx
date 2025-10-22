import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Brain, Target, Zap, TrendingUp } from "lucide-react";

interface StatsOverviewProps {
  userId: string;
}

export default function StatsOverview({ userId }: StatsOverviewProps) {
  const { data: stats } = useQuery({
    queryKey: ["user-stats", userId],
    queryFn: async () => {
      const [attemptsRes, flashcardsRes, quizzesRes] = await Promise.all([
        supabase
          .from("quiz_attempts")
          .select("*", { count: "exact" })
          .eq("user_id", userId),
        supabase
          .from("flashcards")
          .select("*", { count: "exact" })
          .eq("user_id", userId),
        supabase
          .from("quizzes")
          .select("*", { count: "exact" })
          .eq("user_id", userId),
      ]);

      const totalAttempts = attemptsRes.count || 0;
      const totalFlashcards = flashcardsRes.count || 0;
      const totalQuizzes = quizzesRes.count || 0;

      const avgScore = attemptsRes.data?.length
        ? Math.round(
            attemptsRes.data.reduce(
              (acc, curr) => acc + (curr.score / curr.total_questions) * 100,
              0
            ) / attemptsRes.data.length
          )
        : 0;

      return {
        totalAttempts,
        avgScore,
        totalFlashcards,
        totalQuizzes,
      };
    },
  });

  const statCards = [
    {
      title: "Quizzes Taken",
      value: stats?.totalAttempts || 0,
      icon: Target,
      gradient: "from-primary to-primary/60",
    },
    {
      title: "Average Score",
      value: `${stats?.avgScore || 0}%`,
      icon: TrendingUp,
      gradient: "from-secondary to-secondary/60",
    },
    {
      title: "Flashcards",
      value: stats?.totalFlashcards || 0,
      icon: Brain,
      gradient: "from-primary to-secondary",
    },
    {
      title: "AI Quizzes",
      value: stats?.totalQuizzes || 0,
      icon: Zap,
      gradient: "from-secondary to-primary",
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {statCards.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <Card key={index} className="glass-card border-border/50 overflow-hidden group hover:glow-primary transition-all">
            <div className={`h-1 bg-gradient-to-r ${stat.gradient}`} />
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground font-medium">
                    {stat.title}
                  </p>
                  <p className="text-3xl font-bold text-foreground mt-2">
                    {stat.value}
                  </p>
                </div>
                <div className={`p-3 rounded-xl bg-gradient-to-br ${stat.gradient} group-hover:scale-110 transition-transform`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
