import Link from 'next/link';
import { api } from '@/lib/api';
import { requireUser } from '@/lib/session';
import type { Plan } from '@/lib/admin';
import { CheckoutForm } from '@/components/checkout-form';
import { PaymentRefresh } from '@/components/payment-refresh';
import type { BillingDetails, CustomPackage } from '@/lib/billing-types';
import { checkBillingAddress } from '@/lib/cities.server';
import './billing.css';
type Payment = { id: string; number: string; planName: string; amountCents: number; credits: number; currency: string; status: string; reason: string | null; createdAt: string };
const STATUS: Record<string, string> = { completed: 'Paid', pending: 'Waiting for payment', failed: 'Not paid', cancelled: 'Cancelled', 'not completed': 'Not completed' };
/** "30 Oct 2026": the same date format as in our emails, in the company's time zone */
const day = (iso: string) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Europe/Vilnius' }).format(new Date(iso));
const money = (cents: number, currency = 'USD') => new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(cents / 100);
export default async function BillingPage({ searchParams }: { searchParams: Promise<{ payment?: string; plan?: string }> }) {
  const user = await requireUser();
  const params = await searchParams;
  const [plans, payments, profile, customPackage] = await Promise.all([api<Plan[]>('/plans', { auth: false }), api<Payment[]>('/payments'), api<{ details: BillingDetails | null }>('/payments/billing-profile'), api<CustomPackage>('/payments/custom-package')]);
  const profileValid = profile.details ? !('error' in await checkBillingAddress(profile.details)) : false;
  const returned = payments.find(p => p.id === params.payment);
  return <div className="billing-page"><div className="ws-page-heading"><div><span className="ws-eyebrow">YOUR CREDIT BALANCE</span><h1>Keep creating.</h1><p><strong>{user.creditBalance.toLocaleString('en-US')} credits</strong> available. Choose a package to top up your account.</p></div></div>
    {params.payment && <div role="status" className="rounded-xl border border-line p-5 mb-6"><strong>{returned?.status === 'completed' ? 'Payment received. Your credits are ready.' : returned && returned.status !== 'pending' ? `Payment ${returned.number} was not completed${returned.reason ? `: ${returned.reason.toLowerCase()}` : ''}. No money was taken. Choose a package to try again.` : 'Waiting for payment confirmation…'}</strong><p className="hint mt-2">Credits are added automatically once Wemopay confirms payment.</p><PaymentRefresh pending={!returned || returned.status === 'pending'}/></div>}
    <CheckoutForm plans={plans.filter(p => p.monthlyCents > 0 && p.credits > 0).map(({id,name,credits,monthlyCents}) => ({id,name,credits,monthlyCents}))} customPackage={customPackage} profile={profile.details} profileValid={profileValid} accountEmail={user.email} initialPlan={params.plan}/>
    <p className="hint mt-6">Secure card checkout by Wemopay. <Link href="/legal/refunds" className="underline">Refund &amp; Withdrawal Policy</Link> · <Link href="/legal/terms" className="underline">Terms</Link></p>
    <h2 className="text-xl mt-10 mb-4">Payment history</h2>{payments.length ? <div className="overflow-x-auto"><table className="payment-history w-full text-sm"><thead><tr><th scope="col">Payment</th><th scope="col">Date</th><th scope="col">Package</th><th scope="col">Amount</th><th scope="col">Credits</th><th scope="col">Status</th></tr></thead><tbody>{payments.map(payment => <tr key={payment.id}><td className="whitespace-nowrap font-mono">{payment.number}</td><td className="whitespace-nowrap">{day(payment.createdAt)}</td><td>{payment.planName}</td><td>{money(payment.amountCents, payment.currency)}</td><td>{payment.credits.toLocaleString('en-US')}</td><td><span className={`payment-status is-${payment.status.replace(' ', '-')}`}>{STATUS[payment.status] ?? payment.status}</span>{payment.reason && <span className="block hint mt-1">{payment.reason}</span>}</td></tr>)}</tbody></table></div> : <p className="hint">Your payments will appear here.</p>}
  </div>;
}
