'use client';

import * as React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Loan } from '@/lib/definitions';
import { formatCurrency } from '@/lib/utils';
import { format } from 'date-fns';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '@/components/ui/button';
import { RotateCcw } from 'lucide-react';
import { useUser, useFirestore } from '@/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';

export function TrashTable({ data }: { data: Loan[] }) {
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();

  const handleRestore = (loanId: string) => {
    if (!user) return;
    if (confirm('¿Estás seguro de que quieres restaurar esta venta?')) {
        const loanRef = doc(firestore, 'users', user.uid, 'loans', loanId);
        // Firestore does not have a direct way to delete a field.
        // We set it to null and handle it in our logic.
        updateDoc(loanRef, { deletedAt: null });
        toast({
            title: 'Venta Restaurada',
            description: `La venta ha sido restaurada.`,
        });
    }
  }
  
  const getStatusVariant = (status: Loan['status']) => {
    switch (status) {
      case 'active':
        return 'default';
      case 'paid off':
        return 'secondary';
      case 'default':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Ventas Eliminadas</CardTitle>
        <CardDescription>Aquí puedes encontrar las ventas que has eliminado y restaurarlas si es necesario.</CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Cliente</TableHead>
              <TableHead>Producto</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Fecha de Eliminación</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.length === 0 && (
                <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                        No hay ventas en la papelera.
                    </TableCell>
                </TableRow>
            )}
            {data.map((loan) => (
              <TableRow key={loan.id}>
                <TableCell className="font-medium">{loan.borrowerName}</TableCell>
                <TableCell className="capitalize">{loan.productType?.toLowerCase()}</TableCell>
                <TableCell>
                  <Badge variant={getStatusVariant(loan.status)} className="capitalize">{loan.status}</Badge>
                </TableCell>
                <TableCell>{loan.deletedAt ? format(new Date(loan.deletedAt), 'PPP') : 'N/A'}</TableCell>
                <TableCell className="text-right">
                    <Button variant="outline" size="sm" onClick={() => handleRestore(loan.id)}>
                        <RotateCcw className="mr-2 h-4 w-4" />
                        Restaurar
                    </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
