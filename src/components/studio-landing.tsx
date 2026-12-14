"use client";
import { ChevronRight, ImagePlus, Film, Aperture, MessageSquare, Send, Coins, Check, ChevronDown, Ratio, ShoppingBag, Wallet, PackageCheck, RotateCcw } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { CreativeOrbit } from "./creative-orbit";
import { MotionWall, MotionFeature } from "./motion-wall";
import type { CreditRates, VideoQualityPrice } from "@/lib/billing-types";
import { usd, videoCredits, videoRuleText } from "@/lib/pricing";
import { showcaseImages, usesStockMedia } from "@/lib/showcase";

const scene = (id: number) => `/media/studio/scene-${String(id).padStart(2, "0")}`;
const large = (id: number) => `${scene(id)}-large.webp`;

/** Every mode of the workspace, with the same names. Links open the mode directly. */
const modes = [
  { id: "marketplace_card", title: "Listing cards", text: "Marketplace cards with a clean background, a headline and a badge, sized for Amazon, eBay, Etsy or Shopify." },
  { id: "product_shot", title: "Product photography", text: "Studio and in-context shots of your product from one photo." },
  { id: "avatar", title: "Portraits & avatars", text: "Business headshots and avatars from 1–3 selfies." },
  { id: "text_to_image", title: "Text to image", text: "Any image from a description, no photo needed. Photoreal, concept art, brand visuals or a moodboard in 1:1, 4:5 or 16:9." },
  { id: "social_cover", title: "Social covers", text: "Vertical 9:16 covers for Reels, Shorts and TikTok." },
  { id: "ad_creative", title: "Ad creatives", text: "One brief, 2 to 4 different variations for your A/B test." },
  { id: "presentation_visual", title: "Presentation visuals", text: "Wide 16:9 visuals for slides, pitches and client decks." },
  { id: "video_ad", title: "Video", text: "Short videos from 2 to 60 seconds: product demos, unboxing, lifestyle scenes and b-roll." },
];

const audiences = [
  { name: "Designers", label: "FROM MOODBOARD TO CAMPAIGN", title: "Less searching.\nMore creating.", text: "Turn ideas into visual directions with Text to image: photoreal scenes, concept art, brand visuals and moodboards, no photo needed.", tags: ["Concept art", "Brand visuals", "Moodboard"], mode: "text_to_image", image: large(11), prompt: "Fashion portrait, amber light, translucent sunglasses, editorial" },
  { name: "UGC creators", label: "CONTENT WITH CHARACTER", title: "Fresh content.\nYour own rhythm.", text: "Make vertical 9:16 covers for Reels, Shorts and TikTok, and short lifestyle videos from a description or a product photo.", tags: ["Social covers 9:16", "Short videos", "Lifestyle scenes"], mode: "social_cover", image: "/media/editorial/home-creator.webp", prompt: "A silver camera, lavender tabletop, warm afternoon light" },
  { name: "E-commerce", label: "YOUR PRODUCT, IN THE SPOTLIGHT", title: "Your product.\nA new perspective.", text: "From one product photo: listing cards in your marketplace's size, studio and lifestyle shots, and a short product demo video.", tags: ["Listing cards", "Product photography", "Product demo video"], mode: "marketplace_card", image: large(2), prompt: "Amber glass perfume, a splash of water, studio product photography" },
  { name: "Marketers", label: "MORE IDEAS TO PUT TO THE TEST", title: "One hypothesis.\nMore possibilities.", text: "Ad creatives give 2 to 4 different variations from one brief, in 1:1, 4:5, 9:16 or 16:9, ready to compare in an A/B test.", tags: ["Ad creatives", "2–4 variations", "A/B tests"], mode: "ad_creative", image: large(3), prompt: "A white sneaker floating in space, orange backdrop, soft shadows" },
  { name: "Studios & teams", label: "ONE SHARED CREATIVE VISION", title: "A bigger idea.\nA complete story.", text: "Wide 16:9 presentation visuals for title slides, concepts and scenes, plus moodboards to agree on a direction before production.", tags: ["Presentation visuals 16:9", "Pitches", "Moodboard"], mode: "presentation_visual", image: "/media/editorial/home-studio.webp", prompt: "An ivory sailboat, turquoise alpine lake, sculptural pink clouds" },
];

