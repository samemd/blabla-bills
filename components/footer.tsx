import Link from "next/link";

export function Footer() {
  return (
    <footer className="mx-auto max-w-5xl px-6 pb-10 pt-8 text-center text-sm text-subtle">
      Made with ❤️ by samemd • BlablaBills •{" "}
      <Link href="/privacy" className="underline underline-offset-4">
        Privacy
      </Link>
    </footer>
  );
}
