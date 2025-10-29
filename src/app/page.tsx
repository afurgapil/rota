"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { DemoForm } from "@/components/forms/DemoForm";
import { WaitlistForm } from "@/components/forms/WaitlistForm";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { LoginForm } from "@/components/forms/LoginForm";
import { Benefits } from "@/components/sections/Benefits";
import { CTABlock } from "@/components/sections/CTABlock";
import { FAQ } from "@/components/sections/FAQ";
import { Hero } from "@/components/sections/Hero";
import { SampleTrace } from "@/components/sections/SampleTrace";
import { Solution } from "@/components/sections/Solution";

export default function Home() {
  const [waitlistOpen, setWaitlistOpen] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (searchParams?.get("signin") === "true") {
      setLoginOpen(true);
    }
  }, [searchParams]);

  const handleLoginOpenChange = (open: boolean) => {
    setLoginOpen(open);

    if (!open && searchParams?.has("signin")) {
      const nextParams = new URLSearchParams(searchParams.toString());
      nextParams.delete("signin");
      const query = nextParams.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        onOpenWaitlist={() => setWaitlistOpen(true)}
        onOpenDemo={() => setDemoOpen(true)}
        onOpenLogin={() => setLoginOpen(true)}
      />
      <main>
        <Hero
          onJoinWaitlist={() => setWaitlistOpen(true)}
          onRequestDemo={() => setDemoOpen(true)}
        />

        <WaitlistForm open={waitlistOpen} onOpenChange={setWaitlistOpen} />
        <DemoForm open={demoOpen} onOpenChange={setDemoOpen} />
        <LoginForm open={loginOpen} onOpenChange={handleLoginOpenChange} />

        <Solution />
        <Benefits />
        <SampleTrace />
        <CTABlock
          onJoinWaitlist={() => setWaitlistOpen(true)}
          onRequestDemo={() => setDemoOpen(true)}
        />
        <FAQ />
      </main>
      <Footer />
    </div>
  );
}
