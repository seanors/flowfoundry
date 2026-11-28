"use client";

import { FormEvent, useId, useState } from "react";

const ACCESS_KEY = "c61728aa-ee4c-48d1-9fad-0f207c34c684";

type Status = "idle" | "loading" | "success" | "error";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type NewsletterProps = {
  /** When false, only the signup form is rendered (for dedicated pages). */
  showIntro?: boolean;
};

export function Newsletter({ showIntro = true }: NewsletterProps) {
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const reactId = useId();
  const emailFieldId = `newsletter-email-${reactId}`;
  const errorId = `newsletter-error-${reactId}`;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");

    const form = event.currentTarget;
    const formData = new FormData(form);
    const email = String(formData.get("email") || "").trim();

    if (!email || !emailPattern.test(email)) {
      setStatus("error");
      setErrorMessage("Please enter a valid email address.");
      return;
    }

    setStatus("loading");

    const payload = {
      access_key: ACCESS_KEY,
      email,
      subject: "Newsletter signup",
      from_name: "FlowFoundry Newsletter",
      botcheck: String(formData.get("botcheck") || ""),
    };

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = (await response.json()) as {
        success?: boolean;
        message?: string;
      };

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Subscription failed");
      }

      setStatus("success");
      form.reset();
    } catch {
      setStatus("error");
      setErrorMessage(
        "Something went wrong. Please try again in a moment."
      );
    }
  }

  // On the homepage the form sits on a light panel; elsewhere it sits on the dark page.
  const light = showIntro;

  const signup = (
    <>
      {status === "success" ? (
        <p
          className={`rounded-xl px-6 py-6 text-base leading-relaxed ${
            light ? "bg-white/70 text-[#0C0B12]" : "mt-8 border border-line bg-surface text-ink"
          }`}
          role="status"
          aria-live="polite"
        >
          You&apos;re subscribed. Your first workflow arrives Monday.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className={`w-full ${light ? "" : "mt-8 max-w-md"}`} noValidate>
          {/* Web3Forms honeypot — leave empty; hide from users */}
          <input
            type="checkbox"
            name="botcheck"
            className="hidden"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
          />

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-start">
            <div className="min-w-0 flex-1 text-left">
              <label htmlFor={emailFieldId} className="sr-only">
                Email address
              </label>
              <input
                id={emailFieldId}
                name="email"
                type="email"
                required
                autoComplete="email"
                inputMode="email"
                placeholder="you@work.com"
                disabled={status === "loading"}
                aria-invalid={status === "error"}
                aria-describedby={status === "error" ? errorId : undefined}
                className={`h-[52px] w-full rounded-xl border px-4 text-base focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-70 ${
                  light
                    ? "border-[#C9C6D6] bg-white text-[#0C0B12] placeholder:text-[#6B6880] focus:border-brand-violet focus:ring-brand-violet/25"
                    : "border-line bg-surface text-ink placeholder:text-ink-dim focus:border-lilac focus:ring-lilac/25"
                }`}
              />
            </div>
            <button
              type="submit"
              disabled={status === "loading"}
              className={`h-[52px] rounded-xl px-6 text-base font-semibold transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-70 sm:shrink-0 ${
                light ? "bg-[#0C0B12] text-[#F3F2F7]" : "bg-brand-violet text-white"
              }`}
            >
              {status === "loading" ? "Subscribing…" : "Subscribe"}
            </button>
          </div>

          {status === "error" && (
            <p
              id={errorId}
              className={`mt-3 text-left text-sm ${light ? "text-[#9A2A12]" : "text-automation-text"}`}
              role="alert"
            >
              {errorMessage}
            </p>
          )}
        </form>
      )}
    </>
  );

  if (!showIntro) {
    return signup;
  }

  return (
    <section id="newsletter" className="scroll-mt-20 px-6 pb-20 sm:px-8 sm:pb-24">
      <div className="ff-sweep ff-reveal mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-8 rounded-3xl bg-[#F3F2F7] px-6 py-12 text-[#0C0B12] sm:px-10 sm:py-14">
        <div className="min-w-0 flex-[1_1_380px]">
          <h2 className="font-display text-[clamp(28px,3.5vw,40px)] font-bold tracking-[-0.02em]">
            One workflow. Every Monday.
          </h2>
          <p className="mt-3 text-[17px] leading-relaxed text-[#45424F]">
            The newest workflow, one Lab note and one tool worth trying. Five minutes to read.
          </p>
        </div>
        <div className="min-w-0 flex-[1_1_380px]">{signup}</div>
      </div>
    </section>
  );
}