const reasons = [
  { icon: Wallet, title: "Pay once, no subscription", text: "Buy credits when you need them. No monthly plan, and purchased credits do not expire while your account is open." },
  { icon: PackageCheck, title: "Made for product listings", text: "Ready modes for marketplace cards, product photos and portraits. Upload a photo and get an image in the size your marketplace needs." },
  { icon: RotateCcw, title: "Pay only for results", text: "Credits are reserved when you start and returned automatically if a generation fails." },
];

const whole = (value: number) => Math.floor(value).toLocaleString("en-US");

function faqs(starter: number | undefined, video: VideoQualityPrice[]) {
  const qualities = video.map(item => `${item.title} (${item.creditsPerSecond} credits per second)`).join(" and ");
  return [
    ["Do I need to be good at writing prompts?", "Start with everyday language: your subject, lighting, mood, and style. A more specific description helps shape the direction. Every mode in the workspace has ready-made suggestions to start from."],
    ["What can I create with intexa-ai.com?", "Listing cards, product photos, portraits, images from text, social covers, ad creatives, presentation visuals and short videos. Choose your format in the workspace."],
    ["Can I use the results commercially?", "Yes. You may use the results commercially if you hold the rights to the materials you upload. Details are in the Terms of Service."],
    ["How do credits work?", `Credits are units used for generation. Usage depends on the number of images and video length.${qualities ? ` Video comes in two qualities: ${qualities}.` : ""} The exact cost is shown before you generate. Each package is a one-time payment, and the price list above shows what each generation costs.`],
    ["How do I get started?", `Create an account and you receive ${starter ? `${starter.toLocaleString("en-US")} free starter credits` : "free starter credits"}. Open your workspace to generate images and videos, and buy a package whenever you need more.`],
  ] as const;
}

function packageContents(credits: number, cents: number, rates: CreditRates) {
  const each = cents > 0 ? ` at ${usd(Math.ceil(cents / credits * rates.imageCredits))} each` : "";
  const images = `Up to ${whole(credits / rates.imageCredits)} images${each}`;
  // The free credits are for trying images: the Explorer card promises images only
  if (cents <= 0) return [images, "Personal gallery"];
  const standard = rates.video.find(item => item.id === "standard") ?? rates.video[0];
  return [
    images,
    ...(standard ? [`Or up to ${whole(Math.floor(credits / standard.creditsPerSecond / standard.stepSeconds) * standard.stepSeconds)} seconds of ${standard.title} video`] : []),
    "Personal gallery",
  ];
}

function RateTable({ rates, centsPerCredit }: { rates: CreditRates; centsPerCredit: number }) {
  const from = (creditsValue: number) => Number.isFinite(centsPerCredit) ? <span>from {usd(Math.ceil(creditsValue * centsPerCredit))}</span> : null;
  return <div className="rate-table">
    <h3>What each generation costs</h3>
    <dl>
      <div><dt>Image</dt><dd>{rates.imageCredits} credits{from(rates.imageCredits)}</dd></div>
      {rates.video.map(item => <div key={item.id}>
        <dt>Video, {item.title} <small>{item.resolution}</small></dt>
        <dd>{item.creditsPerSecond} credits / second{from(item.creditsPerSecond)}</dd>
      </div>)}
    </dl>
    {rates.video.length > 0 && <ul className="rate-rules">
      {rates.video.map(item => <li key={item.id}><b>{item.title}:</b> {videoRuleText(item)}.</li>)}
      <li>Example: a 5-second video costs {rates.video.map(item => `${videoCredits(5, item)} credits in ${item.title}`).join(" or ")}.</li>
    </ul>}
  </div>;
}

function Arrow() { return <ChevronRight size={18} aria-hidden="true" />; }

