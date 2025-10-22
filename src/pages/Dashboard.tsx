import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { User } from "@supabase/supabase-js";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import QuizSection from "@/components/dashboard/QuizSection";
import FlashcardsSection from "@/components/dashboard/FlashcardsSection";
import StudyPlansSection from "@/components/dashboard/StudyPlansSection";
import ChatbotSection from "@/components/dashboard/ChatbotSection";
import StatsOverview from "@/components/dashboard/StatsOverview";

export default function Dashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        navigate("/auth");
      } else {
        setUser(session.user);
        setLoading(false);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        navigate("/auth");
      } else {
        setUser(session.user);
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader user={user} />
      
      <main className="container mx-auto px-4 py-8 max-w-7xl">
        <StatsOverview userId={user?.id || ""} />
        
        <Tabs defaultValue="quizzes" className="mt-8">
          <TabsList className="grid w-full grid-cols-4 lg:w-auto glass-card">
            <TabsTrigger value="quizzes">AI Quizzes</TabsTrigger>
            <TabsTrigger value="flashcards">Flashcards</TabsTrigger>
            <TabsTrigger value="study-plans">Study Plans</TabsTrigger>
            <TabsTrigger value="chatbot">AI Assistant</TabsTrigger>
          </TabsList>
          
          <TabsContent value="quizzes" className="mt-6">
            <QuizSection userId={user?.id || ""} />
          </TabsContent>
          
          <TabsContent value="flashcards" className="mt-6">
            <FlashcardsSection userId={user?.id || ""} />
          </TabsContent>
          
          <TabsContent value="study-plans" className="mt-6">
            <StudyPlansSection userId={user?.id || ""} />
          </TabsContent>
          
          <TabsContent value="chatbot" className="mt-6">
            <ChatbotSection userId={user?.id || ""} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
