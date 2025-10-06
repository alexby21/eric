'use client';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Mail, Loader2, Send } from 'lucide-react';
import { Loan, Installment, Borrower } from '@/lib/definitions';
import { sendOverduePaymentReminder, OverduePaymentReminderOutput } from '@/ai/flows/overdue-payment-reminder';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';


export function OverdueReminderTool({ loan, installment }: { loan: Loan; installment: Installment }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<OverduePaymentReminderOutput | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (!isOpen) {
        setResult(null);
        setIsLoading(false);
    }
  }, [isOpen]);

  const handleGenerate = async () => {
    setIsLoading(true);
    setResult(null);

    try {
        const reminder = await sendOverduePaymentReminder({
            borrowerName: loan.borrowerName,
            borrowerHistory: 'good', // Placeholder as separate history is removed
            email: 'no-reply@example.com', // Placeholder
            loanAmount: loan.amount,
            loanStatus: loan.status,
            overdueDate: installment.dueDate,
            repaymentSchedule: `${loan.installments.length} monthly installments`,
        });
        setResult(reminder);
    } catch (error) {
        console.error(error);
        toast({
            variant: "destructive",
            title: "Error al Generar Recordatorio",
            description: "No se pudo conectar con el servicio de IA."
        })
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
            <DialogTrigger asChild>
                <Button variant="ghost" size="icon">
                <Mail className="h-4 w-4" />
                <span className="sr-only">Enviar Recordatorio</span>
                </Button>
            </DialogTrigger>
        </TooltipTrigger>
        <TooltipContent>
            <p>Herramienta de Recordatorio IA</p>
        </TooltipContent>
      </Tooltip>
      <DialogContent className="sm:max-w-[625px]">
        <DialogHeader>
          <DialogTitle className="font-headline">Recordatorio de Pago Vencido con IA</DialogTitle>
          <DialogDescription>
            Genere un recordatorio por correo electrónico personalizado para este pago vencido. La IA analizará el historial del cliente y decidirá si un correo electrónico es apropiado.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4 min-h-[200px]">
            {isLoading && (
                <div className="flex flex-col items-center justify-center p-8 space-y-2">
                    <Loader2 className="mr-2 h-8 w-8 animate-spin text-primary" />
                    <span>Analizando y generando correo electrónico...</span>
                </div>
            )}

            {result && (
                <div>
                    {result.shouldSendEmail ? (
                         <Alert>
                            <Mail className="h-4 w-4" />
                            <AlertTitle className="font-headline">Vista Previa del Correo Generado</AlertTitle>
                            <AlertDescription>
                                <div className="mt-4 p-4 border rounded-md bg-muted/50 max-h-64 overflow-y-auto">
                                    <p><strong>Asunto:</strong> {result.emailSubject}</p>
                                    <hr className="my-2" />
                                    <p className="whitespace-pre-wrap">{result.emailBody}</p>
                                </div>
                            </AlertDescription>
                        </Alert>
                    ) : (
                        <Alert>
                            <AlertTitle className="font-headline">Recomendación</AlertTitle>
                            <AlertDescription>La IA recomienda no enviar un correo electrónico en este momento según el perfil del cliente y el estado de la venta.</AlertDescription>
                        </Alert>
                    )}
                </div>
            )}
        </div>
        <DialogFooter>
            {!result && (
                <Button onClick={handleGenerate} disabled={isLoading}>
                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Mail className="mr-2 h-4 w-4" />}
                    Generar Recordatorio
                </Button>
            )}
            {result && result.shouldSendEmail && (
                <Button onClick={() => {
                    toast({ title: "Correo Enviado (Simulado)"});
                    setIsOpen(false);
                }} >
                    <Send className="mr-2 h-4 w-4"/>
                    Enviar Correo
                </Button>
            )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
