'use client';
import { CreateLoanForm } from '@/components/loans/create-loan-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function NewLoanPage() {
    return (
        <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
            <div className="max-w-2xl mx-auto">
                <Card className="bg-card">
                    <CardHeader>
                        <CardTitle className="text-3xl font-bold tracking-tight font-headline">
                            CREAR NUEVA VENTA
                        </CardTitle>
                        <CardDescription>
                            Rellene los detalles a continuación para crear un nuevo registro de venta.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <CreateLoanForm />
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
