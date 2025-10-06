'use client';

import { useMemo } from 'react';
import { useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { Loan } from '@/lib/definitions';
import { StatsCards } from '@/components/dashboard/stats-cards';
import { RevenueChart } from '@/components/dashboard/revenue-chart';
import { RecentLoans } from '@/components/dashboard/recent-loans';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Loader2 } from 'lucide-react';
import { collection } from 'firebase/firestore';

export default function DashboardPage() {
  const firestore = useFirestore();
  const { user, isUserLoading: isUserLoadingAuth } = useUser();

  const loansCollection = useMemoFirebase(() => {
    if (!user) return null;
    return collection(firestore, 'users', user.uid, 'loans');
  }, [firestore, user]);


  const { data: loans, isLoading: isLoadingLoans } = useCollection<Loan>(loansCollection);

  const isLoading = isLoadingLoans || isUserLoadingAuth;

  const recentLoans = useMemo(() => {
    if (!loans) return [];
    return [...loans]
      .sort((a, b) => new Date(b.creationDate).getTime() - new Date(a.creationDate).getTime())
      .slice(0, 5);
  }, [loans]);

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h1 className="text-3xl font-bold tracking-tight font-headline">
          Dashboard
        </h1>
      </div>
      {isLoading ? (
        <div className="flex justify-center items-center h-screen">
          <Loader2 className="h-16 w-16 animate-spin text-primary" />
        </div>
      ) : (
        <>
          <StatsCards loans={loans || []} />
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <Card className="col-span-4 bg-card">
              <CardHeader>
                <CardTitle className="font-headline">Resumen de Ingresos</CardTitle>
                <CardDescription>
                  Ingresos por intereses generados de las cuotas pagadas.
                </CardDescription>
              </CardHeader>
              <CardContent className="pl-2">
                <RevenueChart loans={loans || []} />
              </CardContent>
            </Card>
            <Card className="col-span-4 md:col-span-3 bg-card">
              <CardHeader>
                <CardTitle className="font-headline">Ventas Recientes</CardTitle>
                <CardDescription>
                  Las 5 ventas más recientes.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <RecentLoans loans={recentLoans} />
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
