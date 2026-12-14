'use client';
import Link from 'next/link';
import { useActionState, useEffect, useMemo, useState, type FormEvent } from 'react';
import { checkout } from '@/app/actions/payments';
import { AddressCombobox } from '@/components/address-combobox';
import { addressErrors, CITY_NOT_LISTED, countryByCode, postalExample } from '@/lib/address-rules';
import type { BillingDetails, CreditPackage, CustomPackage } from '@/lib/billing-types';
import { COUNTRIES, type Country } from '@/lib/countries.data';
import { customPriceCents, customTier } from '@/lib/pricing';
const money = (cents: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100);
const fieldNames: (keyof BillingDetails)[] = ['email', 'firstName', 'lastName', 'countryCode', 'city', 'postalCode', 'addressLine1'];
// eslint-disable-next-line @next/next/no-img-element -- small static SVGs that next/image would not optimise
const Flag = ({ code }: { code: string }) => <img src={`/flags/${code.toLowerCase()}.svg`} alt="" width={20} height={15} loading="lazy" className="address-flag"/>;
function matchCities(names: string[], query: string): string[] {
  const text = query.trim().toLowerCase();
  if (!text) return names.slice(0, 8);
  const starts: string[] = [], inside: string[] = [];
  for (const name of names) {
    const lower = name.toLowerCase();
    if (lower.startsWith(text)) { starts.push(name); if (starts.length === 8) break; }
    else if (inside.length < 8 && (lower.includes(` ${text}`) || lower.includes(`-${text}`))) inside.push(name);
  }
  return [...starts, ...inside].slice(0, 8);
}
export function CheckoutForm({ plans, customPackage, profile, profileValid, accountEmail, initialPlan }: { plans: CreditPackage[]; customPackage: CustomPackage; profile: BillingDetails | null; profileValid: boolean; accountEmail: string; initialPlan?: string }) {
  const [state, action, pending] = useActionState(checkout, {});
  const [planId, setPlanId] = useState(initialPlan === 'custom' ? 'custom' : plans.find(p => p.id === initialPlan)?.id ?? plans[0]?.id ?? 'custom');
  const { minCredits, maxCredits, defaultCredits, stepCredits } = customPackage;
  const [customQuantity, setCustomQuantity] = useState(String(defaultCredits));
  const quantity = Number(customQuantity);
  const customValid = customQuantity.trim() !== '' && Number.isSafeInteger(quantity) && quantity >= minCredits && quantity <= maxCredits && quantity % stepCredits === 0;
  const customAmountCents = customValid ? customPriceCents(quantity, customPackage) : 0;
  const tier = customValid ? customTier(quantity, customPackage.tiers) : undefined;
  const firstTier = [...customPackage.tiers].sort((a, b) => a.credits - b.credits)[0];
  const sliderCredits = Math.min(maxCredits, Math.max(minCredits, Number.isFinite(quantity) ? quantity : defaultCredits));
  const initialEmail = profile?.email ?? accountEmail;
  const [editing, setEditing] = useState(!profile || !profileValid || /\.(local|localhost|test|invalid|example|internal|lan)$/i.test(initialEmail));
  const [details, setDetails] = useState<BillingDetails>({ ...(profile ?? { firstName:'',lastName:'',addressLine1:'',city:'',countryCode:'',postalCode:'' }), email: initialEmail, countryCode: countryByCode.has(profile?.countryCode ?? '') ? profile!.countryCode : '' });
  const [countryText, setCountryText] = useState(countryByCode.get(details.countryCode)?.name ?? '');
  const [cities, setCities] = useState<{ code: string; names: string[] } | null>(null);
  const [errors, setErrors] = useState<Partial<Record<keyof BillingDetails, string>>>({});
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [waived, setWaived] = useState(false);
  const country = countryByCode.get(details.countryCode);
  const cityNames = cities?.code === details.countryCode ? cities.names : null;
  useEffect(() => {
    if (!details.countryCode) return;
    const code = details.countryCode;
    let current = true;
    fetch(`/data/cities/${code}.json`).then(response => response.ok ? response.json() : null).then((names: string[] | null) => { if (current && names) setCities({ code, names }); }).catch(() => {});
    return () => { current = false; };
  }, [details.countryCode]);
  const countryOptions = useMemo(() => {
    const text = countryText.trim().toLowerCase();
    if (!text || country?.name === countryText) return COUNTRIES;
    return COUNTRIES.filter(item => item.name.toLowerCase().includes(text) || item.code.toLowerCase() === text).sort((a, b) => Number(b.name.toLowerCase().startsWith(text)) - Number(a.name.toLowerCase().startsWith(text)));
  }, [countryText, country]);
  const cityOptions = useMemo(() => matchCities(cityNames ?? [], details.city), [cityNames, details.city]);
  const update = (name: keyof BillingDetails, value: string) => { setDetails(current => ({ ...current, [name]: value })); setErrors(current => ({ ...current, [name]: undefined })); };
  const selectCountry = (item: Country) => { setCountryText(item.name); setDetails(current => ({ ...current, countryCode: item.code, city: current.countryCode === item.code ? current.city : '' })); setErrors(current => ({ ...current, countryCode: undefined, city: undefined, postalCode: undefined })); };
  const validate = (event: FormEvent<HTMLFormElement>) => {
    const next: typeof errors = addressErrors(details);
    if (!next.city && cityNames && !cityNames.some(name => name.toLowerCase() === details.city.trim().toLowerCase())) next.city = CITY_NOT_LISTED;
    setErrors(next);
    if (Object.keys(next).length) { event.preventDefault(); setEditing(true); }
  };
  const showFields = editing || Boolean(state.error);
  const selected = planId === 'custom' ? { id:'custom', name:'Custom credits', credits:quantity, monthlyCents:customAmountCents } : plans.find(p => p.id === planId);
  const selectionValid = planId !== 'custom' || customValid;
  if (!selected) return <p>Credit packages are temporarily unavailable.</p>;
  return <form action={action} onSubmit={validate}>
    <fieldset disabled={pending}><legend className="text-sm font-medium mb-4">1. Choose your package</legend>
      <div className="grid gap-5 md:grid-cols-2">{plans.map(plan => <label key={plan.id} className={`rounded-2xl border p-6 cursor-pointer ${planId === plan.id ? 'border-ink bg-surface' : 'border-line'}`}>
        <div className="flex items-center justify-between gap-3"><span className="ws-eyebrow">{plan.name}</span><input type="radio" name="planId" value={plan.id} checked={planId === plan.id} onChange={() => setPlanId(plan.id)} className="accent-ink"/></div>
        <span className="block text-3xl mt-4">{plan.credits.toLocaleString('en-US')} credits</span><span className="block text-2xl mt-3">{money(plan.monthlyCents)}</span><span className="block hint mt-3">One-time payment · No subscription</span>
      </label>)}</div>
      <div className={`custom-package mt-5 ${planId === 'custom' ? 'is-selected' : ''}`}>
        <label className="custom-package-choice"><span><span className="ws-eyebrow">CUSTOM</span><span className="block text-2xl mt-2">Choose your own credits</span><span className="block hint mt-2">{minCredits.toLocaleString('en-US')} to {maxCredits.toLocaleString('en-US')} credits · The more you buy, the lower the price per credit</span></span><input type="radio" name="planId" value="custom" checked={planId === 'custom'} onChange={() => setPlanId('custom')} className="accent-ink"/></label>
        {planId === 'custom' && <div className="custom-package-controls">
          <div className="custom-package-values"><label htmlFor="custom-credit-input" className="text-sm">Credits<input id="custom-credit-input" type="number" inputMode="numeric" min={minCredits} max={maxCredits} step={stepCredits} required value={customQuantity} onChange={event => setCustomQuantity(event.target.value)} aria-describedby="custom-credit-hint" aria-invalid={!customValid} className="block w-full rounded-lg border border-line p-3 mt-2 text-2xl"/></label><div className="text-right"><span className="text-sm">Your price</span><output aria-live="polite" className="block text-3xl mt-2">{customValid ? money(customAmountCents) : '—'}</output><span className="hint">{customValid ? `${tier ? `${tier.name} price` : 'Base price'} · ` : ''}One-time payment</span></div></div>
          <label htmlFor="custom-credit-slider" className="sr-only">Adjust credit quantity</label><input id="custom-credit-slider" type="range" min={minCredits} max={maxCredits} step={stepCredits} value={sliderCredits} onChange={event => setCustomQuantity(event.target.value)} aria-valuetext={`${sliderCredits.toLocaleString('en-US')} credits, ${money(customPriceCents(sliderCredits, customPackage))}`} aria-describedby="custom-credit-hint" className="custom-credit-slider"/>
          <div className="flex justify-between text-xs text-ink-muted"><span>{minCredits.toLocaleString('en-US')} credits · {money(customPriceCents(minCredits, customPackage))}</span><span>{maxCredits.toLocaleString('en-US')} credits · {money(customPriceCents(maxCredits, customPackage))}</span></div>
          <p id="custom-credit-hint" className={`text-xs mt-4 ${customValid ? 'text-ink-muted' : 'text-danger'}`}>Enter {minCredits.toLocaleString('en-US')}–{maxCredits.toLocaleString('en-US')} credits in steps of {stepCredits}, or move the slider.</p>
          <ul className="custom-tiers text-xs text-ink-muted mt-2">{firstTier && <li>Under {firstTier.credits.toLocaleString('en-US')} credits: ${(customPackage.baseCentsPerCredit / 100).toFixed(3)} per credit</li>}{customPackage.tiers.map(item => <li key={item.id}>From {item.credits.toLocaleString('en-US')} credits: {item.name} price, {money(item.cents)} per {item.credits.toLocaleString('en-US')} credits</li>)}</ul>
          <input type="hidden" name="customCredits" value={customValid ? quantity : ''}/>
        </div>}
      </div>
    </fieldset>
    <section className="rounded-2xl border border-line p-6 mt-6" aria-label="Billing details">
      <div className="flex justify-between items-center gap-4"><h2 className="text-sm font-medium">2. Billing details</h2>{!showFields && <button type="button" onClick={() => setEditing(true)} className="text-sm underline">Edit details</button>}</div>
      {showFields ? <><p className="hint mt-2 mb-4">Enter these once, in English letters. We’ll save them to your account for your next purchase.</p><div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="text-xs flex flex-col gap-1 sm:col-span-2">Payment email<input type="email" name="email" autoComplete="email" required maxLength={254} value={details.email ?? ''} onChange={event => update('email', event.target.value)} className="rounded-lg border border-line bg-surface p-3 w-full"/><span className="hint">Use a valid email for payment. Changing it here does not change your sign-in email.</span></label>
        <label className="text-xs flex flex-col gap-1">First name<input name="firstName" autoComplete="given-name" required maxLength={100} value={details.firstName} onChange={event => update('firstName', event.target.value)} className="rounded-lg border border-line bg-surface p-3 w-full"/></label>
        <label className="text-xs flex flex-col gap-1">Last name<input name="lastName" autoComplete="family-name" required maxLength={100} value={details.lastName} onChange={event => update('lastName', event.target.value)} className="rounded-lg border border-line bg-surface p-3 w-full"/></label>
        <div className="sm:col-span-2"><input type="hidden" name="countryCode" value={details.countryCode}/><AddressCombobox<Country> label="Country" placeholder="Select your country" value={countryText} options={countryOptions} error={errors.countryCode} emptyText="No matching country" prefix={country && countryText === country.name ? <Flag code={country.code}/> : undefined} optionKey={item => item.code} optionLabel={item => item.name} optionPrefix={item => <Flag code={item.code}/>} onInput={setCountryText} onSelect={selectCountry} onClose={() => setCountryText(country?.name ?? '')}/></div>
        <AddressCombobox<string> label="City" name="city" placeholder={country ? 'Start typing in English' : 'Select a country first'} disabled={!country} value={details.city} options={cityOptions} error={errors.city} hint="Choose from the list. If your city is not listed, choose the nearest one." emptyText={cityNames ? 'No matching city. Try English spelling.' : 'Loading cities…'} optionKey={name => name} optionLabel={name => name} onInput={text => update('city', text)} onSelect={name => update('city', name)}/>
        <label className="text-xs flex flex-col gap-1">Postal code<input name="postalCode" autoComplete="postal-code" required maxLength={20} placeholder={country ? postalExample(country) ?? '00000' : undefined} aria-invalid={Boolean(errors.postalCode)} value={details.postalCode} onChange={event => update('postalCode', event.target.value)} className="rounded-lg border border-line bg-surface p-3 w-full"/>{errors.postalCode ? <span role="alert" className="text-danger">{errors.postalCode}</span> : country && !country.format && <span className="hint">If your country has no postal codes, enter 00000.</span>}</label>
        <label className="text-xs flex flex-col gap-1 sm:col-span-2">Billing address<input name="addressLine1" autoComplete="address-line1" required maxLength={200} placeholder="Street and house number" aria-invalid={Boolean(errors.addressLine1)} value={details.addressLine1} onChange={event => update('addressLine1', event.target.value)} className="rounded-lg border border-line bg-surface p-3 w-full"/>{errors.addressLine1 && <span role="alert" className="text-danger">{errors.addressLine1}</span>}</label>
      </div><p className="hint mt-4">City names by <a href="https://www.geonames.org/" target="_blank" rel="noreferrer" className="underline">GeoNames</a>, CC BY 4.0.</p></> : <div className="mt-4 text-sm"><p className="font-medium">{details.firstName} {details.lastName}</p><p className="text-ink-muted mt-1">{details.email}</p><p className="text-ink-muted mt-1">{details.addressLine1}, {details.city}, {details.postalCode}, {country?.name ?? details.countryCode}</p><p className="hint mt-3">Saved to your account. Ready for checkout.</p>{fieldNames.map(name => <input key={name} type="hidden" name={name} value={details[name] ?? ''}/>)}</div>}
    </section>
    <label className="mt-6 flex items-start gap-2.5 text-sm leading-relaxed"><input type="checkbox" name="acceptTerms" required checked={termsAccepted} onChange={event => setTermsAccepted(event.target.checked)} className="mt-1 size-4 shrink-0 accent-ink"/><span>I agree to the <Link href="/legal/terms" target="_blank" className="underline">Terms of Service</Link> and the <Link href="/legal/refunds" target="_blank" className="underline">Refund &amp; Withdrawal Policy</Link>.</span></label>
    <label className="mt-3 flex items-start gap-2.5 text-sm leading-relaxed"><input type="checkbox" name="waiveWithdrawal" required checked={waived} onChange={event => setWaived(event.target.checked)} className="mt-1 size-4 shrink-0 accent-ink"/><span>I ask you to add the credits right away and understand that I lose the right of withdrawal for the credits I use.</span></label>
    <p className="hint mt-2 ml-6">Unused purchased credits stay refundable as described in the <Link href="/legal/refunds" target="_blank" className="underline">Refund &amp; Withdrawal Policy</Link>. We confirm both choices in your order email.</p>
    <div className="mt-6 flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between"><div><p className="text-lg">Total: <strong>{selectionValid ? money(selected.monthlyCents) : '—'}</strong></p><p className="hint">{selectionValid ? `${selected.credits.toLocaleString('en-US')} credits · ` : ''}Secure checkout by Wemopay</p></div><button type="submit" disabled={pending || !selectionValid || !termsAccepted || !waived} className="btn-primary p-4 rounded-lg">{pending ? 'Opening secure checkout…' : !selectionValid ? 'Choose a valid quantity' : !termsAccepted || !waived ? 'Tick both boxes to pay' : `Pay ${money(selected.monthlyCents)} →`}</button></div>
    {state.error && <p role="alert" className="text-danger mt-3 text-sm">{state.error}</p>}
  </form>;
}
