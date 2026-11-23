'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { format } from 'date-fns';
import { ArrowLeft, Home, Loader2, Plus, Search, Shield, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { ZenV2KpiCards } from '@/components/v2/zen-v2-kpi-cards';
import { ZenV2ModuleHeader } from '@/components/v2/zen-v2-module-header';

type Member = { id: string; name: string | null; email: string; familyRole: 'ADMIN' | 'MEMBER'; status: string };
type Family = { id: string; name: string; planStatus: string; planExpiresAt: string | null; provisioningStatus: string; updatedAt: string; tenantUsers: Member[] };
type FamilyRow = Omit<Family, 'tenantUsers'> & { tenantUsers: { name: string | null; email: string }[]; _count: { tenantUsers: number } };
const statuses: Record<string, string> = { ACTIVE: 'Ativo', TRIAL: 'Em teste', SUSPENDED: 'Suspenso', EXPIRED: 'Expirado' };
const dateLabel = (date: string | null) => date ? new Date(date).toLocaleDateString('pt-BR') : 'Sem vencimento';
const dateInput = (date: string | null) => date ? format(new Date(date), 'yyyy-MM-dd') : '';
function planLabel(family: Pick<Family, 'planStatus' | 'planExpiresAt'>) {
  return ['ACTIVE', 'TRIAL'].includes(family.planStatus) && family.planExpiresAt && new Date(family.planExpiresAt) <= new Date()
    ? 'Expirado' : statuses[family.planStatus] || family.planStatus;
}
async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, { cache: 'no-store', ...options });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Não foi possível concluir a operação');
  return data;
}
const json = (method: string, body: unknown) => ({ method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

export function FamilyManager({ master = false, initialFamilyId }: { master?: boolean; initialFamilyId?: string }) {
  const { toast } = useToast();
  const [families, setFamilies] = useState<FamilyRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<string | null>(master ? initialFamilyId || null : null);
  const [family, setFamily] = useState<Family | null>(null);
  const [familyRole, setFamilyRole] = useState<string>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const [busy, setBusy] = useState(false);
  const [edit, setEdit] = useState({ name: '', planStatus: '', expiration: '' });
  const [modal, setModal] = useState<'family' | 'member' | null>(null);
  const [form, setForm] = useState({ familyName: '', name: '', email: '', password: '' });
  const [formError, setFormError] = useState('');
  const [pendingStatus, setPendingStatus] = useState<Member | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError(''); setFamily(null);
    async function load() {
      try {
        if (master && !selected) {
          const data = await request<{ families: FamilyRow[]; total: number }>(`/api/admin/families?page=${page}&search=${encodeURIComponent(query)}`, { signal: controller.signal });
          if (!controller.signal.aborted) { setFamilies(data.families); setTotal(data.total); }
        } else {
          const data = await request<Family | { family: Family | null; role: string }>(master ? `/api/admin/families/${selected}` : '/api/family', { signal: controller.signal });
          if (!controller.signal.aborted) {
            const current = 'family' in data ? data.family : data;
            setFamily(current);
            if ('role' in data) setFamilyRole(data.role);
            if (current) setEdit({ name: current.name, planStatus: current.planStatus, expiration: dateInput(current.planExpiresAt) });
          }
        }
      } catch (cause) { if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : 'Falha ao carregar famílias'); }
      finally { if (!controller.signal.aborted) setLoading(false); }
    }
    load();
    return () => controller.abort();
  }, [master, selected, page, query, revision]);

  const refresh = useCallback(() => setRevision(value => value + 1), []);
  function openModal(mode: 'family' | 'member') {
    setForm({ familyName: '', name: '', email: '', password: '' }); setFormError(''); setModal(mode);
  }
  async function create(event: FormEvent) {
    event.preventDefault(); setBusy(true); setFormError('');
    try {
      const { familyName, ...member } = form;
      const endpoint = modal === 'family' ? '/api/admin/families' : master ? `/api/admin/families/${family!.id}/members` : '/api/family/members';
      const result = await request<{ family?: { id: string } }>(endpoint, json('POST', modal === 'family' ? form : member));
      if (modal === 'family' && result.family) setSelected(result.family.id);
      toast({ title: modal === 'family' ? 'Família criada com período de teste de 7 dias' : 'Familiar adicionado' });
      setModal(null); setForm({ familyName: '', name: '', email: '', password: '' }); refresh();
    } catch (cause) { setFormError(cause instanceof Error ? cause.message : 'Falha ao cadastrar'); }
    finally { setBusy(false); }
  }
  async function save(event: FormEvent) {
    event.preventDefault(); if (!family) return; setBusy(true);
    try {
      const expiration = edit.expiration === dateInput(family.planExpiresAt) ? family.planExpiresAt
        : edit.expiration ? new Date(`${edit.expiration}T23:59:59`).toISOString() : null;
      const result = await request<Family>(`/api/admin/families/${family.id}`, json('PATCH', {
        name: edit.name, planStatus: edit.planStatus, planExpiresAt: expiration, updatedAt: family.updatedAt,
      }));
      setFamily(result); toast({ title: 'Família atualizada' });
    } catch (cause) { toast({ variant: 'destructive', title: cause instanceof Error ? cause.message : 'Falha ao salvar' }); }
    finally { setBusy(false); }
  }
  async function changeStatus() {
    if (!pendingStatus || !family) return; setBusy(true);
    try {
      await request(`/api/admin/families/${family.id}/members/${pendingStatus.id}`, json('PATCH', { status: pendingStatus.status === 'active' ? 'suspended' : 'active' }));
      setPendingStatus(null); toast({ title: 'Acesso do familiar atualizado' }); refresh();
    } catch (cause) { toast({ variant: 'destructive', title: cause instanceof Error ? cause.message : 'Falha ao atualizar acesso' }); }
    finally { setBusy(false); }
  }
  const canAdd = family?.provisioningStatus === 'ready' && (master || familyRole === 'ADMIN');

  return (
    <div className="relative min-h-screen w-full bg-[#04080D] text-slate-100 overflow-x-hidden p-3 sm:p-5 lg:p-6 space-y-6 select-none">
      {/* Luzes orgânicas de fundo no canvas com glow neon suave */}
      <div className="pointer-events-none fixed top-0 left-1/4 w-[500px] h-[500px] rounded-full bg-rose-500/10 blur-[140px]" />
      <div className="pointer-events-none fixed bottom-10 right-1/4 w-[450px] h-[450px] rounded-full bg-emerald-500/10 blur-[130px]" />
      <div className="pointer-events-none fixed top-1/2 -right-20 w-[400px] h-[400px] rounded-full bg-purple-600/10 blur-[140px]" />

      <ZenV2ModuleHeader
        title={master ? 'Gerenciar Famílias' : 'Minha Família'}
        subtitle={master ? 'Administração dos núcleos familiares e planos do sistema.' : 'Veja quem faz parte da sua família e compartilha a gestão financeira.'}
        icon={Users}
        iconColor="rose"
        badge={master ? 'Admin Master' : 'Gestão Familiar'}
      >
        {master && !selected && (
          <button
            onClick={() => openModal('family')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-rose-500 to-amber-600 hover:from-rose-400 hover:to-amber-500 text-white font-bold text-xs shadow-md transition-all hover:scale-[1.02] cursor-pointer"
          >
            <Plus className="h-4 w-4 stroke-[3]" />
            <span>Nova Família</span>
          </button>
        )}
      </ZenV2ModuleHeader>
    {master && selected && <Button variant="outline" onClick={() => setSelected(null)}><ArrowLeft className="mr-2 h-4 w-4" />Todas as famílias</Button>}
    {error && <div role="alert" className="rounded-lg border border-red-300 bg-red-50 p-4 text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200">{error}<Button variant="outline" className="ml-3" onClick={refresh}>Tentar novamente</Button></div>}
    {loading ? <div role="status" className="flex items-center justify-center gap-2 py-16"><Loader2 className="h-5 w-5 animate-spin" />Carregando famílias...</div> : !error && <>
      {master && !selected ? <Card><CardHeader><CardTitle>Famílias cadastradas <span className="text-muted-foreground">({total})</span></CardTitle><CardDescription>Selecione uma família para consultar o administrador, os membros e o acesso ao plano.</CardDescription>
        <form onSubmit={event => { event.preventDefault(); setPage(1); setQuery(search.trim()); }} className="flex max-w-xl gap-2 pt-3"><Input aria-label="Buscar família ou email" placeholder="Buscar por família ou email..." value={search} onChange={event => setSearch(event.target.value)} /><Button type="submit" variant="outline"><Search className="mr-2 h-4 w-4" />Buscar</Button></form>
      </CardHeader><CardContent>{!families.length ? <p className="py-12 text-center text-muted-foreground">Nenhuma família encontrada.</p> : <Table><TableHeader><TableRow><TableHead>Família</TableHead><TableHead>Administrador</TableHead><TableHead>Membros</TableHead><TableHead>Plano</TableHead><TableHead>Vencimento</TableHead><TableHead><span className="sr-only">Ações</span></TableHead></TableRow></TableHeader><TableBody>{families.map(row => <TableRow key={row.id}>
        <TableCell className="font-medium">{row.name}{row.provisioningStatus !== 'ready' && <Badge variant="outline" className="ml-2">Legada</Badge>}</TableCell>
        <TableCell><div>{row.tenantUsers[0]?.name || 'Não definido'}</div><div className="text-xs text-muted-foreground">{row.tenantUsers[0]?.email}</div></TableCell>
        <TableCell>{row._count.tenantUsers}</TableCell><TableCell><Badge variant={planLabel(row) === 'Ativo' ? 'default' : 'secondary'}>{planLabel(row)}</Badge></TableCell><TableCell>{dateLabel(row.planExpiresAt)}</TableCell>
        <TableCell><Button variant="outline" size="sm" onClick={() => setSelected(row.id)} aria-label={`Gerenciar ${row.name}`}>Gerenciar</Button></TableCell>
      </TableRow>)}</TableBody></Table>}
      <div className="mt-5 flex items-center justify-between gap-2"><p className="text-sm text-muted-foreground">Página {page} de {Math.max(1, Math.ceil(total / 20))}</p><div className="flex gap-2"><Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(value => value - 1)}>Anterior</Button><Button variant="outline" size="sm" disabled={page * 20 >= total} onClick={() => setPage(value => value + 1)}>Próxima</Button></div></div>
      </CardContent></Card> : family ? <>
        <ZenV2KpiCards
          className="mb-6"
          cards={[
            {
              title: "Família Conectada",
              value: family.name,
              delta: master ? "Gestão MASTER" : familyRole === 'ADMIN' ? "Administrador" : "Membro",
              foot: "Núcleo familiar ativo",
              icon: Home,
              variant: "emerald",
            },
            {
              title: "Acesso ao Plano",
              value: planLabel(family),
              delta: `Vencimento: ${dateLabel(family.planExpiresAt)}`,
              foot: "Assinatura Finanças Zen",
              icon: Shield,
              variant: "cyan",
            },
            {
              title: "Familiares Ativos",
              value: family.tenantUsers.length.toString(),
              delta: "Acesso compartilhado",
              foot: "Membros com permissão",
              icon: Users,
              variant: "purple",
            },
            {
              title: "Status dos Dados",
              value: family.provisioningStatus === 'ready' ? "100% Pronto" : "Legado",
              delta: "Sincronização em nuvem",
              foot: "Integridade de tenancy OK",
              icon: Shield,
              variant: "amber",
            },
          ]}
        />
        {master && <Card><CardHeader><CardTitle>Dados da família e plano</CardTitle><CardDescription>As alterações de acesso ao plano valem para todos os familiares.</CardDescription></CardHeader><CardContent>
          {family.provisioningStatus !== 'ready' ? <p className="text-muted-foreground">Esta família é legada. A migração deve ser feita com backup antes de habilitar a gestão familiar.</p> : <form onSubmit={save} className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2"><Label htmlFor="family-name">Nome da família</Label><Input id="family-name" required minLength={2} maxLength={100} value={edit.name} onChange={event => setEdit(value => ({ ...value, name: event.target.value }))} disabled={busy} /></div>
            <div className="space-y-2"><Label htmlFor="family-plan">Status do plano</Label><select id="family-plan" className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm" value={edit.planStatus} onChange={event => setEdit(value => ({ ...value, planStatus: event.target.value }))} disabled={busy}>{Object.entries(statuses).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></div>
            <div className="space-y-2"><Label htmlFor="family-expiration">Vencimento</Label><Input id="family-expiration" type="date" required={edit.planStatus === 'TRIAL'} value={edit.expiration} onChange={event => setEdit(value => ({ ...value, expiration: event.target.value }))} disabled={busy} /></div>
            <div className="md:col-span-3"><Button type="submit" disabled={busy}>{busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Salvar alterações</Button></div>
          </form>}
        </CardContent></Card>}
        <Card><CardHeader><div className="flex flex-wrap items-center justify-between gap-3"><div><CardTitle>Membros da família</CardTitle><CardDescription className="mt-2">Administrador e membros podem consultar, adicionar e editar os dados financeiros.</CardDescription></div>{canAdd && <Button onClick={() => openModal('member')}><Plus className="mr-2 h-4 w-4" />Adicionar familiar</Button>}</div></CardHeader><CardContent>
          <Table><TableHeader><TableRow><TableHead>Nome</TableHead><TableHead>Email</TableHead><TableHead>Papel na família</TableHead><TableHead>Acesso</TableHead>{master && <TableHead>Ações</TableHead>}</TableRow></TableHeader><TableBody>{family.tenantUsers.map(member => <TableRow key={member.id}>
            <TableCell className="font-medium">{member.name || 'Sem nome'}</TableCell><TableCell>{member.email}</TableCell><TableCell><Badge variant="outline">{member.familyRole === 'ADMIN' ? 'Administrador' : 'Membro'}</Badge></TableCell><TableCell>{member.status === 'active' ? 'Ativo' : member.status === 'suspended' ? 'Suspenso' : 'Inativo'}</TableCell>
            {master && <TableCell>{member.familyRole === 'MEMBER' ? <Button size="sm" variant="outline" onClick={() => setPendingStatus(member)}>{member.status === 'active' ? 'Suspender acesso' : 'Reativar acesso'}</Button> : <Link href="/admin/users" className="text-sm text-blue-600 underline dark:text-blue-400">Gerenciar usuário</Link>}</TableCell>}
          </TableRow>)}</TableBody></Table>
        </CardContent></Card>
      </> : <Card><CardHeader><CardTitle>Sua conta ainda não tem uma família</CardTitle><CardDescription>Solicite ao administrador do sistema o cadastro e a migração segura dos seus dados.</CardDescription></CardHeader></Card>}
    </>}
    <Dialog open={!!modal} onOpenChange={open => { if (!open && !busy) { setModal(null); setForm(value => ({ ...value, password: '' })); } }}><DialogContent><DialogHeader><DialogTitle>{modal === 'family' ? 'Nova família' : 'Adicionar familiar'}</DialogTitle><DialogDescription>{modal === 'family' ? 'Crie a família e seu administrador com um período de teste de 7 dias.' : `O familiar terá acesso aos dados financeiros de ${family?.name || 'sua família'}.`}</DialogDescription></DialogHeader>
      <form onSubmit={create} className="space-y-4">{modal === 'family' && <div className="space-y-2"><Label htmlFor="new-family-name">Nome da família</Label><Input id="new-family-name" required minLength={2} maxLength={100} value={form.familyName} disabled={busy} onChange={event => setForm(value => ({ ...value, familyName: event.target.value }))} /></div>}
        <div className="space-y-2"><Label htmlFor="member-name">{modal === 'family' ? 'Nome do administrador' : 'Nome do familiar'}</Label><Input id="member-name" required minLength={2} maxLength={100} autoComplete="off" value={form.name} disabled={busy} onChange={event => setForm(value => ({ ...value, name: event.target.value }))} /></div>
        <div className="space-y-2"><Label htmlFor="member-email">Email</Label><Input id="member-email" type="email" required autoComplete="off" value={form.email} disabled={busy} onChange={event => setForm(value => ({ ...value, email: event.target.value }))} /></div>
        <div className="space-y-2"><Label htmlFor="member-password">Senha inicial</Label><Input id="member-password" type="password" required minLength={8} autoComplete="new-password" value={form.password} disabled={busy} onChange={event => setForm(value => ({ ...value, password: event.target.value }))} /><p className="text-xs text-muted-foreground">No mínimo 8 caracteres. Informe a senha ao familiar por um canal privado.</p></div>
        {formError && <p role="alert" className="text-sm text-destructive">{formError}</p>}
        <DialogFooter><Button type="button" variant="outline" disabled={busy} onClick={() => { setModal(null); setForm(value => ({ ...value, password: '' })); }}>Cancelar</Button><Button type="submit" disabled={busy}>{busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{modal === 'family' ? 'Criar família' : 'Adicionar familiar'}</Button></DialogFooter>
      </form>
    </DialogContent></Dialog>
    <Dialog open={!!pendingStatus} onOpenChange={open => { if (!open && !busy) setPendingStatus(null); }}><DialogContent><DialogHeader><DialogTitle>{pendingStatus?.status === 'active' ? 'Suspender acesso do familiar?' : 'Reativar acesso do familiar?'}</DialogTitle><DialogDescription>{pendingStatus?.name || pendingStatus?.email}{pendingStatus?.status === 'active' ? ' deixará de acessar o sistema. Seus registros financeiros serão mantidos.' : ' voltará a acessar os dados financeiros da família.'}</DialogDescription></DialogHeader><DialogFooter><Button variant="outline" disabled={busy} onClick={() => setPendingStatus(null)}>Cancelar</Button><Button disabled={busy} onClick={changeStatus}>{busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Confirmar</Button></DialogFooter></DialogContent></Dialog>
    </div>
  );
}
