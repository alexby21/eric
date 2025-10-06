'use client';
import { useDoc, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { notFound } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { formatCurrency } from '@/lib/utils';
import { InstallmentsTable } from '@/components/loans/installments-table';
import { Badge } from '@/components/ui/badge';
import { Loan } from '@/lib/definitions';
import { doc } from 'firebase/firestore';
import { Loader2, Phone } from 'lucide-react';


export default function LoanDetailPage({ params }: { params: { id: string } }) {
    const firestore = useFirestore();
    const { user } = useUser();

    const loanRef = useMemoFirebase(() => {
        if (!user) return null;
        return doc(firestore, 'users', user.uid, 'loans', params.id);
    }, [firestore, user, params.id]);

    const { data: loan, isLoading } = useDoc<Loan>(loanRef);

    if (isLoading) {
        return (
             <div className="flex-1 space-y-4 p-4 md:p-8 pt-6 flex justify-center items-center h-screen">
                <Loader2 className="h-16 w-16 animate-spin text-primary" />
            </div>
        )
    }

    if (!loan) {
        notFound();
    }

    const totalRepayable = loan.installments.reduce((sum, inst) => sum + inst.amountDue, 0);
    const totalPaid = loan.installments.filter(i => i.status === 'paid').reduce((sum, inst) => sum + inst.amountDue, 0);
    const remainingBalance = totalRepayable - totalPaid;

    return (
        <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
            <div className="flex items-center justify-between space-y-2">
                <h1 className="text-3xl font-bold tracking-tight font-headline">
                    Detalles de la Venta
                </h1>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
                <div className="md:col-span-2">
                   <InstallmentsTable loan={loan} />
                </div>
                <div className="space-y-6">
                    <Card className="bg-card">
                        <CardHeader>
                            <CardTitle className="font-headline">Cliente</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center gap-4">
                                <Avatar className="h-12 w-12">
                                  <AvatarImage src={`https://picsum.photos/seed/${loan.id}/100/100`} data-ai-hint="person face" />
                                  <AvatarFallback>{loan.borrowerName?.slice(0,2)}</AvatarFallback>
                                </Avatar>
                                <div>
                                    <p className="font-semibold">{loan.borrowerName}</p>
                                    {loan.borrowerPhone && (
                                        <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                                            <Phone className="w-3 h-3" />
                                            <span>{loan.borrowerPhone}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                     <Card className="bg-card">
                        <CardHeader>
                            <CardTitle className="font-headline">Resumen</CardTitle>
                        </CardHeader>
                        <CardContent className="grid grid-cols-2 gap-4 text-sm">
                            <div><strong className="text-muted-foreground block">Principal</strong> {formatCurrency(loan.amount)}</div>
                            {loan.interestRate > 0 && <div><strong className="text-muted-foreground block">Interés</strong> {loan.interestRate}%</div>}
                            <div><strong className="text-muted-foreground block">Total a Pagar</strong> {formatCurrency(totalRepayable)}</div>
                            <div><strong className="text-muted-foreground block">Estado</strong> <Badge variant={loan.status === 'active' ? 'default' : 'secondary'} className="capitalize">{loan.status}</Badge></div>
                            <div className="col-span-2"><strong className="text-muted-foreground block">Saldo Restante</strong> <span className="text-lg font-bold text-primary">{formatCurrency(remainingBalance)}</span></div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
