"use client"

import React, { useState, useRef, useEffect } from "react"
import { useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"
import { useShellStore } from "@/lib/store/use-shell"

export function CommandLine() {
	const [isFocused, setIsFocused] = useState(false)
	const [result, setResult] = useState<{ type: "success" | "error" | "info", message: string } | null>(null)
	const router = useRouter()
	const { openSSH } = useShellStore()
	const inputRef = useRef<HTMLInputElement>(null)

	useEffect(() => {
		if (result) {
			const timer = setTimeout(() => setResult(null), 5000)
			return () => clearTimeout(timer)
		}
	}, [result])

	const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
		if (e.key === "Enter" && inputRef.current) {
			const cmd = inputRef.current.value.trim().toLowerCase()
			
			if (cmd === "cd work" || cmd === "cd projects") {
				router.push("/work")
				setResult({ type: "success", message: "NAVIGATING_TO: /WORK" })
			} else if (cmd === "cd writing" || cmd === "cd blog") {
				router.push("/writing")
				setResult({ type: "success", message: "NAVIGATING_TO: /WRITING" })
			} else if (cmd === "cd home" || cmd === "cd .." || cmd === "cd /") {
				router.push("/")
				setResult({ type: "success", message: "NAVIGATING_TO: /ROOT" })
			} else if (cmd === "ls") {
				setResult({ type: "info", message: "NODES: [WORK] [WRITING] [ABOUT] [CONTACT]" })
			} else if (cmd === "help") {
				setResult({ type: "info", message: "CMDS: CD, LS, CAT, WHOAMI, CLEAR, SSH" })
			} else if (cmd === "whoami") {
				setResult({ type: "success", message: "USER: OKYERE_JAY_ROOT" })
			} else if (cmd === "clear") {
				setResult(null)
			} else if (cmd === "cd contact" || cmd === "ssh contact") {
				setResult({ type: "info", message: "ESTABLISHING_SSH: 10.0.42.1... (PORTAL_OPEN)" })
				openSSH()
			} else if (cmd.startsWith("cat ")) {
				const target = cmd.split(" ")[1]
				setResult({ type: "info", message: `READING: ${target.toUpperCase()}.MDX... [SYSTEM_RESTRICTED]` })
			} else {
				setResult({ type: "error", message: `COMMAND_NOT_FOUND: ${cmd}` })
			}
			
			inputRef.current.value = ""
		}
	}

	return (
		<div className="relative">
			<label className="flex h-10 items-center gap-2 rounded-md border border-border bg-card/70 px-3 font-mono text-sm text-muted-foreground transition-colors focus-within:border-gold/60 focus-within:bg-card">
				<span className="text-gold font-bold shrink-0" aria-hidden="true">$</span>
				<span className="sr-only">Terminal command</span>
				<input
					ref={inputRef}
					type="text"
					onKeyDown={handleKeyDown}
					onFocus={() => setIsFocused(true)}
					onBlur={() => setIsFocused(false)}
					placeholder={isFocused ? "" : "try help, ls or cd work"}
					className="min-w-0 flex-1 bg-transparent border-none outline-none text-foreground placeholder:text-muted-foreground/60"
					spellCheck={false}
					autoComplete="off"
				/>
				<kbd className="hidden sm:inline text-small text-muted-foreground/70">enter</kbd>
			</label>

			<AnimatePresence>
				{result && (
					<motion.div
						initial={{ opacity: 0, y: 5 }}
						animate={{ opacity: 1, y: 0 }}
						exit={{ opacity: 0, y: 5 }}
						className={cn(
							"absolute top-full left-0 mt-2 rounded-md border px-3 py-2 text-small z-[200] max-w-[min(320px,85vw)] break-words",
							result.type === "success" && "bg-emerald-500/10 border-emerald-500/30 text-emerald-500",
							result.type === "error" && "bg-destructive/10 border-destructive/30 text-destructive",
							result.type === "info" && "bg-cyan-500/10 border-cyan-500/30 text-cyan-500"
						)}
					>
						<span className="mr-2">[{result.type.toUpperCase()}]</span>
						{result.message}
					</motion.div>
				)}
			</AnimatePresence>
		</div>
	)
}
