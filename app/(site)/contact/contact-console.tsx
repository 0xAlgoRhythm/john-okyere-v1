"use client"

import type React from "react"
import { useRef, useState } from "react"
import { buttonVariants } from "@/components/ui/button"
import { SubPageNav } from "@/components/ui/sub-page-nav"
import { cn } from "@/lib/utils"

export interface ContactSocial {
	label: string
	value: string
	href: string
}

interface ContactConsoleProps {
	socials: ContactSocial[]
}

type SendState = { kind: "idle" } | { kind: "sending" } | { kind: "sent" } | { kind: "error"; message: string }

const fieldClass =
	"w-full rounded-md border border-input bg-card px-3 py-2.5 text-body text-foreground outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-gold focus:ring-2 focus:ring-ring/30"
const labelClass = "text-caption font-sans font-medium text-foreground"

export function ContactConsole({ socials }: ContactConsoleProps): React.JSX.Element {
	const [state, setState] = useState<SendState>({ kind: "idle" })
	const formRef = useRef<HTMLFormElement>(null)

	const handleSubmit = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
		e.preventDefault()
		setState({ kind: "sending" })

		const formData = new FormData(e.currentTarget)
		const name = formData.get("name") || "someone"
		formData.append("access_key", process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY || "")
		formData.append("subject", `New message from ${name} via johnokyere.xyz`)
		formData.append("from_name", "johnokyere.xyz contact form")

		try {
			const response = await fetch("https://api.web3forms.com/submit", { method: "POST", body: formData })
			const data: { success?: boolean } = await response.json()
			if (data.success) {
				setState({ kind: "sent" })
				formRef.current?.reset()
			} else {
				setState({ kind: "error", message: "The message wasn't sent. Try again, or email me directly." })
			}
		} catch {
			setState({ kind: "error", message: "Couldn't reach the mail service. Check your connection and try again." })
		}
	}

	return (
		<div className="mx-auto max-w-5xl px-5 sm:px-8 py-10 md:py-16 space-y-10">
			<SubPageNav path={[{ label: "Contact" }]} />

			<div className="max-w-2xl mx-auto space-y-8">
				<div className="space-y-3">
					<h1 className="font-display text-display text-balance">Get in touch.</h1>
					<p className="text-body text-muted-foreground max-w-[60ch]">
						Hiring, a project, or a question about something I built? Send a note and I&rsquo;ll reply by email,
						usually within a day.
					</p>
				</div>

				<form
					ref={formRef}
					onSubmit={handleSubmit}
					className="space-y-5 rounded-lg border border-border bg-card/70 p-5 md:p-7"
				>
					<div className="grid grid-cols-1 md:grid-cols-2 gap-5">
						<div className="space-y-1.5">
							<label htmlFor="contact-name" className={labelClass}>
								Name
							</label>
							<input id="contact-name" name="name" required autoComplete="name" className={fieldClass} />
						</div>
						<div className="space-y-1.5">
							<label htmlFor="contact-email" className={labelClass}>
								Email
							</label>
							<input
								id="contact-email"
								name="email"
								type="email"
								required
								autoComplete="email"
								className={fieldClass}
								placeholder="you@company.com"
							/>
						</div>
					</div>

					<div className="space-y-1.5">
						<label htmlFor="contact-message" className={labelClass}>
							Message
						</label>
						<textarea
							id="contact-message"
							name="message"
							required
							rows={6}
							className={cn(fieldClass, "resize-y")}
							placeholder="What are you working on, and how can I help?"
						/>
					</div>

					<div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
						<p
							role="status"
							aria-live="polite"
							className={cn(
								"text-caption font-sans",
								state.kind === "sent" && "text-sea",
								state.kind === "error" && "text-destructive",
							)}
						>
							{state.kind === "sent" && "Message sent. I'll reply to the email you gave."}
							{state.kind === "error" && state.message}
						</p>
						<button
							type="submit"
							disabled={state.kind === "sending"}
							className={buttonVariants({ size: "lg", className: "sm:min-w-40" })}
						>
							{state.kind === "sending" ? "Sending…" : "Send message"}
						</button>
					</div>
				</form>

				<ul className="grid grid-cols-1 md:grid-cols-3 gap-3">
					{socials.map((social) => (
						<li key={social.label}>
							<a
								href={social.href}
								target="_blank"
								rel="noopener noreferrer"
								className="group block rounded-lg border border-border bg-card p-4 transition-colors hover:border-foreground/40 hover:bg-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
							>
								<div className="text-small text-muted-foreground">{social.label}</div>
								<div className="text-caption font-medium text-foreground">{social.value}</div>
							</a>
						</li>
					))}
				</ul>
			</div>
		</div>
	)
}
