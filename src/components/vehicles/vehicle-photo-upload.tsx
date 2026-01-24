"use client";

import * as React from 'react';
import Image from 'next/image';
import { Camera, Upload, X, Loader2, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { BankLogo } from '../layout/BankLogo';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

interface VehiclePhotoUploadProps {
  vehicleId: string;
  currentPhotoUrl?: string;
  currentLogoKey?: string;
  vehicleName: string;
  onPhotoUpdated?: (photoUrl: string) => void;
}

export function VehiclePhotoUpload({
  vehicleId,
  currentPhotoUrl,
  currentLogoKey,
  vehicleName,
  onPhotoUpdated,
}: VehiclePhotoUploadProps) {
  const { toast } = useToast();
  const [isOpen, setIsOpen] = React.useState(false);
  const [isUploading, setIsUploading] = React.useState(false);
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(currentPhotoUrl || null);
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validar tamanho (máximo 1MB)
    if (file.size > 1 * 1024 * 1024) {
      toast({
        variant: "destructive",
        title: "Arquivo muito grande",
        description: "Por favor, selecione uma imagem com menos de 1MB.",
      });
      return;
    }

    // Validar tipo
    if (!file.type.startsWith('image/')) {
      toast({
        variant: "destructive",
        title: "Tipo inválido",
        description: "Por favor, selecione uma imagem (PNG, JPG ou WebP).",
      });
      return;
    }

    console.log('📁 [PHOTO UPLOAD] Arquivo selecionado:', file.name, 'Tamanho:', file.size, 'bytes');
    
    setSelectedFile(file);

    // Criar preview
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      console.log('📸 [PHOTO UPLOAD] Preview criado, tamanho:', result.length, 'caracteres');
      setPreviewUrl(result);
    };
    reader.onerror = (error) => {
      console.error('❌ [PHOTO UPLOAD] Erro ao ler arquivo:', error);
      toast({
        variant: "destructive",
        title: "Erro ao ler arquivo",
        description: "Não foi possível processar a imagem.",
      });
    };
    reader.readAsDataURL(file);
  };

  const handleUpload = async () => {
    if (!selectedFile || !previewUrl) {
      toast({
        variant: "destructive",
        title: "Nenhuma foto selecionada",
        description: "Por favor, selecione uma foto primeiro.",
      });
      return;
    }

    setIsUploading(true);
    console.log('🚀 [PHOTO UPLOAD] Iniciando upload para veículo:', vehicleId);

    try {
      // Enviar para a API
      const response = await fetch(`/api/vehicles/${vehicleId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          photoUrl: previewUrl,
          logoKey: null, // Limpar logoKey quando usar foto personalizada
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Erro ao atualizar foto');
      }

      const updatedVehicle = await response.json();
      console.log('✅ [PHOTO UPLOAD] Foto atualizada com sucesso:', updatedVehicle);

      toast({
        title: "✅ Foto atualizada!",
        description: "A foto do veículo foi salva com sucesso.",
      });

      // Callback para atualizar a UI
      if (onPhotoUpdated) {
        onPhotoUpdated(previewUrl);
      }

      // Fechar o dialog
      setIsOpen(false);
      setSelectedFile(null);

    } catch (error) {
      console.error('❌ [PHOTO UPLOAD] Erro:', error);
      toast({
        variant: "destructive",
        title: "Erro ao salvar foto",
        description: error instanceof Error ? error.message : "Não foi possível salvar a foto.",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemovePhoto = async () => {
    setIsUploading(true);
    console.log('🗑️ [PHOTO UPLOAD] Removendo foto do veículo:', vehicleId);

    try {
      const response = await fetch(`/api/vehicles/${vehicleId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          photoUrl: null,
          logoKey: currentLogoKey || null,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Erro ao remover foto');
      }

      console.log('✅ [PHOTO UPLOAD] Foto removida com sucesso');

      toast({
        title: "Foto removida",
        description: "A foto do veículo foi removida.",
      });

      setPreviewUrl(null);
      setSelectedFile(null);

      if (onPhotoUpdated) {
        onPhotoUpdated('');
      }

      setIsOpen(false);

    } catch (error) {
      console.error('❌ [PHOTO UPLOAD] Erro:', error);
      toast({
        variant: "destructive",
        title: "Erro ao remover foto",
        description: error instanceof Error ? error.message : "Não foi possível remover a foto.",
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Camera className="mr-2 h-4 w-4" />
          {currentPhotoUrl ? 'Alterar Foto' : 'Adicionar Foto'}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Foto do Veículo</DialogTitle>
          <DialogDescription>
            Adicione ou altere a foto de {vehicleName}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Preview da foto */}
          <div className="flex justify-center">
            <div className="w-48 h-48 rounded-lg border-2 border-dashed flex items-center justify-center bg-muted overflow-hidden">
              {previewUrl ? (
                <Image 
                  src={previewUrl} 
                  alt={`Foto de ${vehicleName}`} 
                  width={192} 
                  height={192} 
                  className="object-cover w-full h-full" 
                />
              ) : currentLogoKey ? (
                <BankLogo 
                  logoKey={currentLogoKey} 
                  type="vehicle" 
                  className="w-24 h-24 text-muted-foreground" 
                />
              ) : (
                <div className="text-center p-4">
                  <Camera className="h-12 w-12 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">Nenhuma foto</p>
                </div>
              )}
            </div>
          </div>

          {/* Input de arquivo (oculto) */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png, image/jpeg, image/webp"
            className="sr-only"
            onChange={handleFileSelect}
          />

          {/* Botões de ação */}
          <div className="flex flex-col gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="w-full"
            >
              <Upload className="mr-2 h-4 w-4" />
              Selecionar Foto
            </Button>

            {selectedFile && (
              <div className="text-sm text-muted-foreground text-center">
                <Check className="inline h-4 w-4 mr-1 text-green-600" />
                {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
              </div>
            )}

            {previewUrl && (
              <>
                <Button
                  type="button"
                  onClick={handleUpload}
                  disabled={isUploading || !selectedFile}
                  className="w-full"
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Salvando...
                    </>
                  ) : (
                    <>
                      <Check className="mr-2 h-4 w-4" />
                      Salvar Foto
                    </>
                  )}
                </Button>

                {currentPhotoUrl && (
                  <Button
                    type="button"
                    variant="destructive"
                    onClick={handleRemovePhoto}
                    disabled={isUploading}
                    className="w-full"
                  >
                    <X className="mr-2 h-4 w-4" />
                    Remover Foto
                  </Button>
                )}
              </>
            )}
          </div>

          <div className="text-xs text-muted-foreground space-y-1">
            <p>• Formatos aceitos: PNG, JPG, WebP</p>
            <p>• Tamanho máximo: 1MB</p>
            <p>• Recomendado: 500x500 pixels</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
