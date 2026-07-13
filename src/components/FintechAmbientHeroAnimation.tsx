import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Car, ShoppingBag, DollarSign } from "lucide-react";

export function FintechAmbientHeroAnimation() {
  const [tick, setTick] = useState(0);

  // States controlled by the 6-second timeline
  const [greenProgress, setGreenProgress] = useState(0); // 0 to 70
  const [coralProgress, setCoralProgress] = useState(0); // 0 to 20
  const [coralOpacity, setCoralOpacity] = useState(0);
  const [coralPulse, setCoralPulse] = useState(false);
  const [isCounting, setIsCounting] = useState(false);
  
  // Tabular counter values
  const [balanceValues, setBalanceValues] = useState(["008,680", "085,653", "233,541", "149,654"]);
  const [estTax, setEstTax] = useState(320);
  const [miles, setMiles] = useState(1450);

  useEffect(() => {
    let timelineTimers: NodeJS.Timeout[] = [];
    
    const runCycle = () => {
      // 1. Reset cycle state (t = 0s)
      setGreenProgress(0);
      setCoralProgress(0);
      setCoralOpacity(0);
      setCoralPulse(false);
      setIsCounting(false);
      setBalanceValues(["008,680", "085,653", "233,541", "149,654"]);
      setEstTax(320);
      setMiles(1450);

      // Draw green arc over 2 seconds (0s - 2.0s)
      // We will let a spring or transition handle this, but setting the final value here
      setGreenProgress(70);

      // 2. Tabular counter counts up rapidly (t = 2.0s to 2.8s)
      timelineTimers.push(
        setTimeout(() => {
          setIsCounting(true);
          
          // Fast cycling effect for balance digits
          let cycleCount = 0;
          const cycleInterval = setInterval(() => {
            setBalanceValues([
              Math.floor(Math.random() * 900000 + 100000).toLocaleString("en-US", { minimumIntegerDigits: 6 }),
              Math.floor(Math.random() * 900000 + 100000).toLocaleString("en-US", { minimumIntegerDigits: 6 }),
              Math.floor(Math.random() * 900000 + 100000).toLocaleString("en-US", { minimumIntegerDigits: 6 }),
              Math.floor(Math.random() * 900000 + 100000).toLocaleString("en-US", { minimumIntegerDigits: 6 }),
            ]);
            // Incrementally count up numbers on card
            setEstTax(prev => Math.min(prev + 115, 1023));
            setMiles(prev => Math.min(prev + 1910, 12950));
            
            cycleCount++;
            if (cycleCount > 8) {
              clearInterval(cycleInterval);
              setIsCounting(false);
              setBalanceValues(["008,680", "085,653", "233,541", "149,654"]);
              setEstTax(1023);
              setMiles(12950);
            }
          }, 80);

          timelineTimers.push(
            setTimeout(() => {
              clearInterval(cycleInterval);
            }, 700)
          );
        }, 2000)
      );

      // 3. Coral arc completes circle, fades in with ease-in glow pulse (t = 3.0s)
      timelineTimers.push(
        setTimeout(() => {
          setCoralOpacity(1);
          setCoralProgress(20);
          setCoralPulse(true);
        }, 3000)
      );

      // Turn off coral glow pulse (t = 3.6s)
      timelineTimers.push(
        setTimeout(() => {
          setCoralPulse(false);
        }, 3600)
      );

      // 4. Smooth fade out towards the 6s mark to enable a seamless loop
      timelineTimers.push(
        setTimeout(() => {
          setGreenProgress(0);
          setCoralProgress(0);
          setCoralOpacity(0);
          // Let stats count down to original state
          setEstTax(320);
          setMiles(1450);
        }, 5300)
      );
    };

    // Run first iteration
    runCycle();

    // Loop interval of exactly 6 seconds
    const interval = setInterval(() => {
      runCycle();
    }, 6000);

    return () => {
      clearInterval(interval);
      timelineTimers.forEach(clearTimeout);
    };
  }, [tick]);

  // Radius = 45, Circumference = 2 * PI * 45 = 282.74
  const strokeDash = 282.74;
  const greenOffset = strokeDash - (strokeDash * greenProgress) / 100;
  const coralOffset = strokeDash - (strokeDash * coralProgress) / 100;

  return (
    <div className="relative w-full max-w-md h-[400px] flex items-center justify-center select-none overflow-visible perspective-[1200px] mx-auto md:mx-0">
      {/* Inline styles for custom premium elements, blur motion, and subtle film grain */}
      <style>{`
        /* Smooth, premium Wise-style easing curve */
        .cubic-bezier-wise {
          transition: all 2.0s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .cubic-bezier-fast {
          transition: all 0.8s cubic-bezier(0.16, 1, 0.3, 1);
        }

        /* Ambient floating / drift parallax animations */
        @keyframes float-slow-card {
          0%, 100% { transform: rotateY(-12deg) rotateX(10deg) translateZ(0px) translateY(0px); }
          50% { transform: rotateY(-14deg) rotateX(12deg) translateZ(5px) translateY(-5px); }
        }
        .floating-parallax-card {
          transform-style: preserve-3d;
          animation: float-slow-card 6s ease-in-out infinite;
        }

        @keyframes drift-icon-1 {
          0%, 100% { transform: translateY(0px) translateX(0px) rotate(0deg); }
          50% { transform: translateY(-8px) translateX(3px) rotate(3deg); }
        }
        @keyframes drift-icon-2 {
          0%, 100% { transform: translateY(0px) translateX(0px) rotate(0deg); }
          50% { transform: translateY(6px) translateX(-5px) rotate(-4deg); }
        }
        @keyframes drift-icon-3 {
          0%, 100% { transform: translateY(0px) translateX(0px) rotate(0deg); }
          50% { transform: translateY(-4px) translateX(-4px) rotate(5deg); }
        }
        .drift-car { animation: drift-icon-1 7s ease-in-out infinite; }
        .drift-bag { animation: drift-icon-2 8s ease-in-out infinite; }
        .drift-coin { animation: drift-icon-3 6.5s ease-in-out infinite; }

        /* Motion Blur effect for rapid balance counts */
        .motion-blur-digits {
          filter: blur(1.5px);
          opacity: 0.85;
          transform: scale(0.98);
          transition: filter 0.1s ease;
        }

        /* Subtle film grain overlay to give premium non-flat texture */
        .premium-grain-texture {
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E");
          opacity: 0.015;
          mix-blend-mode: overlay;
        }
      `}</style>

      {/* Floating Background Icons with Depth & Parallax Drift */}
      <div className="absolute inset-0 pointer-events-none overflow-visible">
        {/* Car Silhouette (Uber/Lyft) */}
        <div className="absolute top-[28%] left-[-8%] z-0 text-text-secondary/25 drift-car">
          <Car className="w-14 h-14" strokeWidth={1} />
        </div>

        {/* Shopping Bag (DoorDash/Instacart) */}
        <div className="absolute top-[18%] right-[-10%] z-0 text-text-secondary/25 drift-bag">
          <ShoppingBag className="w-14 h-14" strokeWidth={1} />
        </div>

        {/* Dollar Coin */}
        <div className="absolute bottom-[20%] right-[4%] z-0 text-text-secondary/25 drift-coin">
          <div className="w-11 h-11 rounded-full border border-text-secondary/25 flex items-center justify-center">
            <DollarSign className="w-6 h-6" strokeWidth={1.2} />
          </div>
        </div>
      </div>

      {/* 3D Glassmorphism Hero Card */}
      <div className="floating-parallax-card w-[290px] h-[370px] bg-white/[0.03] border border-white/[0.08] rounded-[28px] backdrop-blur-[16px] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)] overflow-hidden flex flex-col p-6 relative">
        {/* Film grain texture overlay */}
        <div className="absolute inset-0 premium-grain-texture pointer-events-none rounded-[28px]" />

        {/* Top Arc Circular Progress Visualization */}
        <div className="relative w-full h-[155px] flex items-center justify-center mt-1">
          <svg className="w-[145px] h-[145px] -rotate-90 overflow-visible" viewBox="0 0 110 110">
            {/* Background thin track */}
            <circle
              cx="55"
              cy="55"
              r="45"
              className="stroke-white/[0.04]"
              strokeWidth="5"
              fill="none"
            />

            {/* Emerald Green Progress Arc */}
            <motion.circle
              cx="55"
              cy="55"
              r="45"
              className="stroke-emerald cubic-bezier-wise"
              strokeWidth="5"
              strokeDasharray={`${strokeDash}`}
              strokeDashoffset={greenOffset}
              strokeLinecap="round"
              fill="none"
              style={{
                filter: "drop-shadow(0 0 6px rgba(16, 185, 129, 0.45))",
              }}
            />

            {/* Coral Red Tax Progress Arc (Completed Circle Portion) */}
            <motion.circle
              cx="55"
              cy="55"
              r="45"
              className="stroke-coral cubic-bezier-fast"
              strokeWidth="5"
              strokeDasharray={`${strokeDash}`}
              strokeDashoffset={coralOffset}
              // Rotates starting exactly at the end of green arc (~70%)
              transform="rotate(252 55 55)"
              strokeLinecap="round"
              fill="none"
              style={{
                opacity: coralOpacity,
                filter: coralPulse
                  ? "drop-shadow(0 0 12px rgba(239, 68, 68, 0.9))"
                  : "drop-shadow(0 0 4px rgba(239, 68, 68, 0.3))",
              }}
            />
          </svg>

          {/* Central Percentage Badges & Dynamic Counter Panel */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pt-2">
            {/* Legend indicators */}
            <div className="flex items-center gap-2.5 text-[8px] font-bold text-text-secondary/80">
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald" /> 48%
              </span>
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" /> 20%
              </span>
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-coral" /> 15%
              </span>
            </div>

            {/* Rapidly counting balance/stats stack representing Bank Ledger digits */}
            <div className="mt-2.5 flex flex-col space-y-[2px] items-center">
              {balanceValues.slice(0, 3).map((val, idx) => (
                <div
                  key={idx}
                  className={`font-mono text-[9.5px] font-medium tracking-widest leading-none text-text-secondary/70 transition-all duration-75 ${
                    isCounting ? "motion-blur-digits text-emerald/60" : ""
                  }`}
                >
                  {val}
                </div>
              ))}
              <div
                className={`font-mono text-[11px] font-black tracking-widest leading-none text-text-primary mt-0.5 transition-all duration-75 ${
                  isCounting ? "motion-blur-digits text-emerald" : ""
                }`}
              >
                {balanceValues[3]}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom FinTech Bank Invoice / Statement lines */}
        <div className="mt-auto space-y-3.5 border-t border-white/[0.06] pt-5">
          {/* Est Tax Line */}
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-text-secondary">Est. Tax:</span>
            <span className="font-mono text-sm font-bold text-text-primary tracking-wide">
              ${estTax.toLocaleString("en-US")}
            </span>
          </div>

          {/* Miles Driven Line */}
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-text-secondary">Miles:</span>
            <span className="font-mono text-sm font-bold text-text-primary tracking-wide">
              {miles.toLocaleString("en-US")}
            </span>
          </div>

          {/* Deductions Line */}
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-text-secondary">Deductions:</span>
            <span className="font-mono text-sm font-bold text-emerald tracking-wide">
              $850
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
