import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";

type PlayState = "beam-sweep" | "underline-unfurl" | "write-letters" | "pulse-glow" | "static-hold" | "fade-out";

interface AnimatedLetterProps {
  char: string;
  delay: number;
  active: boolean;
  isEmerald?: boolean;
}

const AnimatedLetter: React.FC<AnimatedLetterProps> = ({ char, delay, active, isEmerald }) => {
  if (char === " ") {
    return <span className="inline-block">&nbsp;</span>;
  }

  return (
    <motion.span
      initial={{ opacity: 0, scale: 0.85 }}
      animate={
        active
          ? {
              opacity: 1,
              scale: 1,
              color: isEmerald ? "#10b981" : "#ffffff",
              textShadow: [
                "0 0 0px rgba(245, 158, 11, 0)",
                "0 0 14px rgba(245, 158, 11, 1), 0 0 28px rgba(245, 158, 11, 0.7)", // soft golden halo
                "0 0 2px rgba(245, 158, 11, 0)", // settles down
              ],
            }
          : { opacity: 0 }
      }
      transition={
        active
          ? {
              opacity: { duration: 0.25, delay },
              scale: { type: "spring", stiffness: 260, damping: 16, delay },
              color: { duration: 0.3, delay },
              textShadow: { duration: 0.9, delay, times: [0, 0.25, 1] },
            }
          : {}
      }
      className="inline-block font-extrabold select-none"
    >
      {char}
    </motion.span>
  );
};

