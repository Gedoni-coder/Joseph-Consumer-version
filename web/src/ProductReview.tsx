import { useState } from "react";
import { PlanModule } from "./pages/workspace/plan/PlanModule";
import { TrackModule } from "./pages/workspace/track/TrackModule";
import { ManageModule } from "./pages/workspace/manage/ManageModule";
import { GrowModule } from "./pages/workspace/grow/GrowModule";
import { GamesModule } from "./pages/workspace/games/GamesModule";
import { OnboardingFlow } from "./pages/onboarding/OnboardingFlow";
import { XpBubbleEffect } from "./components/XpBubbleEffect";
import "./product-review.css";

const screens = ["Plan", "Track", "Manage", "Grow", "Games", "Onboarding"] as const;
type Screen = typeof screens[number];

/** Local design review only; never mounted in the production application. */
export function ProductReview() {
  const [screen, setScreen] = useState<Screen>("Track");
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [complete, setComplete] = useState(false);
  return <div className="product-review">
    <header className="product-review-header">
      <div><strong>Product design review</strong><a href="/">Open working app</a></div>
      <p>Sample data only. These screens do not create accounts, connect banks or save financial records. Use fictional details.</p>
      <nav aria-label="Product review screens">{screens.map(name =>
        <button type="button" key={name} aria-pressed={screen === name} onClick={() => setScreen(name)}>{name}</button>
      )}</nav>
      {screen === "Onboarding" && <nav aria-label="Onboarding review steps">{([1, 2, 3, 4] as const).map(n =>
        <button type="button" key={n} aria-pressed={step === n} onClick={() => { setStep(n); setComplete(false); }}>Step {n}</button>
      )}</nav>}
      {complete && <p role="status">Design walkthrough complete. No account or team was created.</p>}
    </header>
    <section aria-label={`${screen} design`}>
      {screen === "Plan" && <PlanModule />}
      {screen === "Track" && <TrackModule />}
      {screen === "Manage" && <ManageModule />}
      {screen === "Grow" && <GrowModule />}
      {screen === "Games" && <GamesModule />}
      {screen === "Onboarding" && <OnboardingFlow currentStep={step} onStepChange={setStep} onComplete={() => setComplete(true)} onBackToLogin={() => { location.href = "/"; }} />}
    </section>
    <XpBubbleEffect />
  </div>;
}

// SR
