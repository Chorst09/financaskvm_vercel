'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Pencil, Save, X, Loader2, Check } from 'lucide-react';

interface Plan {
  id: string;
  name: string;
  displayName: string;
  durationDays: number;
  price: number;
  features: string[];
  isActive: boolean;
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
      setPlans(data || []);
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

  return (
    <div className="w-full p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Gestão de Planos</h1>
        <p className="text-muted-foreground">Edite os planos de licença disponíveis</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2">
        {plans.map((plan) => {
          const isEditing = editingId === plan.id;
          const currentPlan = isEditing && editedPlan ? editedPlan : plan;

          return (
            <Card key={plan.id} className={isEditing ? 'border-blue-500 border-2' : ''}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    {isEditing ? (
                      <div className="space-y-2">
                        <Label>Nome de Exibição</Label>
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
                        <CardTitle className="text-xl">{plan.displayName}</CardTitle>
                        <CardDescription>{plan.durationDays} dias</CardDescription>
                      </>
                    )}
                  </div>
                  {!isEditing && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleEdit(plan)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Preço */}
                <div className="space-y-2">
                  <Label>Preço (R$)</Label>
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
                    <div className="text-3xl font-bold text-blue-600">
                      R$ {plan.price.toFixed(2)}
                    </div>
                  )}
                </div>

                {/* Duração */}
                <div className="space-y-2">
                  <Label>Duração (dias)</Label>
                  {isEditing ? (
                    <Input
                      type="number"
                      value={currentPlan.durationDays}
                      onChange={(e) =>
                        setEditedPlan({ ...currentPlan, durationDays: parseInt(e.target.value) })
                      }
                    />
                  ) : (
                    <div className="text-sm text-gray-600">{plan.durationDays} dias</div>
                  )}
                </div>

                {/* Features */}
                <div className="space-y-2">
                  <Label>Recursos</Label>
                  {isEditing ? (
                    <div className="space-y-2">
                      {currentPlan.features.map((feature, index) => (
                        <div key={index} className="flex gap-2">
                          <Input
                            value={feature}
                            onChange={(e) => handleFeatureChange(index, e.target.value)}
                            placeholder="Ex: Acesso completo ao sistema"
                          />
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeFeature(index)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={addFeature}
                        className="w-full"
                      >
                        + Adicionar Recurso
                      </Button>
                    </div>
                  ) : (
                    <ul className="space-y-1">
                      {plan.features.map((feature, index) => (
                        <li key={index} className="flex items-center text-sm text-gray-700">
                          <Check className="w-4 h-4 text-green-600 mr-2 flex-shrink-0" />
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
                      className="flex-1"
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
