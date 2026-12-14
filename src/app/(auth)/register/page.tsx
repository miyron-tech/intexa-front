import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { RegisterForm } from "./register-form";

export const metadata: Metadata = pageMetadata("/register", "Create account", "Create a free intexa-ai.com account and get free starter credits to make AI images and videos for your products.");

export default async function RegisterPage({ searchParams }: PageProps<"/register">) {
  const { next } = await searchParams;
  return (
    <>
      <h1 className="mb-6 text-2xl font-bold">Create account</h1>
      <RegisterForm next={typeof next === "string" ? next : undefined} />
      <p className="mt-6 text-center text-sm text-ink-muted">
        Already have an account?{" "}
        <Link href={typeof next === "string" ? `/login?next=${encodeURIComponent(next)}` : "/login"} className="font-medium text-ink hover:underline">
          Sign in
        </Link>
      </p>
    </>
  );
}
