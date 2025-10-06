'use client';

import React, { useState, useEffect } from 'react';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Loan, Installment } from '@/lib/definitions';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useFirestore, useUser } from '@/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Save } from 'lucide-react';
import { format } from 'date-fns';

const InstallmentSchema = z.object({
  id: z.string(),
  installmentNumber: z.number(),
  dueDate: z.string(),
  amountDue: z.coerce.number().positive('El monto debe ser positivo.'),
  status: z.enum(['paid', 'pending', 'overdue']),
});

const FormSchema = z.object({
  installments: z.array(InstallmentSchema),
});

type FormData = z.infer<typeof FormSchema>;

interface InstallmentEditorProps {
  loan: Loan;
}

export function InstallmentEditor({ loan }: InstallmentEditorProps) {
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  const [isPending, startTransition] = React.useTransition();

  const form = useForm<FormData>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      installments: [],
    },
  });

  const { fields, replace } = useFieldArray({
    control: form.control,
    name: 'installments',
  });

  useEffect(() => {
    if (loan) {
      // Sort installments by number before setting them in the form
      const sortedInstallments = [...loan.installments].sort((a, b) => a.installmentNumber - b.installmentNumber);
      replace(sortedInstallments);
    }
  }, [loan, replace]);

  const onSubmit = (data: FormData) => {
    if (!user || !loan.id) return;

    startTransition(async () => {
      try {
        const loanRef = doc(firestore, 'users', user.uid, 'loans', loan.id);
        
        const allPaid = data.installments.every(inst => inst.status === 'paid');
        
        await updateDoc(loanRef, {
          installments: data.installments,
          status: allPaid ? 'paid off' : 'active',
        });

        toast({
          title: 'Cuotas Actualizadas',
          description: 'Los cambios en las cuotas han sido guardados.',
        });
      } catch (error) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'No se pudieron guardar los cambios en las cuotas.',
        });
        console.error(error);
      }
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Editor de Cuotas</CardTitle>
        <CardDescription>
          Modifica los valores y estados de las cuotas para la venta de <span className="font-semibold">{loan.borrowerName}</span>.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>#</TableHead>
                  <TableHead>Fecha Venc.</TableHead>
                  <TableHead>Monto</TableHead>
                  <TableHead>Estado</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {fields.map((field, index) => (
                  <TableRow key={field.id}>
                    <TableCell>{field.installmentNumber}</TableCell>
                    <TableCell>{format(new Date(field.dueDate), 'PPP')}</TableCell>
                    <TableCell>
                      <Controller
                        control={form.control}
                        name={`installments.${index}.amountDue`}
                        render={({ field }) => (
                          <Input
                            type="number"
                            step="0.01"
                            {...field}
                            className="w-28"
                          />
                        )}
                      />
                    </TableCell>
                    <TableCell>
                      <Controller
                        control={form.control}
                        name={`installments.${index}.status`}
                        render={({ field }) => (
                          <Select onValueChange={field.onChange} value={field.value}>
                            <SelectTrigger className="w-32">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="pending">Pendiente</SelectItem>
                              <SelectItem value="paid">Pagada</SelectItem>
                              <SelectItem value="overdue">Vencida</SelectItem>
                            </SelectContent>
                          </Select>
                        )}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <div className="flex justify-end mt-6">
            <Button type="submit" disabled={isPending}>
              {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
              Guardar Cambios
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
