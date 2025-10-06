'use client';
import { useState } from 'react';
import { useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { Loan } from '@/lib/definitions';
import { collection } from 'firebase/firestore';
import { Loader2 } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { InstallmentEditor } from '@/components/installments/installment-editor';
import { formatCurrency } from '@/lib/utils';

export default function InstallmentManagementPage() {
  const firestore = useFirestore();
  const { user } = useUser();
  const [selectedLoanId, setSelectedLoanId] = useState<string | null>(null);

  const loansCollection = useMemoFirebase(() => {
    if (!user) return null;
    return collection(firestore, 'users', user.uid, 'loans');
  }, [firestore, user]);
  
  const { data: loans, isLoading: isLoadingLoans } = useCollection<Loan>(loansCollection);

  const selectedLoan = loans?.find(loan => loan.id === selectedLoanId) || null;

  const isLoading = isLoadingLoans;

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h1 className="text-3xl font-bold tracking-tight font-headline">
          Gestión de Cuotas
        </h1>
      </div>
      
      <Card>
        <CardHeader>
            <CardTitle>Seleccionar Venta</CardTitle>
            <CardDescription>Elige una venta para ver y editar sus cuotas.</CardDescription>
        </CardHeader>
        <CardContent>
            {isLoading ? (
                <div className="flex items-center space-x-2">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>Cargando ventas...</span>
                </div>
            ) : (
                <Select onValueChange={setSelectedLoanId} value={selectedLoanId || ''}>
                    <SelectTrigger className="w-full md:w-[300px]">
                        <SelectValue placeholder="Seleccione una venta" />
                    </SelectTrigger>
                    <SelectContent>
                        {loans?.map(loan => (
                            <SelectItem key={loan.id} value={loan.id}>
                                {loan.borrowerName} - {formatCurrency(loan.amount)}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            )}
        </CardContent>
      </Card>

      {selectedLoan && (
        <InstallmentEditor loan={selectedLoan} />
      )}
    </div>
  );
}
