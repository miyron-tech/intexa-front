/** Custom rounded lettering drawn as vectors, independent of installed fonts. */
export function Logo({ size = 30, className }: { size?: number; className?: string }) {
  return <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}><circle cx="18" cy="17" r="4.5" fill="currentColor" /><path d="M18 30V48 M31 48V29C31 16 49 16 49 29V48" stroke="currentColor" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
/** The site's name is its domain: one spelling, "intexa-ai.com", on every page. */
export function Wordmark({ className = "" }: { className?: string }) {
  return <span className={`brand-wordmark ${className}`}><span className="brand-name">intexa-ai</span><span className="brand-domain">.com</span></span>;
}
