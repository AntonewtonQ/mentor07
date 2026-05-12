"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  BellRing,
  BookOpen,
  BriefcaseBusiness,
  CalendarClock,
  ChartCandlestick,
  CircleDollarSign,
  Landmark,
  LineChart,
  PiggyBank,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  WalletCards,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type RiskProfile = "seguro" | "equilibrado" | "crescimento";
type Priority = "reserva" | "dividas" | "investir";

const currencyFormatter = new Intl.NumberFormat("pt-AO", {
  style: "currency",
  currency: "AOA",
  maximumFractionDigits: 0,
});

const riskProfiles: Record<
  RiskProfile,
  {
    label: string;
    icon: typeof ShieldCheck;
    tone: string;
    description: string;
    shift: Partial<Record<PlanKey, number>>;
  }
> = {
  seguro: {
    label: "Seguro",
    icon: ShieldCheck,
    tone: "text-emerald-700 bg-emerald-50 ring-emerald-200",
    description: "Mais reserva, menos volatilidade.",
    shift: { reserva: 0.1, investimento: -0.05, flexivel: -0.05 },
  },
  equilibrado: {
    label: "Equilibrado",
    icon: Target,
    tone: "text-sky-700 bg-sky-50 ring-sky-200",
    description: "Cresce sem deixar a segurança para trás.",
    shift: {},
  },
  crescimento: {
    label: "Crescimento",
    icon: TrendingUp,
    tone: "text-amber-700 bg-amber-50 ring-amber-200",
    description: "Investe mais, aceitando oscilações.",
    shift: { investimento: 0.1, reserva: -0.05, flexivel: -0.05 },
  },
};

const priorityOptions: Record<
  Priority,
  {
    label: string;
    icon: typeof PiggyBank;
    hint: string;
    shift: Partial<Record<PlanKey, number>>;
  }
> = {
  reserva: {
    label: "Reserva",
    icon: PiggyBank,
    hint: "Blindar 6 meses de despesas.",
    shift: { reserva: 0.05, flexivel: -0.05 },
  },
  dividas: {
    label: "Dívidas",
    icon: CircleDollarSign,
    hint: "Cortar juros antes de acelerar.",
    shift: { dividas: 0.08, investimento: -0.04, flexivel: -0.04 },
  },
  investir: {
    label: "Investir",
    icon: ChartCandlestick,
    hint: "Aumentar aportes com disciplina.",
    shift: { investimento: 0.06, reserva: -0.03, flexivel: -0.03 },
  },
};

type PlanKey =
  | "essenciais"
  | "reserva"
  | "investimento"
  | "dividas"
  | "educacao"
  | "flexivel";

const basePlan: Record<PlanKey, number> = {
  essenciais: 0.5,
  reserva: 0.15,
  investimento: 0.1,
  dividas: 0.1,
  educacao: 0.05,
  flexivel: 0.1,
};

const planMeta: Record<
  PlanKey,
  { label: string; plain: string; indicator: string; icon: typeof Banknote }
> = {
  essenciais: {
    label: "Essenciais",
    plain: "Casa, alimentação, transporte e saúde.",
    indicator: "[&_[data-slot=progress-indicator]]:bg-slate-700",
    icon: WalletCards,
  },
  reserva: {
    label: "Reserva",
    plain: "Dinheiro parado para emergências reais.",
    indicator: "[&_[data-slot=progress-indicator]]:bg-emerald-600",
    icon: PiggyBank,
  },
  investimento: {
    label: "Investimento",
    plain: "Aportes para fazer o dinheiro trabalhar.",
    indicator: "[&_[data-slot=progress-indicator]]:bg-sky-600",
    icon: LineChart,
  },
  dividas: {
    label: "Dívidas",
    plain: "Ataque às parcelas mais caras primeiro.",
    indicator: "[&_[data-slot=progress-indicator]]:bg-rose-600",
    icon: CircleDollarSign,
  },
  educacao: {
    label: "Educação",
    plain: "Livros, cursos e treino de mercado.",
    indicator: "[&_[data-slot=progress-indicator]]:bg-violet-600",
    icon: BookOpen,
  },
  flexivel: {
    label: "Livre",
    plain: "Lazer e escolhas sem culpa.",
    indicator: "[&_[data-slot=progress-indicator]]:bg-amber-500",
    icon: Sparkles,
  },
};

