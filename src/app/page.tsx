"use client";

import { NewYearCountdown } from "@/components/christmas/NewYearCountdown";
import { HeroSection } from "@/components/home/HeroSection";
import { HowItWorksSection } from "@/components/home/HowItWorksSection";
import { HubSectionsGrid } from "@/components/home/HubSectionsGrid";
import { useFamilyPlatform } from "@/components/providers/FamilyPlatformProvider";

export default function HomePage() {
  const { snapshot } = useFamilyPlatform();

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-12 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <HeroSection />
      <NewYearCountdown targetDateIso={snapshot.timeGate.revealUnlockAtIso} />
      <HubSectionsGrid />
      <HowItWorksSection />
    </div>
  );
}
