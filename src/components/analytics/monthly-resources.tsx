"use client";
import Link from "next/link";
import { Landmark, Loader2, PiggyBank, TriangleAlert } from "lucide-react";
import { useBankAccounts } from "@/hooks/useBankAccounts";
import { useFinancialGoalsDB } from "@/hooks/useFinancialGoalsDB";
import { useFinancialGoalContributionsAllDB } from "@/hooks/useFinancialGoalContributionsAllDB";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  accountActivity,
  type FinancialTransaction,
} from "@/lib/financial-analysis";
import { currency, entryMonth } from "@/lib/planned-vs-actual";
import { cn } from "@/lib/utils";

function ResourceState({
  loading,
  error,
  retry,
}: {
  loading: boolean;
  error: string | null;
  retry: () => void;
}) {
  if (loading)
    return (
      <div
        role="status"
        className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground"
      >
        <Loader2 className="h-4 w-4 animate-spin" />
        Carregando dados…
      </div>
    );
  if (error)
    return (
      <div
        role="alert"
        className="rounded-xl border border-destructive/30 p-4 text-sm text-destructive"
      >
        {error}
        <Button variant="outline" size="sm" className="ml-3" onClick={retry}>
          Tentar novamente
        </Button>
      </div>
    );
  return null;
}

