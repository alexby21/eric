import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Loan } from '@/lib/definitions';
import { formatCurrency } from '@/lib/utils';
import { Landmark, AlertCircle, Banknote, PiggyBank } from 'lucide-react';
import type { FC } from 'react';

type StatsCardsProps = {
  loans: Loan[];
};

export const StatsCards: FC<StatsCardsProps> = ({ loans }) => {
  const totalOutstanding = loans
    .filter(l => l.status === 'active')
    .reduce((acc, loan) => {
      const remaining = loan.installments
        .filter(i => i.status !== 'paid')
        .reduce((sum, inst) => sum + inst.amountDue, 0);
      return acc + remaining;
    }, 0);

  const totalOverdue = loans
    .flatMap(l => l.installments)
    .filter(i => i.status === 'overdue').length;

  const revenueGenerated = loans
    .flatMap(l => l.installments.map(i => ({...i, interestRate: l.interestRate})))
    .filter(i => i.status === 'paid')
    .reduce((acc, inst) => {
        const interestPortion = inst.amountDue * (inst.interestRate / (100 + inst.interestRate));
        return acc + interestPortion;
    }, 0);

    const totalLoans = loans.filter(l => l.status === 'active').length;

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card className="bg-card">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Pendiente</CardTitle>
          <Landmark className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatCurrency(totalOutstanding)}</div>
        </CardContent>
      </Card>
      <Card className="bg-card">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Pagos Vencidos</CardTitle>
          <AlertCircle className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totalOverdue}</div>
        </CardContent>
      </Card>
      <Card className="bg-card">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Ingresos (Intereses)</CardTitle>
          <Banknote className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatCurrency(revenueGenerated)}</div>
        </CardContent>
      </Card>
      <Card className="bg-card">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Ventas Activas</CardTitle>
          <PiggyBank className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">+{totalLoans}</div>
        </CardContent>
      </Card>
    </div>
  );
};
