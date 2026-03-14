import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center px-4">
        <h1 className="text-2xl font-semibold text-text-primary mb-2">
          Credd AI
        </h1>
        <p className="text-text-muted mb-6">
          Financial infrastructure for AI agents
        </p>
        <Link
          href="/overview"
          className="inline-flex items-center justify-center rounded-button bg-accent-primary px-4 py-2.5 text-sm font-medium text-white hover:bg-accent-primary-hover transition-colors"
        >
          Go to dashboard
        </Link>
      </div>
    </main>
  );
}
