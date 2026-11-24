'use client';

import { useState, useRef, useEffect } from 'react';
import { Upload, X, Check, Save } from 'lucide-react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

interface BrandingSettings {
  logoUrl?: string;
  companyName?: string;
}

export function BrandingCustomization() {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(true);
  const [tempBranding, setTempBranding] = useState<BrandingSettings>(() => {
    // Load from localStorage
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('branding-settings');
      return saved ? JSON.parse(saved) : {};
    }
    return {};
  });

  const handleLogoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!['image/png', 'image/svg+xml', 'image/jpeg'].includes(file.type)) {
      toast({
        title: 'Erro',
        description: 'Por favor, use PNG, SVG ou JPEG',
        variant: 'destructive',
      });
      return;
    }

    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast({
        title: 'Erro',
        description: 'Arquivo muito grande. Máximo 2MB',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);
    try {
      // Convert to base64
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64 = e.target?.result as string;
        const newBranding = { ...tempBranding, logoUrl: base64 };
        setTempBranding(newBranding);
        // Salvar imediatamente no localStorage e sincronizar a sidebar em tempo real
        localStorage.setItem('branding-settings', JSON.stringify(newBranding));
        setSaved(true);
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new Event('branding-updated'));
        }
        toast({
          title: 'Logo atualizado',
          description: 'Seu logo foi salvo e aplicado na barra lateral.',
        });
      };
      reader.readAsDataURL(file);
    } catch (error) {
      toast({
        title: 'Erro',
        description: 'Erro ao fazer upload do logo',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCompanyNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newBranding = { ...tempBranding, companyName: e.target.value };
    setTempBranding(newBranding);
    setSaved(false);
  };

  const handleSave = () => {
    localStorage.setItem('branding-settings', JSON.stringify(tempBranding));
    setSaved(true);
    
    console.log('💾 BrandingCustomization: Salvando branding:', tempBranding);
    
    // Dispatch custom event para atualizar o sidebar
    if (typeof window !== 'undefined') {
      console.log('📢 BrandingCustomization: Disparando evento branding-updated');
      window.dispatchEvent(new Event('branding-updated'));
    }
    
    toast({
      title: 'Sucesso',
      description: 'Configurações salvas com sucesso',
    });
  };

  const handleRemoveLogo = () => {
    const newBranding = { ...tempBranding, logoUrl: undefined };
    setTempBranding(newBranding);
    localStorage.setItem('branding-settings', JSON.stringify(newBranding));
    setSaved(true);
    
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('branding-updated'));
    }

    toast({
      title: 'Logo removido',
      description: 'O logo padrão Finanças Zen foi restaurado.',
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Personalização</CardTitle>
          <CardDescription>
            Personalize a aparência do aplicativo com seu logo e nome
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Logo Section */}
          <div className="space-y-4">
            <div>
              <Label className="text-base font-semibold">Logo e Nome do Aplicativo</Label>
              <p className="text-sm text-muted-foreground mt-1">
                Faça upload do seu logo e personalize o nome que aparece no aplicativo
              </p>
            </div>

            {/* Logo Preview */}
            <div className="space-y-3">
              <Label className="text-sm font-medium">Logo do Aplicativo</Label>
              <p className="text-xs text-muted-foreground">
                Recomendado: 120x120px, formato PNG ou SVG com fundo transparente
              </p>

              <div className="flex gap-4">
                {/* Logo Preview Box */}
                <div className="flex-shrink-0">
                  <div className="w-32 h-32 rounded-lg border-2 border-dashed border-muted-foreground/25 flex items-center justify-center bg-muted/50">
                    {tempBranding.logoUrl ? (
                      <div className="relative w-full h-full">
                        <Image
                          src={tempBranding.logoUrl}
                          alt="Logo"
                          fill
                          className="object-contain p-2"
                        />
                      </div>
                    ) : (
                      <div className="text-center">
                        <Upload className="w-8 h-8 mx-auto text-muted-foreground/50 mb-2" />
                        <p className="text-xs text-muted-foreground">Sem logo</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Buttons */}
                <div className="flex flex-col gap-2 justify-center">
                  <Button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={loading}
                    className="gap-2"
                  >
                    <Upload className="w-4 h-4" />
                    Trocar Imagem
                  </Button>

                  {tempBranding.logoUrl && (
                    <Button
                      onClick={handleRemoveLogo}
                      variant="destructive"
                      disabled={loading}
                      className="gap-2"
                    >
                      <X className="w-4 h-4" />
                      Remover Logo
                    </Button>
                  )}
                </div>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/svg+xml,image/jpeg"
                onChange={handleLogoUpload}
                className="hidden"
                disabled={loading}
              />
            </div>

            {/* Company Name Section */}
            <div className="space-y-3 pt-4 border-t">
              <Label htmlFor="company-name" className="text-sm font-medium">
                Nome da Empresa
              </Label>
              <p className="text-xs text-muted-foreground">
                Este nome aparecerá no cabeçalho do aplicativo quando não houver logo
              </p>
              <Input
                id="company-name"
                placeholder="Ex: Minha Empresa"
                value={tempBranding.companyName || ''}
                onChange={handleCompanyNameChange}
                className="max-w-md"
              />
            </div>
          </div>

          {/* Preview Section */}
          <div className="space-y-3 pt-4 border-t">
            <Label className="text-sm font-medium">Pré-visualização</Label>
            <div className="bg-slate-900 rounded-lg p-4 flex items-center gap-3 h-20">
              {tempBranding.logoUrl ? (
                <div className="relative w-16 h-16 flex-shrink-0">
                  <Image
                    src={tempBranding.logoUrl}
                    alt="Logo Preview"
                    fill
                    className="object-contain"
                  />
                </div>
              ) : null}
              {!tempBranding.logoUrl && tempBranding.companyName && (
                <span className="text-white text-lg font-semibold">
                  {tempBranding.companyName}
                </span>
              )}
              {!tempBranding.logoUrl && !tempBranding.companyName && (
                <span className="text-muted-foreground text-sm">
                  Sua personalização aparecerá aqui
                </span>
              )}
            </div>
          </div>

          {/* Info Box */}
          <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 rounded-lg p-4">
            <div className="flex gap-3">
              <Check className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-900 dark:text-blue-100">
                <p className="font-medium mb-1">Dica:</p>
                <p>
                  Se você adicionar um logo, o nome da empresa não será exibido no cabeçalho.
                  Se quiser exibir ambos, use um logo que inclua o texto.
                </p>
              </div>
            </div>
          </div>

          {/* Save Button */}
          <div className="flex gap-2 pt-4 border-t">
            <Button
              onClick={handleSave}
              disabled={saved || loading}
              className="gap-2"
              size="lg"
            >
              <Save className="w-4 h-4" />
              Salvar Configurações
            </Button>
            {!saved && (
              <p className="text-sm text-amber-600 dark:text-amber-400 flex items-center">
                ⚠️ Você tem alterações não salvas
              </p>
            )}
            {saved && (
              <p className="text-sm text-green-600 dark:text-green-400 flex items-center gap-1">
                <Check className="w-4 h-4" /> Configurações salvas
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}