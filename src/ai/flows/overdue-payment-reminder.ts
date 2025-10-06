'use server';

/**
 * @fileOverview An AI-powered overdue payment reminder flow.
 *
 * - sendOverduePaymentReminder - A function that analyzes borrower history, loan status, and repayment schedule to send personalized and friendly email reminders.
 * - OverduePaymentReminderInput - The input type for the sendOverduePaymentReminder function.
 * - OverduePaymentReminderOutput - The return type for the sendOverduePaymentReminder function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const OverduePaymentReminderInputSchema = z.object({
  borrowerHistory: z.string().describe('The borrower payment history (e.g. good, average, poor).'),
  loanStatus: z.string().describe('The current loan status.'),
  repaymentSchedule: z.string().describe('The repayment schedule details.'),
  borrowerName: z.string().describe('The name of the borrower.'),
  loanAmount: z.number().describe('The amount of the loan.'),
  overdueDate: z.string().describe('The date the payment was due.'),
  email: z.string().describe('The email address of the borrower.'),
});
export type OverduePaymentReminderInput = z.infer<typeof OverduePaymentReminderInputSchema>;

const OverduePaymentReminderOutputSchema = z.object({
  emailSubject: z.string().describe('The subject of the email reminder.'),
  emailBody: z.string().describe('The body of the email reminder.'),
  shouldSendEmail: z.boolean().describe('Whether or not the email should be sent.'),
});
export type OverduePaymentReminderOutput = z.infer<typeof OverduePaymentReminderOutputSchema>;

export async function sendOverduePaymentReminder(
  input: OverduePaymentReminderInput
): Promise<OverduePaymentReminderOutput> {
  return overduePaymentReminderFlow(input);
}

const prompt = ai.definePrompt({
  name: 'overduePaymentReminderPrompt',
  input: {schema: OverduePaymentReminderInputSchema},
  output: {schema: OverduePaymentReminderOutputSchema},
  prompt: `You are an AI assistant specializing in crafting personalized and friendly email reminders for overdue loan payments. Analyze the provided borrower history, loan status, and repayment schedule to create an email that encourages timely repayment while maintaining a positive borrower relationship.

Borrower Name: {{{borrowerName}}}
Loan Amount: {{{loanAmount}}}
Overdue Date: {{{overdueDate}}}
Borrower History: {{{borrowerHistory}}}
Loan Status: {{{loanStatus}}}
Repayment Schedule: {{{repaymentSchedule}}}

Based on this information, create an email with a subject and body. The email should be friendly and encouraging, reminding the borrower of their overdue payment and offering assistance if needed. Make sure to set shouldSendEmail to true if email should be sent, otherwise set to false.

Consider these points when deciding if the email should be sent:
- If the borrower has a history of late payments, send a more firm reminder.
- If the loan is in good standing, send a gentle reminder.
- If the borrower has already made arrangements to pay, do not send an email.

Output the subject and body of the email, and whether or not the email should be sent.
`,
});

const overduePaymentReminderFlow = ai.defineFlow(
  {
    name: 'overduePaymentReminderFlow',
    inputSchema: OverduePaymentReminderInputSchema,
    outputSchema: OverduePaymentReminderOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);