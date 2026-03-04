
"use client";

import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import Image from 'next/image';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import type { CreditCard, CreditCardFormData } from '@/lib/types';
import { CARD_BRANDS } from '@/components/transactions/categories';
import { bankLogoOptions, BankLogo } from '@/components/layout/BankLogo';

const creditCardFormSchema = z.object({
  bankName: z.string().min(2, { message: 'Nome do banco deve ter pelo menos 2 caracteres.' }).max(50, { message: 'Nome do banco não pode ter mais de 50 caracteres.' }),
  cardFlag: z.string().min(1, { message: 'Bandeira é obrigatória.' }),
  dueDateDay: z.coerce.number().int().min(1, { message: 'Dia deve ser entre 1 e 31.' }).max(31, { message: 'Dia deve ser entre 1 e 31.' }),
  creditLimit: z.coerce.number().positive({ message: 'Limite deve ser um número positivo.' }).optional().or(z.literal('')),
  logoKey: z.string().optional(),
  photoUrl: z.string().optional(),
});

interface CreditCardFormProps {
  onSubmitSuccess?: () => void;
  initialData?: CreditCard | null;
  onAddCreditCard: (data: CreditCardFormData) => Promise<boolean>;
  onUpdateCreditCard: (id: string, data: Partial<CreditCardFormData>) => Promise<boolean>;
  apiError?: string | null;
}

const MAX_UPLOAD_FILE_BYTES = 750 * 1024; // 750KB
const MAX_DATA_URL_LENGTH = 1_000_000;

