'use server';
import { api, ApiError } from '@/lib/api';
import { requireUser } from '@/lib/session';
import { redirect } from 'next/navigation';
import type { BillingDetails } from '@/lib/billing-types';
import { checkBillingAddress } from '@/lib/cities.server';
export async function checkout(_state: { error?: string }, formData: FormData): Promise<{ error?: string }> {
  await requireUser();
  let url: string;
  try {
    const fields = ['planId','email','firstName','lastName','addressLine1','city','countryCode','postalCode'];
    const body = Object.fromEntries(fields.map(name => [name, String(formData.get(name) ?? '').trim()]));
    body.countryCode = body.countryCode.toUpperCase();
    if (Object.values(body).some(value => !value)) return { error: 'Complete your billing details to continue.' };
    if (formData.get('acceptTerms') !== 'on') return { error: 'Please accept the Terms of Service and the Refund & Withdrawal Policy to continue.' };
    if (formData.get('waiveWithdrawal') !== 'on') return { error: 'Confirm that the credits are added right away and that you lose the right of withdrawal for the credits you use.' };
    const address = await checkBillingAddress(body as unknown as BillingDetails);
    if ('error' in address) return { error: address.error };
    body.city = address.city;
    const custom = body.planId === 'custom' ? { customCredits: Number(formData.get('customCredits')) } : {};
    const payment = await api<{ redirectUrl: string }>('/payments/checkout', { method: 'POST', body: JSON.stringify({ ...body, ...custom, waiveWithdrawal: true }) });
    url = payment.redirectUrl;
  } catch (error) {
    return { error: error instanceof ApiError ? error.messages.join('. ') : 'Could not open checkout. Please try again.' };
  }
  redirect(url);
}

export type ProfileState = { ok?: boolean; message?: string; errors?: Partial<Record<keyof BillingDetails, string>> };
/** Account page: edit the saved billing details without buying anything */
export async function saveBillingProfile(_state: ProfileState, formData: FormData): Promise<ProfileState> {
  await requireUser();
  const fields = ['email', 'firstName', 'lastName', 'addressLine1', 'city', 'countryCode', 'postalCode'] as const;
  const body = Object.fromEntries(fields.map(name => [name, String(formData.get(name) ?? '').trim()])) as unknown as BillingDetails;
  body.countryCode = body.countryCode.toUpperCase();
  if (fields.some(name => !body[name])) return { message: 'Complete every field to save your billing details.' };
  const address = await checkBillingAddress(body);
  if ('error' in address) return { message: address.error };
  try {
    await api('/payments/billing-profile', { method: 'PUT', body: JSON.stringify({ ...body, city: address.city }) });
    return { ok: true, message: 'Billing details saved. They will be used for your next purchase.' };
  } catch (error) {
    return { message: error instanceof ApiError ? error.messages.join('. ') : 'Could not save your billing details. Please try again.' };
  }
}
