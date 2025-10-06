'use client';
import { useMemo } from 'react';
import { collection, doc } from 'firebase/firestore';
import { useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { Borrower } from '@/lib/definitions';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MoreHorizontal } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { deleteDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { useToast } from '@/hooks/use-toast';

interface BorrowersTableProps {
  onEdit: (borrower: Borrower) => void;
}

export function BorrowersTable({ onEdit }: BorrowersTableProps) {
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();

  const borrowersCollection = useMemoFirebase(() => {
    if (!user) return null;
    return collection(firestore, 'users', user.uid, 'borrowers');
  }, [firestore, user]);

  const { data: borrowers, isLoading } = useCollection<Borrower>(borrowersCollection);

  const handleDelete = (borrower: Borrower) => {
    if (!user || !borrower.id) return;
    if (confirm(`¿Estás seguro de que quieres eliminar a ${borrower.name}? Esta acción no se puede deshacer.`)) {
      const borrowerRef = doc(firestore, 'users', user.uid, 'borrowers', borrower.id);
      deleteDocumentNonBlocking(borrowerRef);
      toast({
        title: 'Cliente Eliminado',
        description: `${borrower.name} ha sido eliminado.`,
      });
    }
  }

  const getPaymentHistoryVariant = (history: 'good' | 'average' | 'poor') => {
    switch (history) {
      case 'good':
        return 'secondary';
      case 'average':
        return 'outline';
      case 'poor':
        return 'destructive';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Lista de Clientes</CardTitle>
        <CardDescription>
          Esta sección ya no es necesaria y será eliminada. Los clientes se gestionan ahora directamente en cada venta.
        </CardDescription>
      </CardHeader>
      <CardContent>
         <div className="text-center p-8 text-muted-foreground">
              No se encontraron clientes. La gestión de clientes ahora se realiza por venta.
           </div>
      </CardContent>
    </Card>
  );
}