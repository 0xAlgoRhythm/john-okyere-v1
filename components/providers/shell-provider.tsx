"use client";

import { AnimatePresence } from "framer-motion";
import { SSHPortal } from "@/components/ui/ssh-portal";
import { useShellStore } from "@/lib/store/use-shell";

export function ShellProvider() {
  const { isSSHOpen, closeSSH } = useShellStore();

  return (
    <AnimatePresence>
      {isSSHOpen && <SSHPortal isOpen={isSSHOpen} onClose={closeSSH} />}
    </AnimatePresence>
  );
}
