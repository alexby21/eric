'use client';

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
  } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Loan, Installment } from '@/lib/definitions';
import { formatCurrency } from '@/lib/utils';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { CheckCircle } from 'lucide-react';
import { OverdueReminderTool } from './overdue-reminder-tool';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';
import { useFirestore, useUser } from '@/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import React from 'react';

export function InstallmentsTable({ loan }: { loan: Loan }) {
    const firestore = useFirestore();
    const { user } = useUser();
    const { toast } = useToast();
    const [isPending, startTransition] = React.useTransition();

    const getStatusVariant = (status: 'paid' | 'pending' | 'overdue') => {
        switch (status) {
          case 'paid': return 'secondary';
          case 'pending': return 'outline';
          case 'overdue': return 'destructive';
        }
    };
    
    const handleMarkAsPaid = (installmentId: string) => {
        if (!user || !loan.id) return;

        startTransition(async () => {
            try {
                const loanRef = doc(firestore, 'users', user.uid, 'loans', loan.id);
                
                const updatedInstallments = loan.installments.map(inst => {
                    if (inst.id === installmentId) {
                        return { ...inst, status: 'paid' };
                    }
                    return inst;
                });
                
                // Check if all installments are paid
                const allPaid = updatedInstallments.every(inst => inst.status === 'paid');
                
                await updateDoc(loanRef, { 
                    installments: updatedInstallments,
                    status: allPaid ? 'paid off' : 'active'
                });

                toast({
                    title: 'Cuota Actualizada',
                    description: 'La cuota ha sido marcada como pagada.',
                });

            } catch (error) {
                 toast({
                    variant: 'destructive',
                    title: 'Error',
                    description: 'No se pudo actualizar la cuota.',
                });
                console.error(error);
            }
        });
    };

    return (
        <Card className="bg-card">
            <CardHeader>
                <CardTitle className="font-headline">Plan de Pagos</CardTitle>
                <CardDescription>
                    Lista de todas las cuotas para esta venta.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                        <TableHead>#</TableHead>
                        <TableHead>Fecha de Vencimiento</TableHead>
                        <TableHead>Estado</TableHead>
                        <TableHead className="text-right">Monto</TableHead>
                        <TableHead className="text-center">Acciones</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loan.installments.map((inst) => (
                        <TableRow key={inst.id}>
                            <TableCell>{inst.installmentNumber}</TableCell>
                            <TableCell>{format(new Date(inst.dueDate), 'PPP')}</TableCell>
                            <TableCell>
                            <Badge variant={getStatusVariant(inst.status)} className="capitalize">{inst.status}</Badge>
                            </TableCell>
                            <TableCell className="text-right">{formatCurrency(inst.amountDue)}</TableCell>
                            <TableCell className="text-center">
                                <TooltipProvider>
                                    <div className="flex justify-center items-center gap-1">
                                        {inst.status === 'overdue' && <OverdueReminderTool loan={loan} installment={inst} />}
                                        {inst.status !== 'paid' && (
                                            <Tooltip>
                                                <TooltipTrigger asChild>
                                                    <Button variant="ghost" size="icon" onClick={() => handleMarkAsPaid(inst.id)} disabled={isPending}>
                                                        <CheckCircle className="h-4 w-4" />
                                                        <span className="sr-only">Marcar como Pagado</span>
                                                    </Button>
                                                </TooltipTrigger>
                                                <TooltipContent>
                                                    <p>Marcar como Pagado</p>
                                                </TooltipContent>
                                            </Tooltip>
                                        )}
                                    </div>
                                </TooltipProvider>
                            </TableCell>
                        </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}