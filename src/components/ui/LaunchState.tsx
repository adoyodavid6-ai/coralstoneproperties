import { ButtonLink } from "@/components/ui/Button";
import { SubscribeForm } from "@/components/layout/SubscribeForm";
import { CheckShield } from "@/components/ui/icons";

/** Shown wherever listings would be while none are published. */
export function LaunchState({ category }: { category?: string | null }) {
  return (
    <div className="rounded-2xl border border-dashed border-line-strong bg-surface-raised px-6 py-14 text-center">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-accent-soft text-accent">
        <CheckShield className="h-7 w-7" />
      </span>
      <h2 className="mt-5 font-serif text-2xl font-semibold text-primary sm:text-3xl">
        Our first verified listings are being prepared
      </h2>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-soft">
        {category ? `${category}: none listed yet. ` : ""}Our team reviews every listing before it
        goes live. Leave your email and we&apos;ll tell you when the first ones are published.
      </p>
      <div className="mx-auto mt-6 max-w-md text-left">
        <SubscribeForm source={category ? `launch: ${category}`.slice(0, 40) : "launch"} tone="light" cta="Notify me" />
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <ButtonLink href="/list" variant="outline">
          List a property
        </ButtonLink>
      </div>
    </div>
  );
}
