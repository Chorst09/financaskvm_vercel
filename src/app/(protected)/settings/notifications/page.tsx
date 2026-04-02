"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { MessageCircle, Loader2, ShieldCheck, XCircle, Send } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";

type Subscription = {
  userId?: string;
  phone?: string;
  countryCode?: string;
  optIn?: boolean;
  verifiedAt?: string | null;
  lastNotifiedAt?: string | null;
  updatedAt?: string;
};

export default function WhatsAppSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [phone, setPhone] = useState("");
  const [countryCode, setCountryCode] = useState("55");
  const [optIn, setOptIn] = useState(true);
  const { toast } = useToast();
  const router = useRouter();

  const statusBadge = useMemo(() => {
    if (loading) return null;
    if (subscription?.optIn && subscription?.phone) {
      return (
        <Badge className="gap-1">
          <ShieldCheck className="h-3.5 w-3.5" /> Ativado
        </Badge>
      );
    }
    return (
      <Badge variant="outline" className="gap-1">
        <XCircle className="h-3.5 w-3.5" /> Desativado
      </Badge>
    );
  }, [loading, subscription]);

  const lastNotified = subscription?.lastNotifiedAt
    ? new Date(subscription.lastNotifiedAt).toLocaleString()
    : null;

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/whatsapp/settings");
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Não foi possível carregar configurações.");
      }

      const sub = data.subscription || null;
      setSubscription(sub);
      setPhone(sub?.phone || "");
      setCountryCode(sub?.countryCode || "55");
      setOptIn(sub?.optIn ?? true);
    } catch (error: any) {
      console.error("Erro ao carregar WhatsApp:", error);
      toast({
        variant: "destructive",
        title: "Erro ao carregar",
        description: error.message || "Tente novamente em instantes.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSave = async () => {
    if (!phone.trim()) {
      toast({ variant: "destructive", title: "Informe um telefone com DDD." });
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/whatsapp/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, countryCode, optIn }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Não foi possível salvar.");
      }

      setSubscription(data.subscription);
      toast({
        title: "Preferências salvas",
        description: optIn
          ? "Você receberá avisos de contas, cartões e manutenções."
          : "Envios de WhatsApp desativados.",
      });
      router.refresh();
    } catch (error: any) {
      console.error("Erro ao salvar WhatsApp:", error);
      toast({
        variant: "destructive",
        title: "Erro ao salvar",
        description: error.message || "Tente novamente.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    setTesting(true);
    try {
      const res = await fetch("/api/whatsapp/test", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Não foi possível enviar o teste.");
      }

      toast({
        title: data.preview ? "Pré-visualização" : "Mensagem enviada",
        description: data.preview
          ? "As variáveis de ambiente não estão configuradas; mensagem apenas logada no servidor."
          : "Confira seu WhatsApp: enviamos um aviso de teste.",
      });
      await load();
    } catch (error: any) {
      console.error("Erro ao testar WhatsApp:", error);
      toast({
        variant: "destructive",
        title: "Erro no teste",
        description: error.message || "Verifique o número ou tente novamente.",
      });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="w-full p-6 lg:p-8 space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Notificações</p>
          <h1 className="text-2xl font-headline font-semibold">WhatsApp</h1>
          <p className="text-sm text-muted-foreground">
            Avisos automáticos de contas a vencer, limite de cartão e revisões de veículos.
          </p>
        </div>
        {statusBadge}
      </div>

      <Card className="border-primary/30">
        <CardHeader className="space-y-1">
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5 text-primary" />
            Ative os avisos
          </CardTitle>
          <CardDescription>
            Salve um número com DDD. Você pode desativar a qualquer momento.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-[120px_1fr]">
            <div className="space-y-2">
              <Label htmlFor="countryCode">País (DDI)</Label>
              <Input
                id="countryCode"
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value.replace(/\D/g, "").slice(0, 3))}
                placeholder="55"
                inputMode="numeric"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Telefone com DDD</Label>
              <Input
                id="phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="11988887777"
                inputMode="tel"
              />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-md border p-3">
            <div className="space-y-1">
              <p className="font-medium">Receber avisos pelo WhatsApp</p>
              <p className="text-sm text-muted-foreground">
                Contas a vencer, limite do cartão e revisões/seguros de veículos.
              </p>
            </div>
            <Switch checked={optIn} onCheckedChange={setOptIn} />
          </div>

          <div className="flex flex-wrap gap-3">
            <Button onClick={handleSave} disabled={saving || loading}>
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Salvar preferências
            </Button>
            <Button
              variant="outline"
              onClick={handleTest}
              disabled={testing || loading || !optIn || !phone.trim()}
            >
              {testing ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Send className="mr-2 h-4 w-4" />
              )}
              Enviar teste
            </Button>
          </div>

          <Separator />

          <div className="grid gap-2 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="text-xs">Dica</Badge>
              Use DDI + DDD + número, sem espaços ou traços.
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="text-xs">Cobertura</Badge>
              Recebe contas próximas do vencimento, cartões acima do limite configurado e manutenções dos próximos 30 dias.
            </div>
            {lastNotified && (
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs">Último envio</Badge>
                {lastNotified}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
