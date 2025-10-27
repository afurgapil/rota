"use client";

import { useState, useEffect } from "react";
import { User } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { signOut, getCurrentUser } from "@/app/actions/auth";
import { supabase } from "@/lib/supabase";
import type { User as SupabaseUser } from "@supabase/supabase-js";

export function UserMenu() {
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Get initial user
    const fetchUser = async () => {
      const currentUser = await getCurrentUser();
      setUser(currentUser);
    };

    fetchUser();

    // Listen to auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const handleSignOut = async () => {
    setLoading(true);
    try {
      await signOut();
      setOpen(false);
    } catch (error) {
      const maybeRedirect = error as { digest?: string } | undefined;
      if (maybeRedirect?.digest === "NEXT_REDIRECT") {
        throw error;
      }
      console.error("Sign out error:", error);
      setLoading(false);
    }
  };

  if (!user) {
    return null;
  }

  const email = user.email || "";
  const name =
    user.user_metadata?.name ||
    user.user_metadata?.full_name ||
    email.split("@")[0];

  return (
    <>
      <Button variant="ghost" className="gap-2" onClick={() => setOpen(true)}>
        <User className="h-4 w-4" />
        <span className="hidden sm:inline">{name}</span>
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Account</DialogTitle>
            <DialogDescription>Manage your account settings</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <p className="text-sm font-medium">Name</p>
              <p className="text-sm text-muted-foreground">{name}</p>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium">Email</p>
              <p className="text-sm text-muted-foreground">{email}</p>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium">User ID</p>
              <p className="text-sm text-muted-foreground break-all">
                {user.id}
              </p>
            </div>

            <Button
              variant="destructive"
              onClick={handleSignOut}
              disabled={loading}
              className="w-full"
            >
              {loading ? "Signing out..." : "Sign Out"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
