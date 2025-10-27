"use client";

import { useState } from "react";

import { DemoForm } from "@/components/forms/DemoForm";
import { WaitlistForm } from "@/components/forms/WaitlistForm";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { Benefits } from "@/components/sections/Benefits";
import { CTABlock } from "@/components/sections/CTABlock";
import { FAQ } from "@/components/sections/FAQ";
import { Hero } from "@/components/sections/Hero";
import { SampleTrace } from "@/components/sections/SampleTrace";
import { Solution } from "@/components/sections/Solution";

export default function Home() {
  const [waitlistOpen, setWaitlistOpen] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        onOpenWaitlist={() => setWaitlistOpen(true)}
        onOpenDemo={() => setDemoOpen(true)}
      />
      <main>
        <Hero
          onJoinWaitlist={() => setWaitlistOpen(true)}
          onRequestDemo={() => setDemoOpen(true)}
        />

        <WaitlistForm open={waitlistOpen} onOpenChange={setWaitlistOpen} />
        <DemoForm open={demoOpen} onOpenChange={setDemoOpen} />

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
