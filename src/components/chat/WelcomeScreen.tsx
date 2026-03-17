import { BarChart3, TrendingUp, Globe, ShoppingBag, Users, Calendar, Sparkles } from "lucide-react";

const EXAMPLE_QUESTIONS = [
  {
    icon: TrendingUp,
    question: "Why did revenue drop in March?",
  },
  {
    icon: BarChart3,
    question: "Show the top performing product categories.",
  },
  {
    icon: Globe,
    question: "Compare sales between North and South regions.",
  },
  {
    icon: Calendar,
    question: "What trends do you see in the last 12 months?",
  },
  {
    icon: Users,
    question: "Which customers generate the most revenue?",
  },
  {
    icon: ShoppingBag,
    question: "Show monthly revenue trends.",
  },
];

interface WelcomeScreenProps {
  onSelectQuestion: (question: string) => void;
}

export function WelcomeScreen({ onSelectQuestion }: WelcomeScreenProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-12">
      {/* Hero */}
      <div className="mb-10 text-center max-w-2xl">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
          <Sparkles className="h-7 w-7 text-primary" />
        </div>
        <h1 className="mb-3 text-3xl font-bold tracking-tight text-foreground">
          AI Insight Analyst
        </h1>
        <p className="mb-4 text-base text-muted-foreground leading-relaxed">
          Ask questions about your business data and get instant insights, charts, and explanations powered by AI.
        </p>
        <p className="text-sm text-muted-foreground/80 leading-relaxed max-w-lg mx-auto">
          This AI agent analyzes sales, customers, products, and regional performance to help identify trends, anomalies, and business insights.
        </p>
      </div>

      {/* Example prompts */}
      <div className="w-full max-w-2xl">
        <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-muted-foreground text-center">
          Try asking
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          {EXAMPLE_QUESTIONS.map((eq) => (
            <button
              key={eq.question}
              onClick={() => onSelectQuestion(eq.question)}
              className="group flex items-center gap-3 rounded-xl border border-border bg-card p-4 text-left transition-all duration-200 hover:border-primary/40 hover:shadow-lg hover:-translate-y-0.5"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors duration-200 group-hover:bg-primary group-hover:text-primary-foreground">
                <eq.icon className="h-4 w-4" />
              </div>
              <span className="text-sm text-foreground leading-snug">{eq.question}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