export function StudioLanding({ startHref, signedIn, plans, rates }: { startHref: string; signedIn: boolean; plans: { id: string; credits: number; monthlyCents: number }[]; rates: CreditRates | null }) {
  const [paused, setPaused] = useState(false);
  const [audience, setAudience] = useState(0);
  const modeHref = (id: string) => signedIn ? `/dashboard/${id}` : `/register?next=${encodeURIComponent(`/dashboard/${id}`)}`;

  const selected = audiences[audience];
  const centsPerCredit = Math.min(...plans.filter(plan => plan.monthlyCents > 0 && plan.credits > 0).map(plan => plan.monthlyCents / plan.credits));
  const starter = plans.find(plan => plan.monthlyCents === 0)?.credits;
  return <div className="studio">
    <section className="studio-hero" aria-labelledby="hero-title"><MotionWall paused={paused} setPaused={setPaused} /><div className="hero-shade" /><div className="hero-content"><div className="hero-eyebrow"><span className="live-dot" /> YOUR IMAGINATION. ON SCREEN.</div><h1 id="hero-title"><span>Imagine it.</span><span>Make it <em>real.</em></span></h1><p>AI images and short videos for your products,<br />made from one photo or a few words.</p><div className="hero-actions"><Link href={startHref} className="studio-button lime">Start creating <Arrow /></Link><a href="#possibilities" className="hero-secondary"><span className="play-icon">▷</span> Explore the possibilities</a></div><span className="hero-note">{starter ? `${starter.toLocaleString("en-US")} free credits when you sign up` : "Free credits when you sign up"}</span></div><a className="hero-scroll" href="#possibilities" aria-label="Explore capabilities">↓</a></section>
    <div className="format-strip"><span>LESS BUSYWORK. MORE IMAGINATION.</span><div><span>IMAGE GENERATION</span><i aria-hidden="true">·</i><span>VIDEO GENERATION</span><i aria-hidden="true">·</i><span>8 READY MODES</span><i aria-hidden="true">·</i></div></div>
    <section id="possibilities" className="studio-section possibilities">
      <div className="section-heading"><div><span className="section-kicker">01 / CREATIVITY, UNFRAMED</span><h2>Don’t search for the image.<br /><span className="muted-heading">Create it.</span></h2></div><p>From a clean listing card to the impossible scene.<br />Every mode below is in your workspace.</p></div>
      <div className="possibility-grid"><a className="feature-card feature-image" href="#modes"><Image src="/media/editorial/home-feature.webp" alt="Sculptural ceramic vase with kumquats in rippling sunlight" fill quality={90} sizes="(max-width: 700px) 100vw, 58vw" /><div className="feature-top"><span className="glass-tag">TEXT → IMAGE</span><span className="round-arrow"><ImagePlus size={20} aria-hidden="true" /></span></div><div className="feature-caption"><span>01 — IMAGES</span><h3>Any image.<br />Your rules.</h3><p>Product shots, listing cards, covers and scenes from a description.</p></div></a><MotionFeature /></div>
      <div className="capability-row"><span><ImagePlus size={18} aria-hidden="true" /> Text to image</span><span><Film size={18} aria-hidden="true" /> Photo to video</span><span><Ratio size={18} aria-hidden="true" /> 1:1 · 4:5 · 9:16 · 16:9</span><span><ShoppingBag size={18} aria-hidden="true" /> Amazon, eBay, Etsy, Shopify</span></div>
      <div id="modes" className="mode-grid">{modes.map(mode => <Link key={mode.id} href={modeHref(mode.id)} className="mode-card"><h3>{mode.title}</h3><p>{mode.text}</p><span>Try it <Arrow /></span></Link>)}</div>
      {/* The hero tiles and section photos stay stock even when the gallery below has real results */}
      <p className="stock-note">{usesStockMedia
        ? "Photos and clips on this page are illustrative stock and editorial examples, not results from the workspace."
        : "Results under “Made with Intexa” were made in the workspace. Other photos and clips on this page are illustrative stock and editorial examples."}</p>
    </section>
    {showcaseImages.length > 0 && <section id="made-with-intexa" className="studio-section showcase-section" aria-labelledby="showcase-title">
      <div className="section-heading"><div><span className="section-kicker">MADE WITH INTEXA</span><h2 id="showcase-title">Real results.<br /><span className="muted-heading">Real prompts.</span></h2></div><p>Every picture below was made in the workspace,<br />with the prompt that was typed.</p></div>
      <div className="showcase-grid">{showcaseImages.map(item => <figure key={item.src}><Image src={item.src} alt={item.alt} width={item.width} height={item.height} sizes="(max-width: 700px) 100vw, (max-width: 1050px) 50vw, 25vw" /><figcaption><b>Made with {item.mode}</b>Prompt: “{item.prompt}”</figcaption></figure>)}</div>
    </section>}
    <section id="use-cases" className="audience-section"><div className="studio-section"><div className="section-heading"><div><span className="section-kicker">02 / MADE FOR YOUR KIND OF WORK</span><h2>Your craft.<br /><span className="muted-heading">New possibilities.</span></h2></div><p>For the makers, the storytellers,<br />the sellers, and the what-if thinkers.</p></div><div className="audience-tabs" role="tablist" aria-label="Use cases">{audiences.map((item, index) => <button role="tab" id={`audience-tab-${index}`} aria-controls="audience-panel" aria-selected={index === audience} tabIndex={index === audience ? 0 : -1} key={item.name} onClick={() => setAudience(index)} onKeyDown={event => { const next = event.key === "ArrowRight" ? (index + 1) % audiences.length : event.key === "ArrowLeft" ? (index + audiences.length - 1) % audiences.length : event.key === "Home" ? 0 : event.key === "End" ? audiences.length - 1 : null; if (next !== null) { event.preventDefault(); setAudience(next); document.getElementById(`audience-tab-${next}`)?.focus(); } }}>{item.name}<ChevronRight size={15} aria-hidden="true" /></button>)}</div><div className="audience-panel" role="tabpanel" id="audience-panel" aria-labelledby={`audience-tab-${audience}`}><div className="audience-copy" key={selected.name}><span className="section-kicker">{selected.label}</span><h3>{selected.title.split("\n").map(line => <span key={line}>{line}</span>)}</h3><p>{selected.text}</p><div className="tag-list">{selected.tags.map(tag => <span key={tag}>{tag}</span>)}</div><Link href={modeHref(selected.mode)} className="text-link">Open {modes.find(mode => mode.id === selected.mode)?.title} <Arrow /></Link></div><div className="audience-visual"><Image key={selected.image} src={selected.image} alt={selected.prompt} fill quality={90} sizes="(max-width: 700px) 100vw, 50vw" /><div className="prompt-card"><span><MessageSquare size={13} aria-hidden="true" /> YOUR IDEA</span><p>{selected.prompt}</p><span className="prompt-enter"><Send size={16} aria-hidden="true" /></span></div><span className="visual-label">ILLUSTRATIVE EXAMPLE</span></div></div></div></section>
    <section id="how-it-works" className="studio-section how-section"><div className="section-heading"><div><span className="section-kicker">03 / FROM WHAT IF TO RIGHT HERE</span><h2>A little imagination.<br /><span className="muted-heading">Three simple steps.</span></h2></div><Link href={startHref} className="studio-button outlined">Give it a try <Arrow /></Link></div><div className="steps-grid"><article><div className="step-visual prompt-demo"><span><MessageSquare size={14} aria-hidden="true" /> Describe your idea</span><p>An orange floating in space,<br />a chrome ribbon, soft light<span className="typing-caret" aria-hidden="true">|</span></p><span className="demo-send">↑</span></div><div className="step-title"><span>01</span><h3>Add a photo or describe it</h3></div><p>Upload a product photo, or describe what you want to see. A few words or a detailed vision.</p></article><article><div className="step-visual settings-demo"><div><span>Mode</span><b>Text to image <ChevronDown size={13} aria-hidden="true" /></b></div><div><span>Style</span><b>Photoreal <Aperture size={13} aria-hidden="true" /></b></div><div><span>Aspect ratio</span><span className="ratio-options"><i>1:1</i><i className="active">4:5</i><i>16:9</i></span></div></div><div className="step-title"><span>02</span><h3>Choose a mode and a style</h3></div><p>Pick a mode, a style and a format. The price in credits is shown before you start.</p></article><article><div className="step-visual result-demo"><Image src={large(8)} alt="An orange suspended in a floating chrome ribbon" fill quality={90} sizes="(max-width: 700px) 100vw, 30vw" /><span><Check size={13} aria-hidden="true" /> Saved in Your creations</span></div><div className="step-title"><span>03</span><h3>Get your result</h3></div><p>Download it, or build on the idea. Every result is saved in Your creations.</p></article></div></section>
    <section id="why" className="studio-section why-section" aria-labelledby="why-title"><div className="section-heading"><div><span className="section-kicker">04 / WHY INTEXA-AI.COM</span><h2 id="why-title">Why intexa-ai.com</h2></div></div><div className="why-grid">{reasons.map(({ icon: Icon, title, text }) => <article key={title}><Icon size={22} aria-hidden="true" /><h3>{title}</h3><p>{text}</p></article>)}</div></section>
    <section id="pricing" className="pricing-section"><div className="studio-section"><div className="pricing-heading"><span className="section-kicker">05 / ROOM FOR YOUR IMAGINATION</span><h2>Big ideas?<br /><span className="muted-heading">There’s a package for that.</span></h2><p>Pay once. No subscription.</p></div><div className="pricing-grid">{[
      { name: "Explorer", description: "For your first what-if.", cta: "Start exploring" },
      { name: "Creator", description: "For your everyday creative flow.", cta: "Choose Creator" },
      { name: "Studio", description: "For bigger ideas and more output.", cta: "Choose Studio" },
    ].map((copy, index) => { const pricing = plans.find(item => item.id === copy.name.toLowerCase()); if (!pricing) return null; const plan = { ...copy, credits: pricing.monthlyCents > 0 ? `${pricing.credits.toLocaleString("en-US")} credits per package` : `${pricing.credits.toLocaleString("en-US")} free credits on sign-up`, items: rates ? packageContents(pricing.credits, pricing.monthlyCents, rates) : [] }; return <article key={plan.name} className={`price-card ${index === 1 ? "featured" : ""}`}><div className="plan-title"><h3>{plan.name}</h3>{index === 1 && <span>MOST POPULAR</span>}</div><p className="plan-description">{plan.description}</p><div className="price">{pricing.credits.toLocaleString("en-US")} <span>credits<small> / package</small></span></div><div className="billing-note">{pricing.monthlyCents > 0 ? `${usd(pricing.monthlyCents)} USD · one-time payment` : "Free starter credits"}</div><Link href={pricing.monthlyCents > 0 ? `/dashboard/billing?plan=${pricing.id}` : startHref} className={`studio-button ${index === 1 ? "lime" : "outlined"}`}>{pricing.monthlyCents > 0 ? "Buy credits" : plan.cta}<Arrow /></Link><div className="credits"><Coins size={15} aria-hidden="true" /> {plan.credits}</div><ul>{plan.items.map(item => <li key={item}><span aria-hidden="true">✓</span>{item}</li>)}</ul></article>; })}</div>{rates && plans.length > 0 && <RateTable rates={rates} centsPerCredit={centsPerCredit} />}{plans.length === 0 && <p className="pricing-note">Pricing is temporarily unavailable. Please check back shortly.</p>}<p className="pricing-note">Need a different amount? Choose your own number of credits at checkout, from 250 to 25,000, at the same per-credit prices. Generation prices are shown in credits before you start. Secure card checkout by Wemopay. No recurring subscription.</p></div></section>
    <section id="faq" className="studio-section faq-section"><div><span className="section-kicker">06 / A LITTLE MORE CLARITY</span><h2>Good<br />questions.</h2><p>Still unsure? <Link href="/contact" className="inline-link">Write to us</Link>.</p></div><div className="faq-list">{faqs(starter, rates?.video ?? []).map(([question, answer]) => <details key={question}><summary>{question}<span aria-hidden="true">+</span></summary><p>{answer}{question.startsWith("Can I use") && <> <Link href="/legal/terms" className="inline-link">Read the Terms of Service</Link>.</>}</p></details>)}</div></section>
    <section className="closing-section"><span className="section-kicker">THE NEXT FRAME IS YOURS</span><h2>So, what will<br />you make <em>possible?</em></h2><Link href={startHref} className="studio-button dark">Start creating <Arrow /></Link><CreativeOrbit /></section>
  </div>;
}
