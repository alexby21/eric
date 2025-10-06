'use client';
import { useMemo } from 'react';
import { useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { Loan } from '@/lib/definitions';
import { LoansTable } from '@/components/loans/loans-table';
import { Loader2 } from 'lucide-react';
import { collection } from 'firebase/firestore';

export default function BorrowersPage() {
  const firestore = useFirestore();
  const { user } = useUser();

  const loansCollection = useMemoFirebase(() => {
    if (!user) return null;
    return collection(firestore, 'users', user.uid, 'loans');
  }, [firestore, user]);

  const { data: loans, isLoading: isLoadingLoans } = useCollection<Loan>(loansCollection);

  const activeLoans = useMemo(() => {
    if (!loans) return [];
    return loans.filter(loan => loan.status === 'active');
  }, [loans]);

  const isLoading = isLoadingLoans;

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h1 className="text-3xl font-bold tracking-tight font-headline">
          Ventas Activas
        </h1>
      </div>
      
      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <LoansTable data={activeLoans} />
      )}
    </div>
  );
}
