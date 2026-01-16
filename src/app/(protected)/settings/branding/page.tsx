"use client";

import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Upload, X, Image as ImageIcon } from "lucide-react";
import Image from "next/image";

export default function BrandingPage() {
  const [logo, setLogo] = React.useState<string | null>(null);
  const [appName, setAppName] = React.useState("Finanças Zen");
  const [uploading, setUploading] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const { toast } = useToast();
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    loadBranding();
  }, []);

  const loadBranding = async () => {
    try {
      const response = await fetch('/api/settings/branding');
      if (response.ok) {
        const data = await response.json();
        if (data.logo) setLogo(data.logo);
        if (data.appName) setAppName(data.appName);
      }
    } catch (error) {
      console.error('Erro ao carregar branding:', error);
    }
  };

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validar tipo de arquivo
    if (!file.type.startsWith('image/')) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Por favor, selecione uma imagem válida.",
      });
      return;
    }

    // Validar tamanho (máximo 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "A imagem deve ter no máximo 2MB.",
      });
      return;
    }

    setUploading(true);

    try {
      // Converter para base64
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setLogo(base64String);
        toast({
          title: "✅ Imagem carregada",
          description: "Clique em 'Salvar' para aplicar as alterações.",
        });
      };
      reader.readAsDataURL(file);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Erro ao carregar imagem.",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveLogo = () => {
    setLogo(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSave = async () => {
    setSaving(true);

    try {
      const response = await fetch('/api/settings/branding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          logo,
          appName,
        }),
      });

      if (response.ok) {
        toast({
          title: "✅ Salvo com sucesso",
          description: "As alterações foram aplicadas e estarão disponíveis para todos os usuários.",
        });
        
        // Recarregar a página para aplicar mudanças
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      } else {
        const error = await response.json();
        throw new Error(error.error || 'Erro ao salvar');
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: error.message || "Não foi possível salvar as alterações.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="w-full p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-headline font-semibold">Personalização</h1>
        <p className="text-muted-foreground mt-1">
          Personalize a aparência do aplicativo com seu logo e nome
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Logo e Nome do Aplicativo</CardTitle>
          <CardDescription>
            Faça upload do seu logo e personalize o nome que aparece no aplicativo
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Upload de Logo */}
          <div className="space-y-4">
            <Label>Logo do Aplicativo</Label>
            <p className="text-sm text-muted-foreground">
              Recomendado: 120x120px, formato PNG ou SVG com fundo transparente
            </p>

            {logo ? (
              <div className="flex items-center gap-4">
                <div className="relative w-32 h-32 border-2 border-dashed rounded-lg overflow-hidden bg-muted/50">
                  <Image
                    src={logo}
                    alt="Logo"
                    fill
                    className="object-contain p-2"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="mr-2 h-4 w-4" />
                    Trocar Imagem
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleRemoveLogo}
                  >
                    <X className="mr-2 h-4 w-4" />
                    Remover Logo
                  </Button>
                </div>
              </div>
            ) : (
              <div
                className="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:bg-muted/50 transition-colors"
                onClick={() => fileInputRef.current?.click()}
              >
                <ImageIcon className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-sm text-muted-foreground mb-2">
                  Clique para fazer upload ou arraste uma imagem
                </p>
                <p className="text-xs text-muted-foreground">
                  PNG, JPG, SVG até 2MB
                </p>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
            />
          </div>

          {/* Nome do Aplicativo */}
          <div className="space-y-2">
            <Label htmlFor="appName">Nome do Aplicativo</Label>
            <Input
              id="appName"
              value={appName}
              onChange={(e) => setAppName(e.target.value)}
              placeholder="Finanças Zen"
              maxLength={50}
            />
            <p className="text-xs text-muted-foreground">
              Este nome aparecerá no topo do aplicativo e em outros lugares
            </p>
          </div>

          {/* Preview */}
          <div className="space-y-2">
            <Label>Pré-visualização</Label>
            <div className="border rounded-lg p-4 bg-muted/30">
              <div className="flex items-center gap-3">
                {logo && (
                  <div className="relative w-10 h-10">
                    <Image
                      src={logo}
                      alt="Logo preview"
                      fill
                      className="object-contain"
                    />
                  </div>
                )}
                <span className="text-xl font-semibold">{appName}</span>
              </div>
            </div>
          </div>

          {/* Botões */}
          <div className="flex gap-3 pt-4">
            <Button
              onClick={handleSave}
              disabled={saving || uploading}
            >
              {saving ? "Salvando..." : "Salvar Alterações"}
            </Button>
            <Button
              variant="outline"
              onClick={loadBranding}
              disabled={saving || uploading}
            >
              Cancelar
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Dicas</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>• Use uma imagem quadrada para melhor resultado</p>
          <p>• Prefira PNG ou SVG com fundo transparente</p>
          <p>• O logo aparecerá no menu lateral e no topo do aplicativo</p>
          <p>• Recomendamos um logo simples e legível em tamanhos pequenos</p>
        </CardContent>
      </Card>
    </div>
  );
}