const keywords = [
  {
    word: "Inflação",
    meaning: "Quando os preços sobem e o teu dinheiro compra menos.",
    decision: "Guardar tudo parado perde força; procura rendimento acima da inflação.",
  },
  {
    word: "Juro",
    meaning: "O preço do dinheiro: bom para quem empresta, caro para quem deve.",
    decision: "Com juros altos, reduzir dívidas e renda fixa ganham prioridade.",
  },
  {
    word: "Liquidez",
    meaning: "A velocidade com que transformas um investimento em dinheiro.",
    decision: "Reserva precisa de liquidez alta; objetivos longos aceitam menos liquidez.",
  },
  {
    word: "Diversificação",
    meaning: "Não depender de uma só aposta, empresa, moeda ou setor.",
    decision: "Mistura segurança, crescimento e caixa para não quebrar num susto.",
  },
];

const marketScenarios = [
  {
    title: "Base",
    chance: "55%",
    signal: "Juros ainda relevantes",
    readable:
      "O mercado tende a premiar disciplina: renda fixa, caixa e empresas saudáveis ficam interessantes.",
    action: "Aportar aos poucos e manter reserva antes de aumentar risco.",
    tone: "border-emerald-200 bg-emerald-50 text-emerald-800",
  },
  {
    title: "Pressão",
    chance: "30%",
    signal: "Inflação ou câmbio apertando",
    readable:
      "Produtos importados e custos podem subir. Quem não tem reserva sente primeiro.",
    action: "Cortar desperdício, rever dívidas e evitar investimentos sem liquidez.",
    tone: "border-amber-200 bg-amber-50 text-amber-800",
  },
  {
    title: "Oportunidade",
    chance: "15%",
    signal: "Ativos descontados",
    readable:
      "Quedas fortes podem abrir entradas melhores, mas só para dinheiro com prazo longo.",
    action: "Comprar por etapas, com limite de perda e sem usar dinheiro de emergência.",
    tone: "border-sky-200 bg-sky-50 text-sky-800",
  },
];

const learningPath = [
  "Separar contas pessoais, reserva e investimento.",
  "Mapear todos os gastos por prioridade.",
  "Entender juros, inflação e risco antes de comprar ativos.",
  "Começar com aportes pequenos e consistentes.",
];

function formatCurrency(value: number) {
  return currencyFormatter.format(Math.max(0, Math.round(value)));
}

function buildPlan(income: number, risk: RiskProfile, priority: Priority) {
  const weights = { ...basePlan };

  for (const [key, value] of Object.entries(riskProfiles[risk].shift)) {
    weights[key as PlanKey] += value ?? 0;
  }

  for (const [key, value] of Object.entries(priorityOptions[priority].shift)) {
    weights[key as PlanKey] += value ?? 0;
  }

  return (Object.keys(weights) as PlanKey[]).map((key) => ({
    key,
    ...planMeta[key],
    percent: Math.round(weights[key] * 100),
    amount: income * weights[key],
  }));
}

