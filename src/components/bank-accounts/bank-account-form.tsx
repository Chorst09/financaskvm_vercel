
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
import type { BankAccount, BankAccountFormData } from '@/lib/types';
import { bankLogoOptions, BankLogo } from '@/components/layout/BankLogo';

const accountTypeOptions = [
  { value: 'checking', label: 'Conta Corrente' },
  { value: 'savings', label: 'Conta Poupança' },
  { value: 'investment', label: 'Conta de Investimento' },
  { value: 'other', label: 'Outra' },
] as const;

const bankAccountFormSchema = z.object({
  bankName: z.string().min(2, { message: 'Nome do banco deve ter pelo menos 2 caracteres.' }).max(50, { message: 'Nome do banco não pode ter mais de 50 caracteres.' }),
  accountNumber: z.string().min(1, { message: 'Número da conta é obrigatório.' }),
  agency: z.string().optional(),
  accountType: z.enum(['checking', 'savings', 'investment', 'other'], { required_error: 'Tipo de conta é obrigatório.' }),
  balance: z.coerce.number({ invalid_type_error: 'Saldo deve ser um número.' }),
  accountLimit: z.coerce.number().nonnegative({ message: 'Limite deve ser um número positivo ou zero.' }).optional().or(z.literal('')),
  logoKey: z.string().optional(),
  photoUrl: z.string().optional(),
});

interface BankAccountFormProps {
  onSubmitSuccess?: () => void;
  initialData?: BankAccount | null;
  onAddBankAccount: (data: BankAccountFormData) => void;
  onUpdateBankAccount: (data: BankAccount) => void;
}

export function BankAccountForm({
  onSubmitSuccess,
  initialData,
  onAddBankAccount,
  onUpdateBankAccount,
}: BankAccountFormProps) {
  const { toast } = useToast();
  const form = useForm<z.infer<typeof bankAccountFormSchema>>({
    resolver: zodResolver(bankAccountFormSchema),
    defaultValues: initialData
      ? {
          bankName: initialData.bankName,
          accountNumber: initialData.accountNumber || '',
          agency: initialData.agency || '',
          accountType: initialData.accountType,
          balance: initialData.balance,
          accountLimit: initialData.accountLimit ?? '',
          logoKey: initialData.logoKey ?? undefined,
          photoUrl: initialData.photoUrl ?? undefined,
        }
      : {
          bankName: '',
          accountNumber: '',
          agency: '',
          accountType: 'checking',
          balance: 0,
          accountLimit: '',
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
      if (file.size > 1 * 1024 * 1024) { // 1MB limit for logos
        toast({
          variant: "destructive",
          title: "Imagem muito grande",
          description: "Por favor, selecione uma imagem com menos de 1MB.",
        });
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setValue('photoUrl', reader.result as string, { shouldValidate: true });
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


  function onSubmit(values: z.infer<typeof bankAccountFormSchema>) {
    const accountFormData: BankAccountFormData = {
      bankName: values.bankName,
      accountNumber: values.accountNumber,
      agency: values.agency || undefined,
      accountType: values.accountType,
      balance: values.balance,
      accountLimit: values.accountLimit !== '' ? Number(values.accountLimit) : undefined,
      logoKey: values.logoKey === 'none' ? undefined : values.logoKey,
      photoUrl: values.photoUrl || undefined,
    };

    try {
      if (initialData) {
        onUpdateBankAccount({ ...accountFormData, id: initialData.id });
        toast({ title: "Sucesso!", description: "Conta bancária atualizada." });
      } else {
        onAddBankAccount(accountFormData);
        toast({ title: "Sucesso!", description: "Conta bancária adicionada." });
      }
      form.reset({
        bankName: '',
        accountNumber: '',
        agency: '',
        accountType: 'checking',
        balance: 0,
        accountLimit: '',
        logoKey: undefined,
        photoUrl: undefined,
      });
      if (onSubmitSuccess) {
        onSubmitSuccess();
      }
    } catch (error) {
      toast({ variant: "destructive", title: "Erro!", description: "Não foi possível salvar a conta bancária." });
      console.error("Failed to save bank account", error);
    }
  }

  const bankName = form.watch('bankName');
  const accountType = form.watch('accountType');

  const accountTypeLabel = accountTypeOptions.find(opt => opt.value === accountType)?.label || 'Conta';

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* Bank Account Card Preview */}
        <div className="relative w-full aspect-[1.586/1] max-w-md mx-auto rounded-2xl overflow-hidden shadow-2xl">
          {/* Background Image or Gradient */}
          {photoUrl ? (
            <div 
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${photoUrl})` }}
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-slate-700 via-slate-800 to-slate-900">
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
              <label htmlFor="bank-photo-upload" className="cursor-pointer">
                <div className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-lg">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span className="text-sm font-medium">Adicionar Imagem</span>
                </div>
              </label>
            </div>

            {/* Account Number (simulated) */}
            <div className="text-xl font-mono tracking-wider drop-shadow-lg">
              •••• •••• •••• ••••
            </div>

            {/* Card Footer */}
            <div className="flex items-end justify-between">
              <div>
                <div className="text-xs opacity-70 drop-shadow">Tipo de Conta</div>
                <div className="text-sm font-medium drop-shadow">{accountTypeLabel}</div>
              </div>
              <div className="text-right">
                <div className="text-xs opacity-70 drop-shadow">Saldo</div>
                <div className="text-lg font-bold drop-shadow-lg">
                  R$ ••••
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
              <FormLabel>Nome do Banco/Instituição</FormLabel>
              <FormControl>
                <Input placeholder="Ex: Banco do Brasil, NuConta, Corretora XP" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="accountNumber"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Número da Conta</FormLabel>
              <FormControl>
                <Input placeholder="Ex: 12345-6" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="agency"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Agência (Opcional)</FormLabel>
              <FormControl>
                <Input placeholder="Ex: 1234" {...field} />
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
          id="bank-photo-upload" 
          type="file" 
          className="hidden"
          accept="image/png, image/jpeg, image/webp" 
          onChange={handleFileChange} 
        />

        <FormField
          control={form.control}
          name="accountType"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tipo de Conta</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o tipo de conta" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {accountTypeOptions.map(option => (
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
        <FormField
          control={form.control}
          name="balance"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Saldo Atual (R$)</FormLabel>
              <FormControl>
                <Input type="number" step="0.01" placeholder="Ex: 1500.50" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="accountLimit"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Limite da Conta (R$) (Opcional)</FormLabel>
              <FormControl>
                <Input type="number" step="0.01" placeholder="Ex: 500.00" {...field} onChange={e => field.onChange(e.target.value === '' ? '' : parseFloat(e.target.value))} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex gap-2">
          <Button type="submit" className="flex-1">
            {initialData ? 'Atualizar Conta' : 'Adicionar Conta'}
          </Button>
          <Button type="button" variant="outline" onClick={() => onSubmitSuccess?.()} className="flex-1">
            Cancelar
          </Button>
        </div>
      </form>
    </Form>
  );
}
