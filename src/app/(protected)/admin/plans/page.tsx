'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Pencil, Save, X, Loader2, Check, Package, Sparkles, ShoppingBag, ShieldCheck, Tag } from 'lucide-react';
import { ZenV2ModuleHeader } from '@/components/v2/zen-v2-module-header';
import { ZenV2KpiCards } from '@/components/v2/zen-v2-kpi-cards';

interface Plan {
  id: string;
  name: string;
  displayName: string;
  durationDays: number;
  price: number;
  features: string[];
  isActive: boolean;
}

function normalizePlan(raw: any): Plan {
  return {
    id: String(raw?.id || ''),
    name: String(raw?.name || ''),
    displayName: String(raw?.displayName || ''),
    durationDays: Number(raw?.durationDays || 0),
    price: Number(raw?.price || 0),
    features: Array.isArray(raw?.features)
      ? raw.features.filter((item: any) => typeof item === 'string')
      : [],
    isActive: Boolean(raw?.isActive),
  };
}

export default function AdminPlansPage() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editedPlan, setEditedPlan] = useState<Plan | null>(null);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      const response = await fetch('/api/license-plans');
      const data = await response.json();
      setPlans(Array.isArray(data) ? data.map(normalizePlan) : []);
    } catch (error) {
      console.error('Erro ao carregar planos:', error);
      toast({
        variant: 'destructive',
        title: 'Erro',
        description: 'Não foi possível carregar os planos',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (plan: Plan) => {
    setEditingId(plan.id);
    setEditedPlan({ ...plan });
  };

  const handleCancel = () => {
    setEditingId(null);
    setEditedPlan(null);
  };

  const handleSave = async () => {
    if (!editedPlan) return;

    setSaving(true);
    try {
      const response = await fetch(`/api/admin/plans/${editedPlan.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editedPlan),
      });

      if (response.ok) {
        toast({
          title: 'Sucesso',
          description: 'Plano atualizado com sucesso',
        });
        setEditingId(null);
        setEditedPlan(null);
        fetchPlans();
      } else {
        throw new Error('Erro ao salvar');
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Erro',
        description: 'Não foi possível salvar as alterações',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleFeatureChange = (index: number, value: string) => {
    if (!editedPlan) return;
    const newFeatures = [...editedPlan.features];
    newFeatures[index] = value;
    setEditedPlan({ ...editedPlan, features: newFeatures });
  };

  const addFeature = () => {
    if (!editedPlan) return;
    setEditedPlan({
      ...editedPlan,
      features: [...editedPlan.features, ''],
    });
  };

  const removeFeature = (index: number) => {
    if (!editedPlan) return;
    const newFeatures = editedPlan.features.filter((_, i) => i !== index);
    setEditedPlan({ ...editedPlan, features: newFeatures });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  const activePlansCount = plans.filter(p => p.isActive).length;
  const avgPrice = plans.length > 0 ? plans.reduce((s, p) => s + p.price, 0) / plans.length : 0;
  const lifetimePlansCount = plans.filter(p => p.durationDays >= 3650).length;

  return (
    <div className="w-full p-3 sm:p-6 md:p-8 space-y-6">
      <ZenV2ModuleHeader
        title="Gestão de Planos & Assinaturas"
        subtitle="Gerencie preços, ciclos de faturamento e benefícios das licenças ativas"
        icon={Package}
        iconColor="emerald"
        badge="Catálogo Comercial"
      >
        <button 
          onClick={() => window.open('/purchase', '_blank')}
          className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold text-xs shadow-[0_0_20px_rgba(16,185,129,0.4)] transition-all hover:scale-[1.02] cursor-pointer"
        >
          <ShoppingBag className="h-4 w-4 stroke-[3]" />
          <span>Ver Página de Compra</span>
        </button>
      </ZenV2ModuleHeader>

      <ZenV2KpiCards
        cards={[
          {
            title: 'Planos Ativos',
            value: activePlansCount.toString(),
            color: 'emerald',
            badge: `${plans.length} no catálogo`,
            badgePositive: true,
            icon: Package,
            footNote: 'Disponíveis para contratação pública',
          },
          {
            title: 'Ticket Médio',
            value: new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(avgPrice),
            color: 'cyan',
            badge: 'Média de Preço',
            badgePositive: true,
            icon: Tag,
            footNote: 'Média ponderada entre planos',
          },
          {
            title: 'Planos Vitalícios',
            value: lifetimePlansCount.toString(),
            color: 'purple',
            badge: 'Vitalício',
            badgePositive: true,
            icon: Sparkles,
            footNote: 'Planos sem vencimento periódico',
          },
          {
            title: 'Status da Plataforma',
            value: 'Online',
            color: 'amber',
            badge: '100% Ativo',
            badgePositive: true,
            icon: ShieldCheck,
            footNote: 'Integração MercadoPago ativa',
          },
        ]}
      />

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2">
        {plans.map((plan, index) => {
          const isEditing = editingId === plan.id;
          const currentPlan = isEditing && editedPlan ? editedPlan : plan;

          // Definir cores diferentes para cada plano
          const getCardStyling = (planIndex: number, isEditing: boolean) => {
            const colors = [
              'border-l-emerald-500 bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-emerald-900/20 dark:to-emerald-800/20',
              'border-l-blue-500 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20',
              'border-l-purple-500 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20',
              'border-l-orange-500 bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20'
            ];
            
            const baseStyle = `border-l-4 shadow-lg hover:shadow-xl transition-all ${colors[planIndex % colors.length]}`;
            
            if (isEditing) {
              return `${baseStyle} ring-2 ring-blue-500 ring-opacity-50`;
            }
            
            return baseStyle;
          };

          const getHeaderColors = (planIndex: number) => {
            const headerColors = [
              'text-emerald-800 dark:text-emerald-200',
              'text-blue-800 dark:text-blue-200', 
              'text-purple-800 dark:text-purple-200',
              'text-orange-800 dark:text-orange-200'
            ];
            
            return headerColors[planIndex % headerColors.length];
          };

          const getPriceColors = (planIndex: number) => {
            const priceColors = [
              'text-emerald-600 dark:text-emerald-400',
              'text-blue-600 dark:text-blue-400',
              'text-purple-600 dark:text-purple-400', 
              'text-orange-600 dark:text-orange-400'
            ];
            
            return priceColors[planIndex % priceColors.length];
          };

          return (
            <Card key={plan.id} className={getCardStyling(index, isEditing)}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    {isEditing ? (
                      <div className="space-y-2">
                        <Label className={getHeaderColors(index)}>Nome de Exibição</Label>
                        <Input
                          value={currentPlan.displayName}
                          onChange={(e) =>
                            setEditedPlan({ ...currentPlan, displayName: e.target.value })
                          }
                          placeholder="Ex: 30 Dias (Trial Estendido)"
                        />
                      </div>
                    ) : (
                      <>
                        <CardTitle className={`text-xl ${getHeaderColors(index)}`}>{plan.displayName}</CardTitle>
                        <CardDescription className={getPriceColors(index)}>{plan.durationDays} dias</CardDescription>
                      </>
                    )}
                  </div>
                  {!isEditing && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleEdit(plan)}
                      className="hover:bg-white/50 dark:hover:bg-gray-800/50"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Preço */}
                <div className="space-y-2">
                  <Label className={getHeaderColors(index)}>Preço (R$)</Label>
                  {isEditing ? (
                    <Input
                      type="number"
                      step="0.01"
                      value={currentPlan.price}
                      onChange={(e) =>
                        setEditedPlan({ ...currentPlan, price: parseFloat(e.target.value) })
                      }
                    />
                  ) : (
                    <div className={`text-3xl font-bold ${getPriceColors(index)}`}>
                      R$ {plan.price.toFixed(2)}
                    </div>
                  )}
                </div>

                {/* Duração */}
                <div className="space-y-2">
                  <Label className={getHeaderColors(index)}>Duração (dias)</Label>
                  {isEditing ? (
                    <Input
                      type="number"
                      value={currentPlan.durationDays}
                      onChange={(e) =>
                        setEditedPlan({ ...currentPlan, durationDays: parseInt(e.target.value) })
                      }
                    />
                  ) : (
                    <div className={`text-sm font-medium ${getPriceColors(index)}`}>{plan.durationDays} dias</div>
                  )}
                </div>

                {/* Features */}
                <div className="space-y-2">
                  <Label className={getHeaderColors(index)}>Recursos</Label>
                  {isEditing ? (
                    <div className="space-y-2">
                      {currentPlan.features.map((featureItem, featureIndex) => (
                        <div key={featureIndex} className="flex gap-2">
                          <Input
                            value={featureItem}
                            onChange={(e) => handleFeatureChange(featureIndex, e.target.value)}
                            placeholder="Ex: Acesso completo ao sistema"
                          />
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeFeature(featureIndex)}
                            className="hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-900/20"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={addFeature}
                        className={`w-full border-2 ${
                          index % 4 === 0 ? 'border-emerald-300 hover:bg-emerald-50 dark:border-emerald-700 dark:hover:bg-emerald-900/20' :
                          index % 4 === 1 ? 'border-blue-300 hover:bg-blue-50 dark:border-blue-700 dark:hover:bg-blue-900/20' :
                          index % 4 === 2 ? 'border-purple-300 hover:bg-purple-50 dark:border-purple-700 dark:hover:bg-purple-900/20' :
                          'border-orange-300 hover:bg-orange-50 dark:border-orange-700 dark:hover:bg-orange-900/20'
                        }`}
                      >
                        + Adicionar Recurso
                      </Button>
                    </div>
                  ) : (
                    <ul className="space-y-2">
                      {plan.features.map((feature, featureIndex) => (
                        <li key={featureIndex} className="flex items-center text-sm text-gray-700 dark:text-gray-300">
                          <div className={`w-4 h-4 rounded-full mr-3 flex items-center justify-center ${
                            index % 4 === 0 ? 'bg-emerald-500' :
                            index % 4 === 1 ? 'bg-blue-500' :
                            index % 4 === 2 ? 'bg-purple-500' : 'bg-orange-500'
                          }`}>
                            <Check className="w-3 h-3 text-white" />
                          </div>
                          {feature}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Botões de Ação */}
                {isEditing && (
                  <div className="flex gap-2 pt-4">
                    <Button
                      onClick={handleSave}
                      disabled={saving}
                      className={`flex-1 ${
                        index % 4 === 0 ? 'bg-emerald-600 hover:bg-emerald-700' :
                        index % 4 === 1 ? 'bg-blue-600 hover:bg-blue-700' :
                        index % 4 === 2 ? 'bg-purple-600 hover:bg-purple-700' :
                        'bg-orange-600 hover:bg-orange-700'
                      } text-white shadow-sm`}
                    >
                      {saving ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Salvando...
                        </>
                      ) : (
                        <>
                          <Save className="h-4 w-4 mr-2" />
                          Salvar
                        </>
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={handleCancel}
                      disabled={saving}
                      className="hover:bg-gray-100 dark:hover:bg-gray-800 shadow-sm"
                    >
                      <X className="h-4 w-4 mr-2" />
                      Cancelar
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
