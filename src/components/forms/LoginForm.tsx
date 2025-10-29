"use client";

import { useState } from "react";
import { signIn } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CheckCircle2, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";

interface LoginFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function LoginForm({ open, onOpenChange, onSuccess }: LoginFormProps) {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const result = await signIn(identifier.trim(), password);

    if (result.success) {
      setIdentifier("");
      setPassword("");
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("demo-auth-change"));
      }
      onSuccess?.();
      setIsSuccess(true);
      setTimeout(() => {
        setIsSuccess(false);
        onOpenChange(false);
      }, 1200);
    } else {
      setError(result.error || "Failed to sign in");
    }

    setLoading(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        {isSuccess ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center justify-center py-12 text-center px-8"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", delay: 0.1 }}
            >
              <CheckCircle2 className="h-16 w-16 text-emerald-500 mb-4" />
            </motion.div>
            <DialogTitle className="text-2xl font-bold mb-1 text-neutral-900">
              Signed in
            </DialogTitle>
            <p className="text-neutral-600">Redirecting to your dashboard…</p>
          </motion.div>
        ) : (
          <div className="px-8 py-8">
            <DialogHeader className="mb-6">
              <DialogTitle className="text-2xl font-bold text-neutral-900">
                Sign In
              </DialogTitle>
              <DialogDescription className="text-neutral-600">
                Enter your credentials to access your account
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <motion.div
                  role="alert"
                  aria-live="assertive"
                  initial={{ x: 0, opacity: 0 }}
                  animate={{ x: [0, -6, 6, -4, 4, -2, 2, 0], opacity: 1 }}
                  transition={{ duration: 0.4 }}
                  className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                  <div className="leading-snug">
                    {error}
                  </div>
                </motion.div>
              )}

              <div className="space-y-2">
                <Label htmlFor="identifier" className="text-sm font-medium text-neutral-700">
                  Username or email
                </Label>
                <Input
                  id="identifier"
                  type="text"
                  placeholder="demo@example.com"
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    if (error) setError(null);
                  }}
                  required
                  disabled={loading}
                  aria-invalid={Boolean(error)}
                  className={error ? "border-red-500 focus-visible:ring-red-500" : undefined}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm font-medium text-neutral-700">
                  Password
                </Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError(null);
                  }}
                  required
                  disabled={loading}
                  aria-invalid={Boolean(error)}
                  className={error ? "border-red-500 focus-visible:ring-red-500" : undefined}
                />
              </div>

              <Button
                type="submit"
                className="w-full h-12 text-base font-semibold bg-rota-blue hover:bg-rota-blue/90 rounded-lg shadow-sm"
                disabled={loading}
              >
                {loading ? "Signing in..." : "Sign In"}
              </Button>
            </form>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
