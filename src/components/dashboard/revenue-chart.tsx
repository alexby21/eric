'use client';
import { Bar, BarChart } from 'recharts';
import { Loan } from '@/lib/definitions';
import { format, subMonths, startOfMonth } from 'date-fns';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartXAxis,
  ChartYAxis,
} from '@/components/ui/chart';
import { formatCurrency } from '@/lib/utils';

export function RevenueChart({ loans }: { loans: Loan[] }) {
  const monthlyRevenue: Record<string, number> = {};
  const sixMonthsAgo = startOfMonth(subMonths(new Date(), 5));

  for (let i = 0; i < 6; i++) {
    const month = format(addMonths(sixMonthsAgo, i), 'yyyy-MM');
    monthlyRevenue[month] = 0;
  }

  loans
    .flatMap((loan) =>
      loan.installments.map((inst) => ({
        ...inst,
        interestRate: loan.interestRate,
      }))
    )
    .filter((inst) => inst.status === 'paid')
    .forEach((inst) => {
      const month = format(new Date(inst.dueDate), 'yyyy-MM');
      if (monthlyRevenue.hasOwnProperty(month)) {
        const interestPortion =
          inst.amountDue * (inst.interestRate / (100 + inst.interestRate));
        monthlyRevenue[month] += interestPortion;
      }
    });

  const chartData = Object.entries(monthlyRevenue).map(
    ([month, revenue]) => ({
      name: format(new Date(month), 'MMM'),
      revenue,
    })
  );

  const chartConfig = {
    revenue: {
      label: 'Revenue',
      color: 'hsl(var(--primary))',
    },
  };

  return (
    <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
      <BarChart accessibilityLayer data={chartData}>
        <ChartXAxis
          dataKey="name"
          tickLine={false}
          tickMargin={10}
          axisLine={false}
        />
        <ChartYAxis
          tickLine={false}
          axisLine={false}
          tickFormatter={(value) => formatCurrency(Number(value)).slice(0, -3)}
          label={{ value: 'BRL', position: 'top', offset: 10, fontSize: 12 }}
        />
        <ChartTooltip
          cursor={false}
          content={
            <ChartTooltipContent
              formatter={(value) => formatCurrency(value as number)}
            />
          }
        />
        <Bar dataKey="revenue" fill="var(--color-revenue)" radius={4} />
      </BarChart>
    </ChartContainer>
  );
}
// Need to add this helper to avoid depending on date-fns again in this component
function addMonths(date: Date, months: number) {
    const d = new Date(date);
    d.setMonth(d.getMonth() + months);
    return d;
}