export function HeroAnimatedHeading() {
  const [playState, setPlayState] = useState<PlayState>("beam-sweep");

  useEffect(() => {
    let timers: NodeJS.Timeout[] = [];

    const startSequence = () => {
      // 0s - 1.2s: Beam Sweep stage
      setPlayState("beam-sweep");

      // 1.2s: Underline Unfurl stage
      timers.push(
        setTimeout(() => {
          setPlayState("underline-unfurl");
        }, 1200)
      );

      // 2.2s: Write letters stage (Master Your Gig Taxes.)
      timers.push(
        setTimeout(() => {
          setPlayState("write-letters");
        }, 2200)
      );

      // 5.2s: Sync pulse glow
      timers.push(
        setTimeout(() => {
          setPlayState("pulse-glow");
        }, 5200)
      );

      // 6.5s: Hold static
      timers.push(
        setTimeout(() => {
          setPlayState("static-hold");
        }, 6500)
      );

      // 298.5s (4m 58.5s): Fade out
      timers.push(
        setTimeout(() => {
          setPlayState("fade-out");
        }, 298500)
      );
    };

    // Run first sequence
    startSequence();

    // Loop interval of 5 minutes (300,000 ms)
    const mainInterval = setInterval(() => {
      startSequence();
    }, 300000);

    return () => {
      clearInterval(mainInterval);
      timers.forEach(clearTimeout);
    };
  }, []);

  // Split strings into chars for stagger write
  const masterYourChars = "Master Your".split("");
  const gigTaxesChars = "Gig Taxes.".split("");

  // Calculate stagger offsets
  const masterYourStartDelay = 0; // Relative to write-letters start (t=2.2)
  const masterYourLetterDelay = 0.08; // Duration between letters

  const gigTaxesStartDelay = masterYourChars.length * masterYourLetterDelay + 0.15; // Small breath before "Gig Taxes."
  const gigTaxesLetterDelay = 0.1;

  const isLettersActive =
    playState === "write-letters" || playState === "pulse-glow" || playState === "static-hold";

  return (
    <div className="relative select-none py-4 w-full flex flex-col items-center justify-center">
      <style>{`
        /* Cinematic horizontal light beam across Stop Guessing. */
        @keyframes beam-slide {
          0% { left: -30%; opacity: 0; }
          15% { opacity: 1; }
          85% { opacity: 1; }
          100% { left: 130%; opacity: 0; }
        }
        .light-beam-overlay {
          position: absolute;
          top: 0;
          height: 100%;
          width: 80px;
          background: linear-gradient(
            90deg,
            rgba(255, 255, 255, 0) 0%,
            rgba(255, 255, 255, 0.45) 25%,
            rgba(255, 255, 255, 1) 50%,
            rgba(255, 255, 255, 0.45) 75%,
            rgba(255, 255, 255, 0) 100%
          );
          filter: blur(1px) drop-shadow(0 0 10px rgba(255, 255, 255, 0.8));
          pointer-events: none;
          mix-blend-mode: overlay;
          animation: beam-slide 0.9s cubic-bezier(0.25, 1, 0.5, 1) forwards;
          animation-delay: 0.3s;
        }

        /* Continuous subtle pulse on wavy underline */
        @keyframes pulse-line-glow {
          0%, 100% { filter: drop-shadow(0 0 1px rgba(16, 185, 129, 0.4)); }
          50% { filter: drop-shadow(0 0 5px rgba(16, 185, 129, 0.8)); }
        }
        .pulse-underline-svg {
          animation: pulse-line-glow 2s ease-in-out infinite;
        }

        /* Coins moving on the wavy underline path */
        .coin-particle-flow {
          offset-path: path("M 5,12 C 40,3 75,21 110,12 C 145,3 180,21 215,12 C 250,3 285,21 320,12");
          animation: flow-coin-action 3.8s linear infinite;
          position: absolute;
          width: 7px;
          height: 7px;
          background: #fbbf24;
          border-radius: 50%;
          box-shadow: 0 0 5px #f59e0b, inset 0 0 1.5px #fff;
        }
        .coin-delay-1 { animation-delay: 0s; }
        .coin-delay-2 { animation-delay: 1.25s; }
        .coin-delay-3 { animation-delay: 2.5s; }

        @keyframes flow-coin-action {
          0% { offset-distance: 0%; opacity: 0; }
          12% { opacity: 1; }
          88% { opacity: 1; }
          100% { offset-distance: 100%; opacity: 0; }
        }
      `}</style>

      <motion.h1
        animate={{
          opacity: playState === "fade-out" ? 0 : 1,
          scale: playState === "fade-out" ? 0.97 : 1,
        }}
        transition={{ duration: 1.0, ease: "easeInOut" }}
        className="text-4xl sm:text-6xl font-display font-extrabold tracking-tight leading-tight text-center flex flex-col md:flex-row flex-wrap items-center justify-center gap-y-2 select-none"
        id="animated-hero-h1"
      >
        {/* STAGE 1: "Stop Guessing." with Light Beam and focus sweep */}
        <span className="relative inline-block mr-0 md:mr-4 overflow-visible px-2 py-1 select-none">
          <motion.span
            initial={{ opacity: 0.15, filter: "blur(5px)" }}
            animate={
              playState === "beam-sweep"
                ? {
                    // Transition to crisp focus timed around t=0.7s (middle of sweep)
                    opacity: [0.15, 0.25, 1, 1],
                    filter: ["blur(5px)", "blur(4px)", "blur(0px)", "blur(0px)"],
                  }
                : { opacity: 1, filter: "blur(0px)" }
            }
            transition={
              playState === "beam-sweep"
                ? { duration: 1.1, ease: "easeInOut", times: [0, 0.35, 0.75, 1] }
                : { duration: 0.3 }
            }
            className="inline-block text-text-primary"
          >
            Stop Guessing.
          </motion.span>

          {/* Sharp White Light Beam Sweep Overlay */}
          {playState === "beam-sweep" && <div className="light-beam-overlay" />}

          {/* STAGE 2: Wavy green underline unfurls like a stream of data */}
          <div className="absolute left-0 -bottom-2 w-full h-4 pointer-events-none overflow-visible">
            <svg
              className="w-full h-full overflow-visible"
              viewBox="0 0 325 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <motion.path
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{
                  pathLength: playState !== "beam-sweep" ? 1 : 0,
                  opacity: playState !== "beam-sweep" ? 1 : 0,
                }}
                transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                d="M 5,12 C 40,3 75,21 110,12 C 145,3 180,21 215,12 C 250,3 285,21 320,12"
                stroke="#10b981"
                strokeWidth="2.5"
                strokeLinecap="round"
                className="pulse-underline-svg"
              />
            </svg>

            {/* Glowing gold coins sliding down the wavy path representing stream of data */}
            {playState !== "beam-sweep" && (
              <>
                <div className="coin-particle-flow coin-delay-1" />
                <div className="coin-particle-flow coin-delay-2" />
                <div className="coin-particle-flow coin-delay-3" />
              </>
            )}
          </div>
        </span>

        {/* STAGE 3 & 4: "Master Your Gig Taxes." letters with golden halos and synchronous teal pulse */}
        <motion.span
          animate={
            playState === "pulse-glow"
              ? {
                  textShadow: [
                    "0 0 0px rgba(16, 185, 129, 0)",
                    "0 0 18px rgba(16, 185, 129, 0.8), 0 0 32px rgba(16, 185, 129, 0.45)", // Synchronous subtle pulse
                    "0 0 4px rgba(16, 185, 129, 0.1)",
                  ],
                }
              : playState === "static-hold"
              ? {
                  textShadow: "0 0 3px rgba(16, 185, 129, 0.08)",
                }
              : {}
          }
          transition={
            playState === "pulse-glow"
              ? { duration: 1.1, ease: "easeInOut", times: [0, 0.5, 1] }
              : { duration: 0.5 }
          }
          className="inline-flex flex-wrap items-center justify-center gap-x-2 select-none"
        >
          {/* Master Your */}
          <span className="inline-flex items-center">
            {masterYourChars.map((char, index) => {
              const charDelay = masterYourStartDelay + index * masterYourLetterDelay;
              return (
                <AnimatedLetter
                  key={`master-${index}`}
                  char={char}
                  delay={charDelay}
                  active={isLettersActive}
                  isEmerald={false}
                />
              );
            })}
          </span>

          {/* Gig Taxes. */}
          <span className="inline-flex items-center">
            {gigTaxesChars.map((char, index) => {
              const charDelay = gigTaxesStartDelay + index * gigTaxesLetterDelay;
              return (
                <AnimatedLetter
                  key={`gig-${index}`}
                  char={char}
                  delay={charDelay}
                  active={isLettersActive}
                  isEmerald={true}
                />
              );
            })}
          </span>
        </motion.span>
      </motion.h1>
    </div>
  );
}