export function MonthlyAccounts({
  transactions,
  month,
}: {
  transactions: FinancialTransaction[];
  month: string;
}) {
  const { accounts, loading, error, refetch } = useBankAccounts();
  const activity = accountActivity(accounts, transactions, month);
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Landmark className="h-5 w-5 text-indigo-500" />
          Contas e liquidez
        </CardTitle>
        <CardDescription>
          Saldo atual cadastrado nas contas e movimentação realizada no mês
          selecionado. O saldo atual não representa um fechamento histórico.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <ResourceState loading={loading} error={error} retry={refetch} />
        {!loading && !error && (
          <>
            {activity.length === 0 ? (
              <div className="py-8 text-center">
                <p className="mb-3 text-sm text-muted-foreground">
                  Cadastre uma conta para acompanhar sua liquidez.
                </p>
                <Button asChild variant="outline">
                  <Link href="/bank-accounts">Ver contas bancárias</Link>
                </Button>
              </div>
            ) : (
              <>
                <div className="grid gap-3 sm:grid-cols-2">
                  {activity.map((account) => (
                    <div
                      key={account.id}
                      className="space-y-4 rounded-xl border p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-semibold">{account.bankName}</h3>
                        {account.balance < 0 && (
                          <Badge
                            variant="outline"
                            className="gap-1 text-amber-700 dark:text-amber-300"
                          >
                            <TriangleAlert className="h-3 w-3" />
                            Saldo negativo
                          </Badge>
                        )}
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">
                          Saldo atual
                        </p>
                        <p
                          className={cn(
                            "text-2xl font-bold tabular-nums",
                            account.balance < 0 &&
                              "text-rose-600 dark:text-rose-300",
                          )}
                        >
                          {currency(Number(account.balance))}
                        </p>
                      </div>
                      <dl className="grid grid-cols-2 gap-3 border-t pt-3 text-sm">
                        {[
                          ["Recebido no mês", account.income],
                          ["Pago no mês", account.expense],
                          ["Movimentação líquida", account.net],
                          ["Pendências líquidas", account.pending],
                        ].map(([label, value]) => (
                          <div key={String(label)}>
                            <dt className="text-xs text-muted-foreground">
                              {label}
                            </dt>
                            <dd className="mt-1 font-medium tabular-nums">
                              {currency(Number(value))}
                            </dd>
                          </div>
                        ))}
                      </dl>
                      {Number(account.accountLimit) > 0 &&
                        account.limitUsed > 0 && (
                          <div className="space-y-2">
                            <div className="flex justify-between gap-2 text-xs">
                              <span>Uso do limite</span>
                              <span>
                                {(
                                  (account.limitUsed /
                                    Number(account.accountLimit)) *
                                  100
                                ).toFixed(1)}
                                %
                              </span>
                            </div>
                            <Progress
                              className="h-2"
                              aria-label={`Uso do limite de ${account.bankName}`}
                              value={Math.min(
                                100,
                                (account.limitUsed /
                                  Number(account.accountLimit)) *
                                  100,
                              )}
                              indicatorClassName="bg-amber-500"
                            />
                            <p className="text-xs text-muted-foreground">
                              Limite cadastrado:{" "}
                              {currency(Number(account.accountLimit))}
                            </p>
                          </div>
                        )}
                    </div>
                  ))}
                </div>
                <div className="rounded-xl bg-muted/50 p-4">
                  <p className="text-xs text-muted-foreground">
                    Saldo atual total das contas
                  </p>
                  <p className="mt-1 text-xl font-bold tabular-nums">
                    {currency(
                      activity.reduce(
                        (sum, item) => sum + Number(item.balance),
                        0,
                      ),
                    )}
                  </p>
                </div>
                <p className="text-xs text-muted-foreground">
                  A movimentação por conta inclui somente lançamentos vinculados
                  a ela. Pode diferir do resultado geral, que também inclui
                  cartões e lançamentos sem conta.
                </p>
              </>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

export function MonthlyGoals({ month }: { month: string }) {
  const { goals, loading, error, refetch } = useFinancialGoalsDB();
  const {
    contributions,
    loading: contributionsLoading,
    error: contributionsError,
    refetch: refetchContributions,
  } = useFinancialGoalContributionsAllDB();
  const inMonth = contributions.filter(
    (item) => entryMonth(item.date) === month,
  );
  const deposits = inMonth
    .filter((item) => item.type !== "withdrawal")
    .reduce((sum, item) => sum + Math.abs(Number(item.amount)), 0);
  const withdrawals = inMonth
    .filter((item) => item.type === "withdrawal")
    .reduce((sum, item) => sum + Math.abs(Number(item.amount)), 0);
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <PiggyBank className="h-5 w-5 text-teal-500" />
          Metas e reservas
        </CardTitle>
        <CardDescription>
          Aportes e retiradas do mês selecionado, com o progresso atual de cada
          meta. Movimentos de metas são exibidos separadamente do resultado de
          transações.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <ResourceState
          loading={loading || contributionsLoading}
          error={error || contributionsError}
          retry={() => {
            void refetch();
            void refetchContributions();
          }}
        />
        {!loading && !contributionsLoading && !error && !contributionsError && (
          <>
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                ["Aportes no mês", deposits],
                ["Retiradas no mês", withdrawals],
                ["Reserva líquida no mês", deposits - withdrawals],
              ].map(([label, value]) => (
                <div key={String(label)} className="rounded-xl border p-4">
                  <p className="text-xs text-muted-foreground">{label}</p>
                  <p className="mt-2 text-xl font-bold tabular-nums">
                    {currency(Number(value))}
                  </p>
                </div>
              ))}
            </div>
            {goals.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                Nenhuma meta financeira cadastrada.
              </p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {goals.map((goal) => {
                  const progress =
                    goal.targetAmount > 0
                      ? (Number(goal.currentAmount) /
                          Number(goal.targetAmount)) *
                        100
                      : 0;
                  const net = inMonth
                    .filter((item) => item.goalId === goal.id)
                    .reduce(
                      (sum, item) =>
                        sum +
                        (item.type === "withdrawal" ? -1 : 1) *
                          Math.abs(Number(item.amount)),
                      0,
                    );
                  return (
                    <div
                      key={goal.id}
                      className="space-y-3 rounded-xl border p-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-semibold">{goal.name}</h3>
                        <Badge variant="secondary">
                          {progress.toFixed(1)}%
                        </Badge>
                      </div>
                      <Progress
                        className="h-2"
                        aria-label={`Progresso atual de ${goal.name}`}
                        value={Math.max(0, Math.min(100, progress))}
                        indicatorClassName="bg-teal-500"
                      />
                      <p className="text-sm">
                        <strong>{currency(Number(goal.currentAmount))}</strong>{" "}
                        <span className="text-muted-foreground">
                          de {currency(Number(goal.targetAmount))}
                        </span>
                      </p>
                      <div className="flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
                        <span>Líquido no mês: {currency(net)}</span>
                        <span>
                          Prazo:{" "}
                          {goal.deadline
                            .slice(0, 10)
                            .split("-")
                            .reverse()
                            .join("/")}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            <Button asChild variant="outline">
              <Link href="/financial-goals">Gerenciar metas</Link>
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}