export default function Home() {
  const [incomeValue, setIncomeValue] = useState("850000");
  const [risk, setRisk] = useState<RiskProfile>("equilibrado");
  const [priority, setPriority] = useState<Priority>("reserva");

  const income = Math.max(Number(incomeValue) || 0, 0);
  const plan = useMemo(() => buildPlan(income, risk, priority), [income, risk, priority]);
  const reserveAmount = plan.find((item) => item.key === "reserva")?.amount ?? 0;
  const investAmount = plan.find((item) => item.key === "investimento")?.amount ?? 0;
  const debtAmount = plan.find((item) => item.key === "dividas")?.amount ?? 0;
  const monthlyProtection = income > 0 ? Math.round((reserveAmount / income) * 100) : 0;

  return (
    <main className="min-h-screen bg-[#f6f7f2] text-foreground">
      <div className="grid min-h-screen lg:grid-cols-[272px_1fr]">
        <aside className="border-b border-neutral-200 bg-white/90 px-4 py-4 lg:border-b-0 lg:border-r lg:px-5 lg:py-6">
          <div className="flex items-center justify-between gap-4 lg:block">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-700 text-white">
                <Landmark className="size-5" />
              </div>
              <div>
                <p className="text-base font-semibold">Mentor Financeiro</p>
                <p className="text-sm text-muted-foreground">Finanças pessoais</p>
              </div>
            </div>
            <Badge variant="outline" className="rounded-md border-amber-200 bg-amber-50 text-amber-800">
              Simulado
            </Badge>
          </div>

          <nav className="mt-5 grid grid-cols-2 gap-2 text-sm lg:grid-cols-1">
            {[
              ["Painel", WalletCards],
              ["Orçamento", PiggyBank],
              ["Mentor", BookOpen],
              ["Mercado", ChartCandlestick],
            ].map(([label, Icon]) => (
              <a
                className="flex min-h-10 items-center gap-2 rounded-lg px-3 py-2 text-neutral-700 hover:bg-neutral-100"
                href={`#${String(label).toLowerCase()}`}
                key={String(label)}
              >
                <Icon className="size-4" />
                <span>{String(label)}</span>
              </a>
            ))}
          </nav>

          <Separator className="my-5 hidden lg:block" />

          <div className="hidden rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900 lg:block">
            <div className="mb-3 flex items-center gap-2 font-medium">
              <BellRing className="size-4" />
              Próximo foco
            </div>
            <p className="text-emerald-900/80">
              Reserva antes de risco: protege o teu mês e deixa o investimento mais calmo.
            </p>
          </div>
        </aside>

        <section className="px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
          <div className="mx-auto flex max-w-7xl flex-col gap-5">
            <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm font-medium text-emerald-700">Plano pessoal</p>
                <h1 className="mt-1 text-3xl font-semibold text-neutral-950 md:text-4xl">
                  Organiza o dinheiro, aprende o mercado, investe com calma.
                </h1>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button className="rounded-lg bg-emerald-700 hover:bg-emerald-800">
                  <BadgeCheck />
                  Rever plano
                </Button>
                <Button variant="outline" className="rounded-lg bg-white">
                  <CalendarClock />
                  Este mês
                </Button>
              </div>
            </header>

            <div id="painel" className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {[
                {
                  label: "Receita mensal",
                  value: formatCurrency(income),
                  detail: "Base do plano",
                  icon: Banknote,
                  tone: "bg-emerald-50 text-emerald-700",
                },
                {
                  label: "Reserva sugerida",
                  value: formatCurrency(reserveAmount),
                  detail: `${monthlyProtection}% da receita`,
                  icon: PiggyBank,
                  tone: "bg-sky-50 text-sky-700",
                },
                {
                  label: "Aporte inicial",
                  value: formatCurrency(investAmount),
                  detail: riskProfiles[risk].label,
                  icon: LineChart,
                  tone: "bg-violet-50 text-violet-700",
                },
                {
                  label: "Ataque a dívidas",
                  value: formatCurrency(debtAmount),
                  detail: priorityOptions[priority].label,
                  icon: ShieldCheck,
                  tone: "bg-amber-50 text-amber-700",
                },
              ].map((item) => (
                <Card className="rounded-lg border-0 shadow-sm ring-neutral-200" key={item.label}>
                  <CardHeader>
                    <CardAction>
                      <span className={`flex size-9 items-center justify-center rounded-lg ${item.tone}`}>
                        <item.icon className="size-4" />
                      </span>
                    </CardAction>
                    <CardDescription>{item.label}</CardDescription>
                    <CardTitle className="text-2xl font-semibold">{item.value}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">{item.detail}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Tabs defaultValue="orcamento" className="gap-4">
              <TabsList className="w-full justify-start overflow-x-auto rounded-lg bg-white p-1 shadow-sm md:w-fit">
                <TabsTrigger value="orcamento" className="min-w-28 rounded-md px-3">
                  Orçamento
                </TabsTrigger>
                <TabsTrigger value="mentor" className="min-w-28 rounded-md px-3">
                  Mentor
                </TabsTrigger>
                <TabsTrigger value="mercado" className="min-w-28 rounded-md px-3">
                  Mercado
                </TabsTrigger>
              </TabsList>

              <TabsContent value="orcamento" id="orçamento">
                <div className="grid gap-4 xl:grid-cols-[420px_1fr]">
                  <Card className="rounded-lg border-0 shadow-sm ring-neutral-200">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <WalletCards className="size-5 text-emerald-700" />
                        Distribuição de rendimento
                      </CardTitle>
                      <CardDescription>
                        Ajusta receita, perfil e prioridade para ver a divisão mensal.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-5">
                      <div className="space-y-2">
                        <Label htmlFor="income">Receita mensal em AOA</Label>
                        <Input
                          id="income"
                          inputMode="numeric"
                          min="0"
                          onChange={(event) => setIncomeValue(event.target.value)}
                          type="number"
                          value={incomeValue}
                        />
                      </div>

                      <div className="space-y-3">
                        <Label>Perfil</Label>
                        <div className="grid gap-2 sm:grid-cols-3 xl:grid-cols-1">
                          {(Object.keys(riskProfiles) as RiskProfile[]).map((key) => {
                            const profile = riskProfiles[key];
                            const Icon = profile.icon;

                            return (
                              <button
                                className={`flex min-h-16 items-start gap-3 rounded-lg border p-3 text-left transition ${
                                  risk === key
                                    ? "border-emerald-300 bg-emerald-50"
                                    : "border-neutral-200 bg-white hover:bg-neutral-50"
                                }`}
                                key={key}
                                onClick={() => setRisk(key)}
                                type="button"
                              >
                                <span className={`flex size-8 shrink-0 items-center justify-center rounded-lg ring-1 ${profile.tone}`}>
                                  <Icon className="size-4" />
                                </span>
                                <span>
                                  <span className="block font-medium">{profile.label}</span>
                                  <span className="mt-1 block text-sm text-muted-foreground">
                                    {profile.description}
                                  </span>
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="space-y-3">
                        <Label>Prioridade</Label>
                        <div className="grid gap-2 sm:grid-cols-3 xl:grid-cols-1">
                          {(Object.keys(priorityOptions) as Priority[]).map((key) => {
                            const option = priorityOptions[key];
                            const Icon = option.icon;

                            return (
                              <Button
                                className="h-auto justify-start rounded-lg px-3 py-3"
                                key={key}
                                onClick={() => setPriority(key)}
                                type="button"
                                variant={priority === key ? "default" : "outline"}
                              >
                                <Icon />
                                <span className="flex min-w-0 flex-col items-start whitespace-normal text-left">
                                  <span>{option.label}</span>
                                  <span className="text-xs font-normal opacity-75">{option.hint}</span>
                                </span>
                              </Button>
                            );
                          })}
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="rounded-lg border-0 shadow-sm ring-neutral-200">
                    <CardHeader>
                      <CardTitle>Plano mensal sugerido</CardTitle>
                      <CardDescription>
                        Percentuais simples para prioridades, poupança e investimento.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {plan.map((item) => {
                        const Icon = item.icon;

                        return (
                          <div className="rounded-lg border border-neutral-200 bg-white p-4" key={item.key}>
                            <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
                              <div className="flex items-start gap-3">
                                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-neutral-700">
                                  <Icon className="size-4" />
                                </span>
                                <div>
                                  <p className="font-medium">{item.label}</p>
                                  <p className="text-sm text-muted-foreground">{item.plain}</p>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="font-semibold">{formatCurrency(item.amount)}</p>
                                <p className="text-sm text-muted-foreground">{item.percent}%</p>
                              </div>
                            </div>
                            <Progress
                              value={item.percent}
                              className={item.indicator}
                            />
                          </div>
                        );
                      })}
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="mentor" id="mentor">
                <div className="grid gap-4 xl:grid-cols-[1fr_380px]">
                  <div className="grid gap-4 md:grid-cols-2">
                    {keywords.map((item) => (
                      <Card className="rounded-lg border-0 shadow-sm ring-neutral-200" key={item.word}>
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2">
                            <BookOpen className="size-5 text-sky-700" />
                            {item.word}
                          </CardTitle>
                          <CardDescription>{item.meaning}</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="rounded-lg bg-sky-50 p-3 text-sm text-sky-900">
                            {item.decision}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>

                  <Card className="rounded-lg border-0 shadow-sm ring-neutral-200">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <BriefcaseBusiness className="size-5 text-emerald-700" />
                        Caminho de iniciante
                      </CardTitle>
                      <CardDescription>Sequência para sair do zero com menos ansiedade.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {learningPath.map((step, index) => (
                        <div className="flex gap-3" key={step}>
                          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-sm font-semibold text-emerald-700">
                            {index + 1}
                          </span>
                          <p className="pt-1 text-sm text-neutral-700">{step}</p>
                        </div>
                      ))}
                      <Button className="w-full rounded-lg bg-emerald-700 hover:bg-emerald-800">
                        <BookOpen />
                        Plano de estudo
                        <ArrowRight />
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="mercado" id="mercado">
                <div className="grid gap-4 xl:grid-cols-[1fr_380px]">
                  <div className="grid gap-4 md:grid-cols-3">
                    {marketScenarios.map((scenario) => (
                      <Card className={`rounded-lg border shadow-sm ${scenario.tone}`} key={scenario.title}>
                        <CardHeader>
                          <CardAction>
                            <Badge className="rounded-md bg-white/70 text-current">{scenario.chance}</Badge>
                          </CardAction>
                          <CardTitle>{scenario.title}</CardTitle>
                          <CardDescription className="text-current/70">
                            {scenario.signal}
                          </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <p>{scenario.readable}</p>
                          <Separator className="bg-current/15" />
                          <p className="text-sm font-medium">{scenario.action}</p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>

                  <Card className="rounded-lg border-0 shadow-sm ring-neutral-200">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <LineChart className="size-5 text-violet-700" />
                        Leitura rápida
                      </CardTitle>
                      <CardDescription>
                        Cenários educativos, sem ligação a dados em tempo real.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {[
                        ["Risco do mês", "Médio", "bg-amber-50 text-amber-800"],
                        ["Melhor postura", "Aportes graduais", "bg-emerald-50 text-emerald-800"],
                        ["Evitar agora", "Concentrar tudo num ativo", "bg-rose-50 text-rose-800"],
                      ].map(([label, value, tone]) => (
                        <div className="flex items-center justify-between gap-3 rounded-lg border border-neutral-200 bg-white p-3" key={label}>
                          <span className="text-sm text-muted-foreground">{label}</span>
                          <span className={`rounded-md px-2 py-1 text-sm font-medium ${tone}`}>
                            {value}
                          </span>
                        </div>
                      ))}
                      <div className="rounded-lg bg-neutral-950 p-4 text-white">
                        <p className="mb-3 text-sm text-white/70">Regra de proteção</p>
                        <p className="text-lg font-semibold">
                          Nunca investir dinheiro que pode faltar nos próximos 3 a 6 meses.
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </section>
      </div>
    </main>
  );
}