export function CreditCardForm({
  onSubmitSuccess,
  initialData,
  onAddCreditCard,
  onUpdateCreditCard,
  apiError,
}: CreditCardFormProps) {
  const { toast } = useToast();
  const form = useForm<z.infer<typeof creditCardFormSchema>>({
    resolver: zodResolver(creditCardFormSchema),
    defaultValues: initialData
      ? {
          bankName: initialData.bankName,
          cardFlag: initialData.cardFlag,
          dueDateDay: initialData.dueDateDay,
          creditLimit: initialData.creditLimit ?? '',
          logoKey: initialData.logoKey ?? undefined,
          photoUrl: initialData.photoUrl ?? undefined,
        }
      : {
          bankName: '',
          cardFlag: '',
          dueDateDay: 1,
          creditLimit: '',
          logoKey: undefined,
          photoUrl: undefined,
        },
  });
  
  const { setValue } = form;
  const photoUrl = form.watch('photoUrl');
  const logoKey = form.watch('logoKey');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > MAX_UPLOAD_FILE_BYTES) {
        toast({
          variant: "destructive",
          title: "Imagem muito grande",
          description: "Por favor, selecione uma imagem com menos de 750KB.",
        });
        e.target.value = '';
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        if (result.length > MAX_DATA_URL_LENGTH) {
          toast({
            variant: "destructive",
            title: "Imagem muito grande",
            description:
              "A imagem ficou grande demais após conversão. Use uma imagem menor.",
          });
          setValue('photoUrl', undefined, { shouldValidate: true });
          e.target.value = '';
          return;
        }

        setValue('photoUrl', result, { shouldValidate: true });
      };
      reader.readAsDataURL(file);
    }
  };

  React.useEffect(() => {
    // When a predefined logo is selected, clear any uploaded photo.
    if (logoKey && logoKey !== 'none') {
      setValue('photoUrl', undefined, { shouldValidate: true });
    }
  }, [logoKey, setValue]);

  React.useEffect(() => {
    // When a custom photo is uploaded, clear the predefined logo selection.
    if (photoUrl) {
      setValue('logoKey', 'none', { shouldValidate: true });
    }
  }, [photoUrl, setValue]);


  async function onSubmit(values: z.infer<typeof creditCardFormSchema>) {
    const cardFormData: CreditCardFormData = {
      bankName: values.bankName,
      cardFlag: values.cardFlag,
      dueDateDay: values.dueDateDay,
      creditLimit: values.creditLimit !== '' ? Number(values.creditLimit) : undefined,
      logoKey: values.logoKey === 'none' ? undefined : values.logoKey,
      photoUrl: values.photoUrl || undefined,
    };

    try {
      let success = false;
      
      if (initialData) {
        success = await onUpdateCreditCard(initialData.id, cardFormData);
        if (success) {
          toast({ title: "Sucesso!", description: "Cartão atualizado." });
        } else {
          const errorMessage = "Não foi possível atualizar o cartão.";
          toast({ 
            variant: "destructive", 
            title: "Erro!", 
            description: errorMessage 
          });
        }
      } else {
        success = await onAddCreditCard(cardFormData);
        if (success) {
          toast({ title: "Sucesso!", description: "Cartão adicionado." });
        } else {
          toast({ 
            variant: "destructive", 
            title: "Erro!", 
            description: apiError || "Não foi possível adicionar o cartão." 
          });
        }
      }
      
      if (success) {
        form.reset({
          bankName: '',
          cardFlag: '',
          dueDateDay: 1,
          creditLimit: '',
          logoKey: undefined,
          photoUrl: undefined,
        });
        if (onSubmitSuccess) {
          onSubmitSuccess();
        }
      }
    } catch (error) {
      toast({ 
        variant: "destructive", 
        title: "Erro!", 
        description: "Erro inesperado ao salvar o cartão." 
      });
      console.error("Failed to save credit card", error);
    }
  }

  const bankName = form.watch('bankName');
  const cardFlag = form.watch('cardFlag');

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* Credit Card Preview */}
        <div className="relative w-full aspect-[1.586/1] max-w-md mx-auto rounded-2xl overflow-hidden shadow-2xl">
          {/* Background Image or Gradient */}
          {photoUrl ? (
            <div 
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${photoUrl})` }}
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-blue-900 via-blue-600 to-blue-400">
              {/* Card Background Pattern */}
              <div className="absolute inset-0 opacity-10">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full -translate-y-32 translate-x-32"></div>
              </div>
            </div>
          )}
          
          {/* Card Content Overlay */}
          <div className="relative h-full p-6 flex flex-col justify-between text-white">
            {/* Logo and Bank Name */}
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                {!photoUrl && (
                  <div className="w-12 h-12 rounded-lg bg-white/20 backdrop-blur-sm flex items-center justify-center overflow-hidden">
                    <BankLogo photoUrl={photoUrl} logoKey={logoKey} className="w-8 h-8" />
                  </div>
                )}
                <div className="text-sm font-medium opacity-90 drop-shadow-lg">
                  {bankName || 'Nome do Banco'}
                </div>
              </div>
              {/* Add Image Button */}
              <label htmlFor="photo-upload" className="cursor-pointer">
                <div className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-lg">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span className="text-sm font-medium">Adicionar Imagem</span>
                </div>
              </label>
            </div>

            {/* Card Number (simulated) */}
            <div className="text-xl font-mono tracking-wider drop-shadow-lg">
              •••• •••• •••• ••••
            </div>

            {/* Card Footer */}
            <div className="flex items-end justify-between">
              <div>
                <div className="text-xs opacity-70 drop-shadow">Valid Thru</div>
                <div className="text-sm font-medium drop-shadow">••/••</div>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold uppercase drop-shadow-lg">
                  {cardFlag || 'VISA'}
                </div>
              </div>
            </div>
          </div>
        </div>
        <FormField
          control={form.control}
          name="bankName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nome do Banco</FormLabel>
              <FormControl>
                <Input placeholder="Ex: Nubank, Inter, Itaú" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="logoKey"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Logotipo Pré-definido (Opcional)</FormLabel>
              <Select onValueChange={field.onChange} value={field.value || 'none'}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Nenhum / Ícone Padrão ou Upload" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="none">Nenhum / Ícone Padrão ou Upload</SelectItem>
                  {bankLogoOptions.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        
        {/* Hidden file input */}
        <input 
          id="photo-upload" 
          type="file" 
          className="hidden"
          accept="image/png, image/jpeg, image/webp" 
          onChange={handleFileChange} 
        />
        <FormField
          control={form.control}
          name="cardFlag"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Bandeira</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione a bandeira" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {CARD_BRANDS.map(brand => (
                    <SelectItem key={brand.value} value={brand.value}>
                      {brand.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="dueDateDay"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Dia do Vencimento da Fatura</FormLabel>
              <FormControl>
                <Input type="number" min="1" max="31" placeholder="Ex: 10" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="creditLimit"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Limite do Cartão (R$) (Opcional)</FormLabel>
              <FormControl>
                <Input type="number" step="0.01" placeholder="Ex: 5000.00" {...field} onChange={e => field.onChange(e.target.value === '' ? '' : parseFloat(e.target.value))} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full">
          {initialData ? 'Atualizar Cartão' : 'Adicionar Cartão'}
        </Button>
      </form>
    </Form>
  );
}
