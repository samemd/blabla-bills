import Link from "next/link";

export function Header() {
  return (
    <header className="mx-auto flex max-w-5xl px-6 py-6">
      <div className="flex items-center gap-3">
        <Link
          href="/"
          className="flex h-9 font-bold w-9 items-center justify-center rounded-md bg-primary text-primary-foreground"
        >
          BB
        </Link>
        <Link href="/" className="text-xl font-semibold text-foreground">
          BlablaBills
        </Link>
      </div>
    </header>
  );
}
