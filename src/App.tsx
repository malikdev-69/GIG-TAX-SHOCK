import React, { useState, useEffect, useRef, FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  DollarSign, 
  MapPin, 
  ShieldCheck, 
  Lock, 
  EyeOff, 
  HelpCircle, 
  ChevronDown, 
  ChevronUp, 
  TrendingUp, 
  FileText, 
  AlertTriangle,
  RefreshCw,
  Sparkles,
  Award,
  Download,
  Mail,
  Send,
  Bookmark,
  X,
  Info,
  Scale,
  Moon,
  ArrowUp
} from "lucide-react";
import { ConfettiCanvas, ConfettiRef } from "./components/ConfettiCanvas";
import { HeroAnimatedHeading } from "./components/HeroAnimatedHeading";
import { FintechAmbientHeroAnimation } from "./components/FintechAmbientHeroAnimation";
import { GigTaxLogo } from "./components/GigTaxLogo";
import { calculateTaxes, TaxState, US_STATES } from "./lib/taxCalculations";

export default function App() {
  const [state, setState] = useState<TaxState>({
    grossIncome: 45000,
    milesDriven: 12000,
    mileageRate: 0.67,
    otherExpenses: 1500,
    selectedState: "CA",
    manualNetOverride: false,
    manualNetIncome: 35000,
  });

  const [activeTab, setActiveTab] = useState<"calculator" | "quarterly" | "state">("calculator");
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [zoomedCard, setZoomedCard] = useState<number | null>(null);
  
  // State for Essential Legal Pages
  const [activeLegalModal, setActiveLegalModal] = useState<"privacy" | "about" | "contact" | "terms" | null>(null);
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactSubject, setContactSubject] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const [contactSuccess, setContactSuccess] = useState(false);
  const [contactError, setContactError] = useState("");

  // State for Essential OLED Midnight Mode
  const [midnightMode, setMidnightMode] = useState<boolean>(() => {
    return localStorage.getItem("theme_midnight") === "true";
  });

  useEffect(() => {
    localStorage.setItem("theme_midnight", String(midnightMode));
  }, [midnightMode]);

  // Scroll to Top state and scroll event listener
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 300) {
        setShowScrollTop(true);
      } else {
        setShowScrollTop(false);
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };
  
  // Confetti trigger tracking
  const confettiRef = useRef<ConfettiRef | null>(null);
  const prevTaxSavedRef = useRef<number>(0);

  // Perform tax calculations on current state
  const results = calculateTaxes(state);

  // Trigger confetti when tax savings exceed 0, and on new $500 milestones
  useEffect(() => {
    const currentTaxSaved = results.totalTaxSaved;
    const prevTaxSaved = prevTaxSavedRef.current;

    if (currentTaxSaved > 0) {
      if (prevTaxSaved === 0) {
        // First time saving money!
        confettiRef.current?.fire();
      } else {
        // Milestone triggers: check if crossed a $500 boundary
        const prevMilestone = Math.floor(prevTaxSaved / 500);
        const currentMilestone = Math.floor(currentTaxSaved / 500);
        if (currentMilestone > prevMilestone) {
          confettiRef.current?.fire();
        }
      }
    }
    prevTaxSavedRef.current = currentTaxSaved;
  }, [results.totalTaxSaved]);

  // Handle syncing state adjustments
  const handleInputChange = (key: keyof TaxState, value: any) => {
    setState((prev) => {
      const updated = { ...prev, [key]: value };
      // If updating gross or deductions, recalculate manualNetIncome to keep synced unless manual override is set
      if (!updated.manualNetOverride && (key === "grossIncome" || key === "milesDriven" || key === "mileageRate" || key === "otherExpenses")) {
        const mileageDeduction = updated.milesDriven * updated.mileageRate;
        const totalDeductions = mileageDeduction + updated.otherExpenses;
        updated.manualNetIncome = Math.max(0, updated.grossIncome - totalDeductions);
      }
      return updated;
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const [exported, setExported] = useState(false);

  const handleExportCSV = () => {
    const stateName = US_STATES.find((s) => s.code === state.selectedState)?.name || state.selectedState;
    const stateRate = US_STATES.find((s) => s.code === state.selectedState)?.rate || 0;
    
    const formatCSVValue = (val: string | number) => {
      const str = String(val).replace(/"/g, '""');
      return `"${str}"`;
    };

    const csvRows = [
      ["USA GIG WORKER TAX SURVIVAL KIT - ESTIMATION REPORT (2026)"],
      [`Generated on`, new Date().toLocaleDateString() + " " + new Date().toLocaleTimeString()],
      [],
      ["1. INPUT PARAMETERS & USER SETTINGS"],
      ["Gross Independent Income (1099 Payouts)", state.grossIncome],
      ["Business Miles Driven", state.milesDriven],
      ["Standard IRS Mileage Deduction Rate", `${state.mileageRate} / mile`],
      ["Calculated Mileage Deduction", results.mileageDeduction],
      ["Other Business Expenses / Write-offs", state.otherExpenses],
      ["Total Business Deductions", results.totalDeductions],
      ["Taxable Net Business Profit", results.netTaxableIncome],
      ["Manual Override Enabled", state.manualNetOverride ? "Yes" : "No"],
      ["Registered Working State", `${stateName} (${state.selectedState})`],
      [],
      ["2. ESTIMATED ANNUAL TAX LIABILITY BREAKDOWN"],
      ["Self-Employment Tax (Social Security & Medicare)", results.totalSeTax],
      ["Federal Income Tax (AGI: " + results.adjustedGrossIncome.toFixed(2) + ")", results.federalIncomeTax],
      ["State Income Tax (Effective Rate: " + (stateRate * 100).toFixed(2) + "%)", results.stateIncomeTax],
      ["Total Estimated Annual Tax Liability", results.totalTaxLiability],
      ["True Cumulative Tax Burden Rate (% of Gross)", `${results.trueTotalTaxBurdenRate.toFixed(2)}%`],
      ["Net Take-Home kept Earnings (After Taxes)", results.netIncomeAfterTax],
      ["Estimated Tax Dollars Saved via Deductions", results.totalTaxSaved],
      [],
      ["3. ESTIMATED QUARTERLY PAYMENT INSTALLMENTS & DUE DATES"],
      ["Installment Period", "IRS Due Date", "Estimated Installment Due"],
      ["Q1 Payment Installment", "April 15, 2026", results.quarterlyEstimatedDue],
      ["Q2 Payment Installment", "June 15, 2026", results.quarterlyEstimatedDue],
      ["Q3 Payment Installment", "September 15, 2026", results.quarterlyEstimatedDue],
      ["Q4 Payment Installment", "January 15, 2027", results.quarterlyEstimatedDue],
      [],
      ["DISCLAIMER: This report is for educational tax planning and estimation purposes only. It is not official CPA advice. Please verify estimates with an IRS 1040-ES form or a certified tax preparer."]
    ];

    const csvContent = csvRows.map(e => e.map(formatCSVValue).join(",")).join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `gig_worker_tax_report_2026_${state.selectedState}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setExported(true);
    setTimeout(() => setExported(false), 2000);
  };

  const handleContactSubmit = (e: FormEvent) => {
    e.preventDefault();
    setContactError("");
    
    if (!contactName.trim()) {
      setContactError("Please enter your name.");
      return;
    }
    
    if (!contactEmail.trim() || !/^\S+@\S+\.\S+$/.test(contactEmail)) {
      setContactError("Please enter a valid email address.");
      return;
    }

    if (!contactSubject.trim()) {
      setContactError("Please specify a message subject.");
      return;
    }

    if (!contactMessage.trim() || contactMessage.trim().length < 10) {
      setContactError("Please write a message of at least 10 characters.");
      return;
    }

    // Simulate successful receipt
    setContactSuccess(true);
    
    if (confettiRef.current) {
      confettiRef.current.fire();
    }
  };

  return (
    <div className={`min-h-screen bg-obsidian text-text-primary flex flex-col font-sans selection:bg-emerald/20 selection:text-emerald transition-colors duration-300 ${midnightMode ? "midnight-theme" : ""}`}>
      {/* FAQ SCHEMA FOR SEO COMPLIANCE */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [
              {
                "@type": "Question",
                "name": "How do I calculate DoorDash quarterly taxes?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "To calculate DoorDash quarterly taxes, sum your total gross payouts, subtract business mileage (using the standard IRS rate) and other business expenses (like hot bags, phone service, and car accessories) to find your net taxable self-employment income. Multiply net income by 92.35% and apply the 15.3% self-employment tax rate. Add estimated federal and state income tax based on your brackets, then divide the total annual liability by four to calculate your required quarterly estimated payments."
                }
              },
              {
                "@type": "Question",
                "name": "What is the Uber driver standard mileage rate in 2026?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "The standard IRS mileage deduction for business miles driven in 2026 is 67.0 cents per mile (editable in our calculator to adapt to localized or revised rates). This standard rate covers gas, oil changes, insurance, depreciation, and general wear and tear of your vehicle. You cannot deduct actual vehicle expenses in the same year you use the standard mileage rate."
                }
              },
              {
                "@type": "Question",
                "name": "Do Instacart and Lyft drivers pay self-employment tax?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Yes. Instacart and Lyft drivers are classified as independent contractors (1099 workers). When net self-employment earnings exceed $400 in a tax year, you are legally required to pay the 15.3% self-employment tax, which covers your contribution to Social Security (12.4%) and Medicare (2.9%). This is in addition to standard federal and state income taxes."
                }
              },
              {
                "@type": "Question",
                "name": "What if I miss a quarterly estimated tax deadline?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "If you miss or underpay a quarterly estimated tax payment, the IRS may assess an underpayment penalty (IRS Form 2210). The penalty is calculated as an interest charge on the underpaid amount from the date the payment was due until the date paid. You can avoid penalties by paying at least 90% of your current year tax liability or 100% of your prior year tax liability (110% for high earners) through equal quarterly installments."
                }
              },
              {
                "@type": "Question",
                "name": "Should I track actual car expenses or mileage?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "For most gig drivers driving high mileage, the IRS standard mileage rate yields a larger tax deduction and requires far less record-keeping than tracking actual expenses (gas, repairs, insurance, depreciation). To use the standard mileage rate, you must choose to use it in the first year the car is available for business use. In later years, you can switch between standard and actual, provided you keep immaculate receipts."
                }
              },
              {
                "@type": "Question",
                "name": "How much should a gig worker save for taxes?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "A good rule of thumb is to set aside 25% to 30% of your net earnings (gross payouts minus business expenses) from every paycheck. This ensures you have ample funds accumulated to pay your federal self-employment, federal income, and state income taxes when the quarterly due dates arrive."
                }
              }
            ]
          })
        }}
      />

      <ConfettiCanvas ref={confettiRef} />

      {/* STICKY HEADER */}
      <header id="app-header" className="sticky top-0 z-40 bg-obsidian/80 backdrop-blur-md border-b border-surface-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo wordmark */}
          <div className="flex items-center space-x-2.5">
            <GigTaxLogo size={36} className="text-emerald shrink-0" />
            <span className="font-display font-extrabold text-lg sm:text-xl tracking-tight bg-gradient-to-r from-text-primary to-text-secondary bg-clip-text text-transparent inline-flex items-center overflow-hidden py-0.5">
              <motion.b
                initial={{ y: "105%" }}
                animate={{ y: 0 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="inline-block mr-1.5 font-extrabold"
              >
                GIG TAX
              </motion.b>
              <motion.span
                initial={{ y: "105%" }}
                animate={{ y: 0 }}
                transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="text-emerald font-black inline-block"
              >
                SHOCK
              </motion.span>
            </span>
          </div>

          {/* Privacy Trust Badge & OLED Midnight Mode Toggle */}
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2 px-3.5 py-1.5 rounded-full border border-emerald/20 bg-emerald/5 text-emerald text-xs font-semibold shadow-sm">
              <Lock className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
              <span className="hidden md:inline">100% Private · Zero Sign-Up · Data Stays Local</span>
              <span className="md:hidden">100% Offline & Private</span>
            </div>

            <button
              onClick={() => setMidnightMode(prev => !prev)}
              className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-full border text-xs font-bold transition-all duration-200 cursor-pointer ${
                midnightMode
                  ? "bg-amber-400/10 border-amber-400/30 text-amber-400 hover:bg-amber-400/20 shadow-md shadow-amber-400/5"
                  : "bg-surface-border/40 border-surface-border text-text-secondary hover:text-text-primary hover:bg-surface-border/80"
              }`}
              title="Toggle OLED Midnight Mode"
              id="midnight-mode-toggle"
            >
              <Moon className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span className="hidden sm:inline">{midnightMode ? "OLED: ON" : "OLED BLACK"}</span>
            </button>
          </div>
        </div>
      </header>

      {/* HERO SECTION */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <section id="hero" className="py-6 max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            {/* Left info column */}
            <div className="md:col-span-7 text-center md:text-left space-y-5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-border/60 border border-surface-border text-xs font-semibold text-text-secondary tracking-wide">
                <Sparkles className="w-3.5 h-3.5 text-emerald" />
                USA GIG WORKER SURVIVAL TOOLKIT
              </div>
              <HeroAnimatedHeading />
              <p className="text-text-secondary text-sm sm:text-base max-w-xl mx-auto md:mx-0 leading-relaxed">
                Estimate federal self-employment, income, and localized state tax liabilities. Built custom for Uber, Lyft, DoorDash, and Instacart 1099 contractors.
              </p>
            </div>
            
            {/* Right Fintech Ambient Visual Animation Column */}
            <div className="md:col-span-5 flex justify-center items-center overflow-visible">
              <FintechAmbientHeroAnimation />
            </div>
          </div>
        </section>

        {/* DATA SYNC STRIP / PRIVACY STRIP AS A BENTO GRID ROW */}
        <section id="features-strip" className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Card 1 */}
          <motion.div
            onClick={() => setZoomedCard(zoomedCard === 0 ? null : 0)}
            whileHover={{ scale: zoomedCard === 0 ? 1.07 : 1.03, y: -4 }}
            animate={{
              scale: zoomedCard === 0 ? 1.07 : 1,
              borderColor: zoomedCard === 0 ? "rgba(16, 185, 129, 0.8)" : "var(--color-surface-border)",
              boxShadow: zoomedCard === 0 
                ? "0 25px 50px -12px rgba(16, 185, 129, 0.25)" 
                : "0 10px 25px -5px rgba(0, 0, 0, 0.1)",
              zIndex: zoomedCard === 0 ? 10 : 1,
            }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className="bg-surface border rounded-2xl p-5 flex items-start space-x-4 shadow-xl cursor-pointer select-none transition-colors duration-300 relative overflow-hidden"
          >
            {zoomedCard === 0 && (
              <div className="absolute right-3 top-3 text-[9px] font-bold text-emerald uppercase tracking-wider bg-emerald/10 px-2 py-0.5 rounded-full">
                Active Zoom
              </div>
            )}
            <div className="bg-emerald-dim/20 p-3 rounded-xl text-emerald shrink-0">
              <ShieldCheck className="w-5 h-5" strokeWidth={1.5} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-text-primary">Instant Analytics</h3>
              <p className="text-xs text-text-secondary mt-1 leading-relaxed">No sign-ups or email requirements. Fill in your stats to view detailed breakdowns instantly.</p>
              {zoomedCard === 0 && (
                <motion.p
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="text-[11px] text-emerald mt-2 font-medium"
                >
                  ✓ Secure offline sandbox active · Click again to zoom out
                </motion.p>
              )}
            </div>
          </motion.div>

          {/* Card 2 */}
          <motion.div
            onClick={() => setZoomedCard(zoomedCard === 1 ? null : 1)}
            whileHover={{ scale: zoomedCard === 1 ? 1.07 : 1.03, y: -4 }}
            animate={{
              scale: zoomedCard === 1 ? 1.07 : 1,
              borderColor: zoomedCard === 1 ? "rgba(16, 185, 129, 0.8)" : "var(--color-surface-border)",
              boxShadow: zoomedCard === 1 
                ? "0 25px 50px -12px rgba(16, 185, 129, 0.25)" 
                : "0 10px 25px -5px rgba(0, 0, 0, 0.1)",
              zIndex: zoomedCard === 1 ? 10 : 1,
            }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className="bg-surface border rounded-2xl p-5 flex items-start space-x-4 shadow-xl cursor-pointer select-none transition-colors duration-300 relative overflow-hidden"
          >
            {zoomedCard === 1 && (
              <div className="absolute right-3 top-3 text-[9px] font-bold text-emerald uppercase tracking-wider bg-emerald/10 px-2 py-0.5 rounded-full">
                Active Zoom
              </div>
            )}
            <div className="bg-emerald-dim/20 p-3 rounded-xl text-emerald shrink-0">
              <EyeOff className="w-5 h-5" strokeWidth={1.5} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-text-primary">Offline Guarantee</h3>
              <p className="text-xs text-text-secondary mt-1 leading-relaxed">We utilize secure client-side computations. Your personal and business data never leaves your device.</p>
              {zoomedCard === 1 && (
                <motion.p
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="text-[11px] text-emerald mt-2 font-medium"
                >
                  ✓ No analytics trackers or telemetry running · Click again to zoom out
                </motion.p>
              )}
            </div>
          </motion.div>

          {/* Card 3 */}
          <motion.div
            onClick={() => setZoomedCard(zoomedCard === 2 ? null : 2)}
            whileHover={{ scale: zoomedCard === 2 ? 1.07 : 1.03, y: -4 }}
            animate={{
              scale: zoomedCard === 2 ? 1.07 : 1,
              borderColor: zoomedCard === 2 ? "rgba(16, 185, 129, 0.8)" : "var(--color-surface-border)",
              boxShadow: zoomedCard === 2 
                ? "0 25px 50px -12px rgba(16, 185, 129, 0.25)" 
                : "0 10px 25px -5px rgba(0, 0, 0, 0.1)",
              zIndex: zoomedCard === 2 ? 10 : 1,
            }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className="bg-surface border rounded-2xl p-5 flex items-start space-x-4 shadow-xl cursor-pointer select-none transition-colors duration-300 relative overflow-hidden"
          >
            {zoomedCard === 2 && (
              <div className="absolute right-3 top-3 text-[9px] font-bold text-emerald uppercase tracking-wider bg-emerald/10 px-2 py-0.5 rounded-full">
                Active Zoom
              </div>
                )}
            <div className="bg-emerald-dim/20 p-3 rounded-xl text-emerald shrink-0">
              <Lock className="w-5 h-5" strokeWidth={1.5} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-text-primary">Zero Remote Queries</h3>
              <p className="text-xs text-text-secondary mt-1 leading-relaxed">Your mileage, income, and deductions remain absolutely sandboxed. No tracking cookies or pixels.</p>
              {zoomedCard === 2 && (
                <motion.p
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="text-[11px] text-emerald mt-2 font-medium"
                >
                  ✓ 100% compliant local-first execution model · Click again to zoom out
                </motion.p>
              )}
            </div>
          </motion.div>
        </section>

        {/* 3-IN-1 TOOL MATRIX TABS */}
        <section id="tool-matrix" className="space-y-6">
          {/* Bento-styled horizontal tab switcher */}
          <div className="flex justify-center">
            <div className="relative flex p-1.5 bg-surface rounded-2xl border border-surface-border w-full max-w-xl shadow-lg">
              <div 
                className="absolute top-1.5 bottom-1.5 left-1.5 rounded-xl bg-emerald shadow-lg transition-transform duration-300 ease-out"
                style={{
                  width: "calc(33.333% - 6px)",
                  transform: `translateX(${
                    activeTab === "calculator" ? "0%" : activeTab === "quarterly" ? "100%" : "200%"
                  })`
                }}
              />
              <button
                onClick={() => setActiveTab("calculator")}
                className={`relative z-10 w-1/3 py-3 text-xs sm:text-sm font-bold transition-colors duration-200 rounded-xl focus:outline-none ${
                  activeTab === "calculator" ? "text-obsidian" : "text-text-secondary hover:text-text-primary"
                }`}
                aria-label="Deduction Calculator Tab"
              >
                1. Deductions
              </button>
              <button
                onClick={() => setActiveTab("quarterly")}
                className={`relative z-10 w-1/3 py-3 text-xs sm:text-sm font-bold transition-colors duration-200 rounded-xl focus:outline-none ${
                  activeTab === "quarterly" ? "text-obsidian" : "text-text-secondary hover:text-text-primary"
                }`}
                aria-label="Quarterly Estimate Tab"
              >
                2. Qtrly Estimated
              </button>
              <button
                onClick={() => setActiveTab("state")}
                className={`relative z-10 w-1/3 py-3 text-xs sm:text-sm font-bold transition-colors duration-200 rounded-xl focus:outline-none ${
                  activeTab === "state" ? "text-obsidian" : "text-text-secondary hover:text-text-primary"
                }`}
                aria-label="State Tax Burden Tab"
              >
                3. State Finder
              </button>
            </div>
          </div>

          {/* TAB 1: GIG INCOME & IRS MILEAGE DEDUCTION CALCULATOR */}
          <div className="min-h-[500px] lg:min-h-[400px]">
            <AnimatePresence mode="wait">
              {activeTab === "calculator" && (
                <motion.div
                  key="calculator"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-6"
                >
                {/* Inputs Bento Grid Component Column */}
                <div className="lg:col-span-7 bg-surface border border-surface-border rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
                  <div className="flex items-center justify-between border-b border-surface-border pb-4 mb-2">
                    <div>
                      <h2 className="text-xl font-display font-extrabold tracking-tight">Income &amp; Deductions Shield</h2>
                      <p className="text-xs text-text-secondary">Determine your actual net taxable profit after IRS standard write-offs</p>
                    </div>
                    <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald/10 border border-emerald/20 text-emerald shrink-0">Deduction Sandbox</span>
                  </div>

                  {/* Sub-Bento Box: Gross Income Input */}
                  <div className="bg-obsidian border border-surface-border rounded-2xl p-4 sm:p-5 space-y-4 hover:border-surface-border/80 transition-all duration-200">
                    <div className="flex items-center justify-between gap-4">
                      <label htmlFor="gross-income" className="text-sm font-extrabold text-text-primary flex items-center gap-2">
                        <span className="w-8 h-8 rounded-lg bg-emerald/10 border border-emerald/20 flex items-center justify-center text-emerald">
                          <DollarSign className="w-4 h-4" />
                        </span>
                        Gross Annual Gig Income
                      </label>
                      <div className="relative shrink-0">
                        <span className="absolute left-3 top-2 text-xs text-text-secondary">$</span>
                        <input
                          type="number"
                          id="gross-income-num"
                          value={state.grossIncome || ""}
                          onChange={(e) => handleInputChange("grossIncome", Math.max(0, parseInt(e.target.value) || 0))}
                          className="w-32 sm:w-36 bg-surface border border-surface-border rounded-xl pl-6 pr-3 py-1.5 text-right text-sm font-bold tabular-nums text-text-primary focus:border-emerald focus:outline-none focus:ring-1 focus:ring-emerald/30"
                          min="0"
                        />
                      </div>
                    </div>
                    <div className="pt-2">
                      <input
                        type="range"
                        id="gross-income"
                        min="0"
                        max="200000"
                        step="1000"
                        value={state.grossIncome}
                        onChange={(e) => handleInputChange("grossIncome", parseInt(e.target.value))}
                        className="w-full accent-emerald"
                        aria-label="Gross Annual Gig Income Slider"
                      />
                    </div>
                    <div className="text-[10px] text-text-secondary font-bold flex justify-between uppercase tracking-wide">
                      <span>$0 Initial</span>
                      <span>$200,000+ slider range</span>
                    </div>
                  </div>

                  {/* Sub-Bento Box: Miles Driven Input */}
                  <div className="bg-obsidian border border-surface-border rounded-2xl p-4 sm:p-5 space-y-3 hover:border-surface-border/80 transition-all duration-200">
                    <div className="flex items-center justify-between gap-4">
                      <label htmlFor="miles-driven" className="text-sm font-extrabold text-text-primary flex items-center gap-2">
                        <span className="w-8 h-8 rounded-lg bg-emerald/10 border border-emerald/20 flex items-center justify-center text-emerald">
                          <MapPin className="w-4 h-4" />
                        </span>
                        Business Miles Driven
                      </label>
                      <input
                        type="number"
                        id="miles-driven"
                        value={state.milesDriven || ""}
                        onChange={(e) => handleInputChange("milesDriven", Math.max(0, parseInt(e.target.value) || 0))}
                        className="w-32 sm:w-36 bg-surface border border-surface-border rounded-xl px-3 py-1.5 text-right text-sm font-bold tabular-nums text-text-primary focus:border-emerald focus:outline-none focus:ring-1 focus:ring-emerald/30"
                        min="0"
                      />
                    </div>
                    <p className="text-xs text-text-secondary leading-relaxed">
                      Mileage tracked while active online (searching, picking up, or delivering with Uber, Lyft, DoorDash, Instacart).
                    </p>
                  </div>

                  {/* Two Column sub-bento row for mileage rate and other write-offs */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Sub-Bento Box: Custom Mileage Rate */}
                    <div className="bg-obsidian border border-surface-border rounded-2xl p-4 space-y-2 hover:border-surface-border/80 transition-all duration-200">
                      <div className="flex items-center justify-between">
                        <label htmlFor="mileage-rate" className="text-xs font-bold text-text-secondary uppercase tracking-wider">
                          IRS Mileage Rate
                        </label>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            id="mileage-rate"
                            step="0.01"
                            min="0"
                            max="2"
                            value={state.mileageRate}
                            onChange={(e) => handleInputChange("mileageRate", parseFloat(e.target.value) || 0)}
                            className="w-16 bg-surface border border-surface-border rounded-lg px-2 py-1 text-right text-xs font-bold tabular-nums text-text-primary focus:border-emerald focus:outline-none"
                          />
                          <span className="text-xs text-text-secondary">/ mi</span>
                        </div>
                      </div>
                      <p className="text-[10px] text-text-secondary leading-normal">
                        IRS standard business rate. Check latest at <a href="https://www.irs.gov" target="_blank" rel="noopener noreferrer" className="text-emerald hover:underline">IRS.gov</a>.
                      </p>
                    </div>

                    {/* Sub-Bento Box: Other Business Expenses */}
                    <div className="bg-obsidian border border-surface-border rounded-2xl p-4 space-y-2 hover:border-surface-border/80 transition-all duration-200">
                      <div className="flex items-center justify-between">
                        <label htmlFor="other-expenses" className="text-xs font-bold text-text-secondary uppercase tracking-wider flex items-center gap-1">
                          <FileText className="w-3.5 h-3.5 text-emerald" /> Other Write-Offs
                        </label>
                        <div className="relative">
                          <span className="absolute left-2.5 top-1 text-xs text-text-secondary">$</span>
                          <input
                            type="number"
                            id="other-expenses"
                            value={state.otherExpenses || ""}
                            onChange={(e) => handleInputChange("otherExpenses", Math.max(0, parseInt(e.target.value) || 0))}
                            className="w-20 bg-surface border border-surface-border rounded-lg pl-5 pr-2 py-1 text-right text-xs font-bold tabular-nums text-text-primary focus:border-emerald focus:outline-none"
                            min="0"
                          />
                        </div>
                      </div>
                      <p className="text-[10px] text-text-secondary leading-normal">
                        Hot bags, dynamic phone billing (business %), sanitation, car chargers.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Outputs Panel Styled as a Distinct High-End Bento Box */}
                <div className="lg:col-span-5 flex flex-col space-y-6">
                  {/* Deduction summary Card */}
                  <div className="bg-surface border border-surface-border rounded-3xl p-6 flex-grow flex flex-col justify-between shadow-2xl hover:border-surface-border/80 transition-all duration-300">
                    <div className="space-y-6">
                      <div className="flex items-center justify-between border-b border-surface-border pb-3">
                        <h3 className="text-xs font-extrabold text-text-secondary uppercase tracking-widest">Deduction Breakdown</h3>
                        <span className="text-[10px] text-emerald bg-emerald/10 border border-emerald/20 px-2 py-0.5 rounded-full font-bold">Write-Off Shield</span>
                      </div>
                      
                      <div className="space-y-4">
                        <div className="flex items-center justify-between border-b border-surface-border/50 pb-3">
                          <span className="text-sm text-text-secondary">Mileage Deduction</span>
                          <span className="text-lg font-bold tabular-nums text-text-primary">
                            {formatCurrency(results.mileageDeduction)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between border-b border-surface-border/50 pb-3">
                          <span className="text-sm text-text-secondary">Other Itemized Expenses</span>
                          <span className="text-lg font-bold tabular-nums text-text-primary">
                            {formatCurrency(state.otherExpenses)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between pt-1">
                          <span className="text-sm font-bold text-emerald">Total Combined Write-Offs</span>
                          <span className="text-2xl font-black tabular-nums text-emerald">
                            {formatCurrency(results.totalDeductions)}
                          </span>
                        </div>
                      </div>

                      {/* TAX WRITE-OFF SHIELD PROGRESS BAR */}
                      {state.grossIncome > 0 && (
                        <div className="pt-2">
                          <div className="flex justify-between items-center text-xs mb-1.5">
                            <span className="text-text-secondary font-medium">Income Covered by Deductions</span>
                            <span className="font-extrabold text-emerald">
                              {Math.min(100, Math.round((results.totalDeductions / state.grossIncome) * 100))}%
                            </span>
                          </div>
                          <div className="h-2 w-full bg-obsidian border border-surface-border rounded-full overflow-hidden">
                            <div 
                              className="bg-emerald h-full rounded-full transition-all duration-500 ease-out" 
                              style={{ width: `${Math.min(100, (results.totalDeductions / state.grossIncome) * 100)}%` }}
                            />
                          </div>
                          <p className="text-[10px] text-text-secondary mt-1.5 leading-relaxed">
                            Your deductions shield <strong className="text-emerald">{Math.min(100, Math.round((results.totalDeductions / state.grossIncome) * 100))}%</strong> of gross payouts from IRS taxation!
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Net taxable output section */}
                    <div className="mt-8 pt-6 border-t border-surface-border space-y-4">
                      <div>
                        <span className="text-xs text-text-secondary uppercase tracking-wider font-extrabold">Estimated Taxable Net Income</span>
                        <div className="text-3xl sm:text-4xl font-black tabular-nums text-text-primary mt-1">
                          {formatCurrency(results.calculatedNetIncome)}
                        </div>
                        <p className="text-xs text-text-secondary mt-1 leading-normal">
                          This is your actual taxable business profit after subtracting deductions from gross payouts.
                        </p>
                      </div>

                      {/* Tax Savings Milestone indicator with micro-interactive animations */}
                      {results.totalTaxSaved > 0 && (
                        <div className="bg-emerald/5 rounded-2xl p-4 border border-emerald/20 flex items-center space-x-3 mt-2 hover:bg-emerald/10 transition-all duration-300">
                          <div className="bg-emerald-dim/40 p-2.5 rounded-xl text-emerald shrink-0">
                            <Sparkles className="w-5 h-5 animate-bounce-slow" />
                          </div>
                          <div>
                            <div className="text-xs font-black uppercase text-emerald tracking-wide">Estimated Tax Saved</div>
                            <div className="text-xl font-extrabold text-emerald tabular-nums">
                              {formatCurrency(results.totalTaxSaved)}
                            </div>
                            <p className="text-[10px] text-text-secondary mt-0.5 leading-normal">
                              Based on your write-offs shielding you from high-bracket tax rates!
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB 2: QUARTERLY ESTIMATED TAX TRACKER */}
            {activeTab === "quarterly" && (
              <motion.div
                key="quarterly"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-6"
              >
                {/* Manual Override & Settings Panel - Bento Card */}
                <div className="lg:col-span-6 bg-surface border border-surface-border rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
                  <div className="flex items-center justify-between border-b border-surface-border pb-4">
                    <div>
                      <h2 className="text-xl font-display font-extrabold tracking-tight">Quarterly Estimator &amp; Rules</h2>
                      <p className="text-xs text-text-secondary">Determine precise self-employment taxes and quarterly obligations</p>
                    </div>
                  </div>

                  {/* Auto-Sync Banner or Toggle - Sub Bento Card */}
                  <div className="p-4 rounded-2xl bg-obsidian border border-surface-border flex items-center justify-between gap-4 hover:border-surface-border/80 transition">
                    <div className="space-y-1">
                      <span className="text-xs font-bold text-emerald flex items-center gap-1.5 uppercase tracking-wider">
                        <RefreshCw className="w-3.5 h-3.5 animate-spin-slow" /> Synced from Tab 1
                      </span>
                      <p className="text-xs text-text-secondary">
                        Using Taxable Net Profit: <strong className="text-text-primary tabular-nums">{formatCurrency(results.calculatedNetIncome)}</strong>
                      </p>
                    </div>
                    <button
                      onClick={() => handleInputChange("manualNetOverride", !state.manualNetOverride)}
                      className="text-xs font-bold px-3 py-2 rounded-xl border border-surface-border bg-surface hover:bg-surface-border text-text-primary transition shrink-0"
                    >
                      {state.manualNetOverride ? "Re-enable Sync" : "Manual Override"}
                    </button>
                  </div>

                  {/* Manual Net Earnings Input (Only visible if manualNetOverride is true) */}
                  {state.manualNetOverride && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      className="space-y-2 border-l-2 border-emerald pl-4 py-1 bg-obsidian/40 p-3 rounded-r-2xl border border-surface-border"
                    >
                      <label htmlFor="manual-net-income" className="text-xs font-bold text-text-primary uppercase tracking-wide">
                        Override Taxable Net Profit ($)
                      </label>
                      <input
                        type="number"
                        id="manual-net-income"
                        value={state.manualNetIncome || ""}
                        onChange={(e) => handleInputChange("manualNetIncome", Math.max(0, parseInt(e.target.value) || 0))}
                        className="w-full bg-surface border border-surface-border rounded-xl px-3 py-2 text-sm font-bold tabular-nums text-text-primary focus:border-emerald focus:outline-none"
                      />
                      <p className="text-[10px] text-text-secondary">
                        Manually force your net business profit if computed from external tools or custom forms.
                      </p>
                    </motion.div>
                  )}

                  {/* Underpayment Warning Card - Proactive warning style */}
                  <div className="bg-coral/5 border border-coral/20 rounded-2xl p-5 flex items-start space-x-4">
                    <div className="bg-coral/10 p-2.5 rounded-xl text-coral shrink-0">
                      <AlertTriangle className="w-5 h-5" strokeWidth={2} />
                    </div>
                    <div>
                      <h4 className="text-xs font-black text-coral uppercase tracking-widest">IRS Underpayment Penalty Hazard</h4>
                      <p className="text-xs text-text-primary mt-1.5 font-medium leading-relaxed">
                        The IRS mandates quarterly estimated tax installments if you expect to owe $1,000 or more. Skipping the standard deadlines triggers interest penalties (Form 2210) even if paid in full by April filing.
                      </p>
                    </div>
                  </div>

                  {/* Tax Rules Explanation List */}
                  <div className="space-y-3 pt-2">
                    <h3 className="text-xs font-extrabold text-text-secondary uppercase tracking-wider">How Estimates are Structured</h3>
                    <ul className="text-xs text-text-secondary space-y-2.5 leading-relaxed list-inside">
                      <li className="flex items-start gap-2">
                        <span className="text-emerald font-bold mt-0.5">✓</span>
                        <span><strong className="text-text-primary font-bold">15.3% Self-Employment Tax:</strong> Levied on 92.35% of net profit to cover Social Security &amp; Medicare.</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-emerald font-bold mt-0.5">✓</span>
                        <span><strong className="text-text-primary font-bold">50% SE Tax Deduction:</strong> Lower federal income brackets by writing off half of your self-employment tax.</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-emerald font-bold mt-0.5">✓</span>
                        <span><strong className="text-text-primary font-bold">Federal Bracket Offset:</strong> Subtracted $15,000 single standard deduction allowance before tax rate tiers.</span>
                      </li>
                    </ul>
                  </div>
                </div>

                {/* Quarterly Due Timeline + Arc Circle Chart - Bento Column */}
                <div className="lg:col-span-6 flex flex-col space-y-6">
                  {/* Big Number and Arc Progress Circle Bento card */}
                  <div className="bg-surface border border-surface-border rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-center gap-6 shadow-2xl hover:border-surface-border/80 transition-all duration-300">
                    {/* Ring Visual Chart (SVG Circle) */}
                    <div className="relative w-36 h-36 flex items-center justify-center shrink-0">
                      <svg className="w-full h-full transform -rotate-90">
                        {/* Background grey ring */}
                        <circle
                          cx="72"
                          cy="72"
                          r="60"
                          stroke="#1C1C1E"
                          strokeWidth="12"
                          fill="transparent"
                          className="stroke-surface-border"
                        />
                        {/* Foreground Emerald ring (Net kept ratio) */}
                        <circle
                          cx="72"
                          cy="72"
                          r="60"
                          stroke="#00B67A"
                          strokeWidth="12"
                          fill="transparent"
                          strokeDasharray={377}
                          strokeDashoffset={
                            377 - (377 * Math.max(0, results.netIncomeAfterTax)) / (results.netTaxableIncome || 1)
                          }
                          className="transition-all duration-500 ease-out"
                        />
                        {/* Overlay Coral ring (Tax Liability portion) */}
                        <circle
                          cx="72"
                          cy="72"
                          r="60"
                          stroke="#FF5C5C"
                          strokeWidth="12"
                          fill="transparent"
                          strokeDasharray={377}
                          strokeDashoffset={
                            377 - (377 * Math.min(results.netTaxableIncome, results.totalTaxLiability)) / (results.netTaxableIncome || 1)
                          }
                          style={{
                            transform: `rotate(${(360 * Math.max(0, results.netIncomeAfterTax)) / (results.netTaxableIncome || 1)}deg)`,
                            transformOrigin: "72px 72px"
                          }}
                          className="transition-all duration-500 ease-out"
                        />
                      </svg>
                      <div className="absolute text-center">
                        <span className="text-[10px] text-text-secondary uppercase font-bold tracking-wider">Keep Profit</span>
                        <div className="text-xl font-black tabular-nums text-emerald">
                          {results.netTaxableIncome > 0
                            ? Math.round((results.netIncomeAfterTax / results.netTaxableIncome) * 100)
                            : 100}%
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2 text-center md:text-left">
                      <span className="text-xs font-bold text-text-secondary uppercase tracking-widest">Est. Qtrly Installment</span>
                      <div className="text-4xl sm:text-5xl font-black tabular-nums text-coral tracking-tight">
                        {formatCurrency(results.quarterlyEstimatedDue)}
                      </div>
                      <p className="text-xs text-text-secondary max-w-sm leading-relaxed">
                        Divide total estimated annual self-employment and federal income liability of <strong className="text-text-primary">{formatCurrency(results.totalSeTax + results.federalIncomeTax)}</strong> into four legal installments.
                      </p>
                    </div>
                  </div>

                  {/* Horizontal IRS Deadlines Timeline as a gorgeous bento card with date-badges */}
                  <div className="bg-surface border border-surface-border rounded-3xl p-6 sm:p-8 shadow-2xl">
                    <h3 className="text-xs font-extrabold text-text-secondary uppercase tracking-widest mb-6">
                      Estimated Due Dates &amp; Installments
                    </h3>
                    
                    <div className="space-y-4">
                      {/* Deadline 1 */}
                      <div className="bg-obsidian border border-surface-border rounded-2xl p-4 flex items-center justify-between gap-4 hover:border-surface-border/80 transition-all duration-200">
                        <div className="flex items-center gap-4">
                          {/* Calendar date badge */}
                          <div className="w-12 h-12 rounded-xl bg-surface border border-surface-border flex flex-col items-center justify-center font-extrabold leading-none shrink-0 shadow-inner">
                            <span className="text-[9px] text-emerald tracking-wider uppercase font-black">APR</span>
                            <span className="text-sm text-text-primary mt-1">15</span>
                          </div>
                          <div>
                            <h4 className="text-sm font-bold text-text-primary">Q1 Payment Deadline</h4>
                            <p className="text-xs text-text-secondary">April 15, 2026</p>
                          </div>
                        </div>
                        <span className="text-xs font-black tabular-nums text-text-primary bg-surface-border/80 border border-surface-border px-3 py-1.5 rounded-xl">
                          {formatCurrency(results.quarterlyEstimatedDue)}
                        </span>
                      </div>

                      {/* Deadline 2 */}
                      <div className="bg-obsidian border border-surface-border rounded-2xl p-4 flex items-center justify-between gap-4 hover:border-surface-border/80 transition-all duration-200">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-xl bg-surface border border-surface-border flex flex-col items-center justify-center font-extrabold leading-none shrink-0 shadow-inner">
                            <span className="text-[9px] text-emerald tracking-wider uppercase font-black">JUN</span>
                            <span className="text-sm text-text-primary mt-1">15</span>
                          </div>
                          <div>
                            <h4 className="text-sm font-bold text-text-primary">Q2 Payment Deadline</h4>
                            <p className="text-xs text-text-secondary">June 15, 2026</p>
                          </div>
                        </div>
                        <span className="text-xs font-black tabular-nums text-text-primary bg-surface-border/80 border border-surface-border px-3 py-1.5 rounded-xl">
                          {formatCurrency(results.quarterlyEstimatedDue)}
                        </span>
                      </div>

                      {/* Deadline 3 */}
                      <div className="bg-obsidian border border-surface-border rounded-2xl p-4 flex items-center justify-between gap-4 hover:border-surface-border/80 transition-all duration-200">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-xl bg-surface border border-surface-border flex flex-col items-center justify-center font-extrabold leading-none shrink-0 shadow-inner">
                            <span className="text-[9px] text-emerald tracking-wider uppercase font-black">SEP</span>
                            <span className="text-sm text-text-primary mt-1">15</span>
                          </div>
                          <div>
                            <h4 className="text-sm font-bold text-text-primary">Q3 Payment Deadline</h4>
                            <p className="text-xs text-text-secondary">September 15, 2026</p>
                          </div>
                        </div>
                        <span className="text-xs font-black tabular-nums text-text-primary bg-surface-border/80 border border-surface-border px-3 py-1.5 rounded-xl">
                          {formatCurrency(results.quarterlyEstimatedDue)}
                        </span>
                      </div>

                      {/* Deadline 4 */}
                      <div className="bg-obsidian border border-surface-border rounded-2xl p-4 flex items-center justify-between gap-4 hover:border-surface-border/80 transition-all duration-200">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-xl bg-surface border border-surface-border flex flex-col items-center justify-center font-extrabold leading-none shrink-0 shadow-inner">
                            <span className="text-[9px] text-emerald tracking-wider uppercase font-black">JAN</span>
                            <span className="text-sm text-text-primary mt-1">15</span>
                          </div>
                          <div>
                            <h4 className="text-sm font-bold text-text-primary">Q4 Payment Deadline</h4>
                            <p className="text-xs text-text-secondary">January 15, 2027</p>
                          </div>
                        </div>
                        <span className="text-xs font-black tabular-nums text-text-primary bg-surface-border/80 border border-surface-border px-3 py-1.5 rounded-xl">
                          {formatCurrency(results.quarterlyEstimatedDue)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB 3: USA STATE TAX SHOCK FINDER */}
            {activeTab === "state" && (
              <motion.div
                key="state"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-6"
              >
                {/* State Selection Dropdown & Info Card - Bento Card */}
                <div className="lg:col-span-6 bg-surface border border-surface-border rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
                  <div className="flex items-center justify-between border-b border-surface-border pb-4">
                    <div>
                      <h2 className="text-xl font-display font-extrabold tracking-tight">State Income Shock Finder</h2>
                      <p className="text-xs text-text-secondary">Determine localized tax adjustments for your working state</p>
                    </div>
                  </div>

                  {/* Dropdown Input wrapped in sub-bento */}
                  <div className="bg-obsidian border border-surface-border rounded-2xl p-4 sm:p-5 space-y-3">
                    <label htmlFor="state-select" className="text-xs font-extrabold text-text-secondary uppercase tracking-widest block">
                      Registered Working State
                    </label>
                    <select
                      id="state-select"
                      value={state.selectedState}
                      onChange={(e) => handleInputChange("selectedState", e.target.value)}
                      className="w-full bg-surface border border-surface-border rounded-xl px-4 py-3 text-sm text-text-primary font-bold focus:border-emerald focus:outline-none focus:ring-1 focus:ring-emerald/40"
                    >
                      {US_STATES.map((st) => (
                        <option key={st.code} value={st.code}>
                          {st.name} ({st.isTaxFree ? "No Income Tax" : `${(st.rate * 100).toFixed(2)}% flat/avg`})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Reactive Confirmation banners */}
                  {US_STATES.find((s) => s.code === state.selectedState)?.isTaxFree ? (
                    <div className="bg-emerald/5 border border-emerald/20 rounded-2xl p-5 flex items-start space-x-4 text-emerald">
                      <div className="bg-emerald/10 p-2.5 rounded-xl">
                        <Award className="w-5 h-5" strokeWidth={2} />
                      </div>
                      <div>
                        <h4 className="text-xs font-black uppercase tracking-widest">State Income Tax-Free Shield</h4>
                        <p className="text-xs text-text-primary mt-1.5 font-medium leading-relaxed">
                          Your state has <strong className="text-emerald">$0 state income taxes</strong> on gig worker independent earnings. Enjoy your savings!
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-obsidian border border-surface-border rounded-2xl p-5 flex items-start space-x-4 text-text-secondary">
                      <div className="bg-surface border border-surface-border p-2.5 rounded-xl text-text-primary">
                        <MapPin className="w-5 h-5 shrink-0" strokeWidth={1.5} />
                      </div>
                      <div>
                        <h4 className="text-xs font-black uppercase text-text-primary tracking-widest">Local State Income Tax levy</h4>
                        <p className="text-xs mt-1.5 leading-relaxed">
                          Calculated with an approximate average effective state bracket rate of{" "}
                          <strong className="text-text-primary">
                            {((US_STATES.find((s) => s.code === state.selectedState)?.rate || 0.04) * 100).toFixed(2)}%
                          </strong>.
                        </p>
                      </div>
                    </div>
                  )}

                  <p className="text-xs text-text-secondary leading-relaxed">
                    *State tax computations represent flat/estimated values to display total cumulative tax burdens. Exact state brackets depend on standard deductions and local city-level ordinances.
                  </p>
                </div>

                {/* Combined True Burden Hero Display - Bento Card */}
                <div className="lg:col-span-6 flex flex-col justify-between bg-surface border border-surface-border rounded-3xl p-6 sm:p-8 shadow-2xl hover:border-surface-border/80 transition-all duration-300">
                  <div>
                    <span className="text-xs font-extrabold text-text-secondary uppercase tracking-widest">
                      True Cumulative Tax Burden
                    </span>
                    <h3 className="text-3xl sm:text-4xl font-black tabular-nums text-text-primary mt-2.5 flex flex-col sm:flex-row sm:items-baseline gap-1">
                      {formatCurrency(results.totalTaxLiability)}
                      <span className="text-xs font-bold text-text-secondary uppercase tracking-wider">
                        ({results.trueTotalTaxBurdenRate.toFixed(1)}% of gross payouts)
                      </span>
                    </h3>

                    {/* PORTIONED BREAKDOWN BAR BLOCK */}
                    <div className="mt-6">
                      <div className="flex justify-between text-[10px] font-extrabold text-text-secondary uppercase tracking-widest mb-1.5">
                        <span>Tax Burden Allocation</span>
                        <span className="text-emerald">Kept Net: {Math.max(0, Math.round((results.netIncomeAfterTax / (state.grossIncome || 1)) * 100))}%</span>
                      </div>
                      
                      {/* Segmented bar visualizer */}
                      <div className="h-3 w-full bg-obsidian border border-surface-border rounded-full overflow-hidden flex">
                        <div 
                          style={{ width: `${Math.min(100, (results.totalSeTax / (state.grossIncome || 1)) * 100)}%` }} 
                          className="bg-coral h-full" 
                          title={`SE Tax: ${formatCurrency(results.totalSeTax)}`}
                        />
                        <div 
                          style={{ width: `${Math.min(100, (results.federalIncomeTax / (state.grossIncome || 1)) * 100)}%` }} 
                          className="bg-coral/75 h-full border-l border-surface/30" 
                          title={`Fed Tax: ${formatCurrency(results.federalIncomeTax)}`}
                        />
                        <div 
                          style={{ width: `${Math.min(100, (results.stateIncomeTax / (state.grossIncome || 1)) * 100)}%` }} 
                          className="bg-coral/40 h-full border-l border-surface/30" 
                          title={`State Tax: ${formatCurrency(results.stateIncomeTax)}`}
                        />
                        <div 
                          style={{ width: `${Math.max(0, 100 - (((results.totalSeTax + results.federalIncomeTax + results.stateIncomeTax) / (state.grossIncome || 1)) * 100))}%` }} 
                          className="bg-emerald h-full border-l border-surface/30" 
                          title={`Net Kept: ${formatCurrency(results.netIncomeAfterTax)}`}
                        />
                      </div>
                    </div>

                    {/* Breakdown Columns */}
                    <div className="mt-8 space-y-4">
                      <div className="flex items-center justify-between border-b border-surface-border/50 pb-3">
                        <span className="text-sm text-text-secondary flex items-center gap-2">
                          <span className="h-2.5 w-2.5 rounded-full bg-coral shrink-0 animate-pulse" /> Self-Employment Tax (SE)
                        </span>
                        <span className="text-sm font-bold tabular-nums text-text-primary">
                          {formatCurrency(results.totalSeTax)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between border-b border-surface-border/50 pb-3">
                        <span className="text-sm text-text-secondary flex items-center gap-2">
                          <span className="h-2.5 w-2.5 rounded-full bg-coral/75 shrink-0" /> Federal Income Tax
                        </span>
                        <span className="text-sm font-bold tabular-nums text-text-primary">
                          {formatCurrency(results.federalIncomeTax)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between border-b border-surface-border/50 pb-3">
                        <span className="text-sm text-text-secondary flex items-center gap-2">
                          <span className="h-2.5 w-2.5 rounded-full bg-coral/40 shrink-0" /> State Income Tax
                        </span>
                        <span className="text-sm font-bold tabular-nums text-text-primary">
                          {formatCurrency(results.stateIncomeTax)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between pt-2">
                        <span className="text-sm font-bold text-emerald flex items-center gap-2">
                          <span className="h-2.5 w-2.5 rounded-full bg-emerald shrink-0" /> Net Take-Home kept
                        </span>
                        <span className="text-base font-black tabular-nums text-emerald">
                          {formatCurrency(results.netIncomeAfterTax)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 p-3.5 rounded-2xl bg-obsidian border border-surface-border flex items-center justify-between text-xs text-text-secondary">
                    <span>Estimate Federal Bracket:</span>
                    <span className="font-extrabold text-text-primary uppercase tracking-wide">
                      {Math.round(results.marginalFederalRate * 100)}% Marginal Rate
                    </span>
                  </div>

                  <button
                    onClick={handleExportCSV}
                    id="btn-export-csv"
                    className={`mt-4 w-full py-3.5 px-4 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg transition duration-200 border ${
                      exported 
                        ? "bg-emerald/10 border-emerald/50 text-emerald shadow-emerald/5" 
                        : "bg-emerald text-obsidian border-transparent hover:bg-emerald/90 shadow-emerald/15 hover:scale-[1.01]"
                    }`}
                  >
                    {exported ? (
                      <>
                        <ShieldCheck className="w-4 h-4 animate-bounce" />
                        Tax Report Exported!
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4" />
                        Export Tax Report (CSV)
                      </>
                    )}
                  </button>

                  {/* Bookmark This Tool Notice Banner */}
                  <div id="bookmark-notice-banner" className="mt-4 bg-obsidian border border-emerald/20 rounded-2xl p-4 sm:p-5 flex items-start space-x-3 text-left shadow-lg">
                    <div className="bg-emerald/10 p-2 rounded-xl text-emerald shrink-0 mt-0.5">
                      <Bookmark className="w-4 h-4" strokeWidth={2} />
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 font-extrabold text-text-primary uppercase tracking-wider text-[10px]">
                        <span className="text-emerald">💡 Quick Tip</span>
                      </div>
                      <p className="leading-relaxed text-text-secondary text-[11px] sm:text-xs">
                        🔒 Privacy Reminder: Since we value your privacy, your data never leaves this device and is not saved on our servers. To easily calculate your taxes next quarter, press <kbd className="bg-surface border border-surface-border px-1.5 py-0.5 rounded text-[10px] font-mono text-text-primary">Ctrl + D</kbd> (or <kbd className="bg-surface border border-surface-border px-1.5 py-0.5 rounded text-[10px] font-mono text-text-primary">Cmd + D</kbd> on Mac) to Bookmark this tool now!
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          </div>
        </section>

        {/* EDUCATIONAL FAQ SECTION */}
        <section id="faq" className="mt-16 bg-surface border border-surface-border rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
          <div className="space-y-1.5 text-center sm:text-left border-b border-surface-border pb-6">
            <h2 className="text-2xl font-display font-extrabold tracking-tight">Gig Worker Tax Guide &amp; FAQ</h2>
            <p className="text-xs text-text-secondary">Crucial tax rules, write-off principles, and penalty advice tailored for drivers and delivery workers.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
            {/* FAQ 1 - Sub Bento Card */}
            <motion.div
              onClick={() => toggleFaq(0)}
              whileHover={{ scale: 1.015, y: -2 }}
              className="bg-obsidian border border-surface-border rounded-2xl p-5 hover:border-surface-border/80 transition-all duration-200 cursor-pointer select-none"
            >
              <div className="w-full flex items-center justify-between py-1 text-left hover:text-emerald font-extrabold text-sm sm:text-base gap-2">
                <span>1. How do I calculate DoorDash quarterly taxes?</span>
                {openFaq === 0 ? <ChevronUp className="w-4 h-4 text-emerald shrink-0" /> : <ChevronDown className="w-4 h-4 text-text-secondary shrink-0" />}
              </div>
              <div className={`accordion-content ${openFaq === 0 ? "open" : ""}`}>
                <p className="text-xs sm:text-sm text-text-secondary mt-3 leading-relaxed pl-3 border-l-2 border-emerald/50">
                  To calculate DoorDash quarterly taxes, sum your total gross payouts, subtract business mileage (using the standard IRS rate) and other business expenses (like hot bags, phone service, and car accessories) to find your net taxable self-employment income. Multiply net income by 92.35% and apply the 15.3% self-employment tax rate. Add estimated federal and state income tax based on your brackets, then divide the total annual liability by four to calculate your required quarterly estimated payments.
                </p>
              </div>
            </motion.div>

            {/* FAQ 2 - Sub Bento Card */}
            <motion.div
              onClick={() => toggleFaq(1)}
              whileHover={{ scale: 1.015, y: -2 }}
              className="bg-obsidian border border-surface-border rounded-2xl p-5 hover:border-surface-border/80 transition-all duration-200 cursor-pointer select-none"
            >
              <div className="w-full flex items-center justify-between py-1 text-left hover:text-emerald font-extrabold text-sm sm:text-base gap-2">
                <span>2. What is the Uber driver standard mileage rate in 2026?</span>
                {openFaq === 1 ? <ChevronUp className="w-4 h-4 text-emerald shrink-0" /> : <ChevronDown className="w-4 h-4 text-text-secondary shrink-0" />}
              </div>
              <div className={`accordion-content ${openFaq === 1 ? "open" : ""}`}>
                <p className="text-xs sm:text-sm text-text-secondary mt-3 leading-relaxed pl-3 border-l-2 border-emerald/50">
                  The standard IRS mileage deduction for business miles driven in 2026 is 67.0 cents per mile (editable in our calculator to adapt to localized or revised rates). This standard rate covers gas, oil changes, insurance, depreciation, and general wear and tear of your vehicle. You cannot deduct actual vehicle expenses in the same year you use the standard mileage rate.
                </p>
              </div>
            </motion.div>

            {/* FAQ 3 - Sub Bento Card */}
            <motion.div
              onClick={() => toggleFaq(2)}
              whileHover={{ scale: 1.015, y: -2 }}
              className="bg-obsidian border border-surface-border rounded-2xl p-5 hover:border-surface-border/80 transition-all duration-200 cursor-pointer select-none"
            >
              <div className="w-full flex items-center justify-between py-1 text-left hover:text-emerald font-extrabold text-sm sm:text-base gap-2">
                <span>3. Do Instacart and Lyft drivers pay self-employment tax?</span>
                {openFaq === 2 ? <ChevronUp className="w-4 h-4 text-emerald shrink-0" /> : <ChevronDown className="w-4 h-4 text-text-secondary shrink-0" />}
              </div>
              <div className={`accordion-content ${openFaq === 2 ? "open" : ""}`}>
                <p className="text-xs sm:text-sm text-text-secondary mt-3 leading-relaxed pl-3 border-l-2 border-emerald/50">
                  Yes. Instacart and Lyft drivers are classified as independent contractors (1099 workers). When net self-employment earnings exceed $400 in a tax year, you are legally required to pay the 15.3% self-employment tax, which covers your contribution to Social Security (12.4%) and Medicare (2.9%). This is in addition to standard federal and state income taxes.
                </p>
              </div>
            </motion.div>

            {/* FAQ 4 - Sub Bento Card */}
            <motion.div
              onClick={() => toggleFaq(3)}
              whileHover={{ scale: 1.015, y: -2 }}
              className="bg-obsidian border border-surface-border rounded-2xl p-5 hover:border-surface-border/80 transition-all duration-200 cursor-pointer select-none"
            >
              <div className="w-full flex items-center justify-between py-1 text-left hover:text-emerald font-extrabold text-sm sm:text-base gap-2">
                <span>4. What if I miss a quarterly estimated tax deadline?</span>
                {openFaq === 3 ? <ChevronUp className="w-4 h-4 text-emerald shrink-0" /> : <ChevronDown className="w-4 h-4 text-text-secondary shrink-0" />}
              </div>
              <div className={`accordion-content ${openFaq === 3 ? "open" : ""}`}>
                <p className="text-xs sm:text-sm text-text-secondary mt-3 leading-relaxed pl-3 border-l-2 border-emerald/50">
                  If you miss or underpay a quarterly estimated tax payment, the IRS may assess an underpayment penalty (IRS Form 2210). The penalty is calculated as an interest charge on the underpaid amount from the date the payment was due until the date paid. You can avoid penalties by paying at least 90% of your current year tax liability or 100% of your prior year tax liability (110% for high earners) through equal quarterly installments.
                </p>
              </div>
            </motion.div>

            {/* FAQ 5 - Sub Bento Card */}
            <motion.div
              onClick={() => toggleFaq(4)}
              whileHover={{ scale: 1.015, y: -2 }}
              className="bg-obsidian border border-surface-border rounded-2xl p-5 hover:border-surface-border/80 transition-all duration-200 cursor-pointer select-none"
            >
              <div className="w-full flex items-center justify-between py-1 text-left hover:text-emerald font-extrabold text-sm sm:text-base gap-2">
                <span>5. Should I track actual car expenses or mileage?</span>
                {openFaq === 4 ? <ChevronUp className="w-4 h-4 text-emerald shrink-0" /> : <ChevronDown className="w-4 h-4 text-text-secondary shrink-0" />}
              </div>
              <div className={`accordion-content ${openFaq === 4 ? "open" : ""}`}>
                <p className="text-xs sm:text-sm text-text-secondary mt-3 leading-relaxed pl-3 border-l-2 border-emerald/50">
                  For most gig drivers driving high mileage, the IRS standard mileage rate yields a larger tax deduction and requires far less record-keeping than tracking actual expenses (gas, repairs, insurance, depreciation). To use the standard mileage rate, you must choose to use it in the first year the car is available for business use. In later years, you can switch between standard and actual, provided you keep immaculate receipts.
                </p>
              </div>
            </motion.div>

            {/* FAQ 6 - Sub Bento Card */}
            <motion.div
              onClick={() => toggleFaq(5)}
              whileHover={{ scale: 1.015, y: -2 }}
              className="bg-obsidian border border-surface-border rounded-2xl p-5 hover:border-surface-border/80 transition-all duration-200 cursor-pointer select-none"
            >
              <div className="w-full flex items-center justify-between py-1 text-left hover:text-emerald font-extrabold text-sm sm:text-base gap-2">
                <span>6. How much should a gig worker save for taxes?</span>
                {openFaq === 5 ? <ChevronUp className="w-4 h-4 text-emerald shrink-0" /> : <ChevronDown className="w-4 h-4 text-text-secondary shrink-0" />}
              </div>
              <div className={`accordion-content ${openFaq === 5 ? "open" : ""}`}>
                <p className="text-xs sm:text-sm text-text-secondary mt-3 leading-relaxed pl-3 border-l-2 border-emerald/50">
                  A good rule of thumb is to set aside 25% to 30% of your net earnings (gross payouts minus business expenses) from every paycheck. This ensures you have ample funds accumulated to pay your federal self-employment, federal income, and state income taxes when the quarterly due dates arrive.
                </p>
              </div>
            </motion.div>
          </div>
        </section>
      </main>

      {/* MOBILE FIXED BOTTOM SHEET SUMMARY BAR */}
      <section className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface/95 backdrop-blur-md border-t border-surface-border px-4 py-3 flex items-center justify-between shadow-2xl">
        <div>
          <span className="text-[10px] text-text-secondary uppercase font-bold tracking-wider block">Est. Qtrly Due</span>
          <span className="text-lg font-black tabular-nums text-coral">{formatCurrency(results.quarterlyEstimatedDue)}</span>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => {
              setActiveTab("quarterly");
              window.scrollTo({ top: 150, behavior: 'smooth' });
            }}
            className="px-3.5 py-2 bg-emerald text-obsidian text-xs font-black rounded-xl shadow-lg shadow-emerald/15"
          >
            Due Dates
          </button>
          <button 
            onClick={() => {
              setActiveTab("state");
              window.scrollTo({ top: 150, behavior: 'smooth' });
            }}
            className="px-3.5 py-2 bg-surface-border text-text-primary text-xs font-black rounded-xl border border-surface-border"
          >
            State Burden
          </button>
        </div>
      </section>

      {/* COMPLIANT DISCLAIMER FOOTER */}
      <footer className="border-t border-surface-border bg-obsidian py-12 pb-24 sm:pb-12 mt-16 text-center text-xs text-text-secondary">
        <div className="max-w-7xl mx-auto px-4 space-y-4 flex flex-col items-center">
          <GigTaxLogo size={44} className="text-emerald/80 mb-2" />
          <p className="max-w-2xl mx-auto leading-relaxed">
            This tool provides estimates for planning purposes only and is not tax advice. Consult a licensed CPA or tax professional, or use IRS Form 1040-ES, before making payments. All trademarks (Uber, Lyft, DoorDash, Instacart) are properties of their respective owners.
          </p>
          <p className="text-[10px] opacity-75">© 2026 USA Gig Worker Tax Shock Survival Kit. Your local state data is preserved purely on-device.</p>
          
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 pt-2 text-text-secondary border-t border-surface-border/40 mt-4 max-w-lg mx-auto">
            <button 
              onClick={() => { setActiveLegalModal("about"); setContactSuccess(false); setContactError(""); }} 
              className="hover:text-emerald transition duration-150 font-bold"
            >
              About Us
            </button>
            <span className="opacity-30">•</span>
            <button 
              onClick={() => { setActiveLegalModal("contact"); setContactSuccess(false); setContactError(""); }} 
              className="hover:text-emerald transition duration-150 font-bold"
            >
              Contact Us
            </button>
            <span className="opacity-30">•</span>
            <button 
              onClick={() => { setActiveLegalModal("privacy"); setContactSuccess(false); setContactError(""); }} 
              className="hover:text-emerald transition duration-150 font-bold"
            >
              Privacy Policy
            </button>
            <span className="opacity-30">•</span>
            <button 
              onClick={() => { setActiveLegalModal("terms"); setContactSuccess(false); setContactError(""); }} 
              className="hover:text-emerald transition duration-150 font-bold"
            >
              Terms & Conditions
            </button>
          </div>
        </div>
      </footer>

      {/* ESSENTIAL LEGAL PAGES MODAL OVERLAY */}
      <AnimatePresence>
        {activeLegalModal && (
          <motion.div
            key="legal-modal-container"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
          >
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveLegalModal(null)}
              className="fixed inset-0 bg-obsidian/90 backdrop-blur-sm"
              id="legal-backdrop"
            />

            {/* Modal Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: "spring", duration: 0.4 }}
              className="relative w-full max-w-2xl bg-surface border border-surface-border rounded-3xl overflow-hidden shadow-2xl z-10 flex flex-col max-h-[85vh] my-8"
              id="legal-modal-card"
            >
              {/* Header */}
              <div className="p-6 border-b border-surface-border flex items-center justify-between bg-obsidian shrink-0">
                <div className="flex items-center gap-3">
                  {activeLegalModal === "about" && <Info className="w-5 h-5 text-emerald" />}
                  {activeLegalModal === "contact" && <Mail className="w-5 h-5 text-emerald" />}
                  {activeLegalModal === "privacy" && <ShieldCheck className="w-5 h-5 text-emerald" />}
                  {activeLegalModal === "terms" && <Scale className="w-5 h-5 text-emerald" />}
                  
                  <h3 className="font-black text-sm uppercase tracking-wider text-text-primary">
                    {activeLegalModal === "about" && "About Us"}
                    {activeLegalModal === "contact" && "Contact Us"}
                    {activeLegalModal === "privacy" && "Privacy Policy"}
                    {activeLegalModal === "terms" && "Terms & Conditions"}
                  </h3>
                </div>
                
                <button
                  onClick={() => setActiveLegalModal(null)}
                  className="p-2 rounded-xl bg-surface-border/40 hover:bg-surface-border/85 text-text-secondary hover:text-text-primary transition-all duration-150 focus:outline-none"
                  aria-label="Close modal"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Scrollable Content */}
              <div className="p-6 overflow-y-auto space-y-6 text-xs sm:text-sm text-text-secondary leading-relaxed bg-surface">
                {activeLegalModal === "about" && (
                  <div className="space-y-4">
                    <div className="flex items-center space-x-3 mb-2">
                      <GigTaxLogo size={48} className="text-emerald shrink-0" />
                      <div>
                        <h4 className="font-display font-extrabold text-lg text-text-primary leading-tight">GIG TAX SHOCK</h4>
                        <p className="text-[11px] text-emerald font-semibold uppercase tracking-wider">Independent Contractor Shield</p>
                      </div>
                    </div>
                    <p className="text-text-primary font-extrabold text-sm sm:text-base">
                      Helping Independent 1099 Contractors Navigate the "Tax Shock".
                    </p>
                    <p>
                      Welcome to the <strong>USA Gig Worker Tax Shock Survival Kit</strong>. This platform was born out of a simple observation: millions of gig workers, rideshare drivers, food couriers, and freelance sole proprietors driving for platforms like <strong>Uber, DoorDash, Lyft, and Instacart</strong> are hit with surprising, massive tax bills at the end of every fiscal year.
                    </p>
                    <p>
                      Unlike traditional W-2 employees, independent contractors do not have taxes automatically withheld from their earnings. This requires them to keep track of their mileage logs, trace write-offs, and pay <strong>Estimated Quarterly Installments</strong> to both federal and state departments.
                    </p>
                    
                    <div className="p-4 rounded-2xl bg-emerald/5 border border-emerald/20 space-y-2 mt-4">
                      <h4 className="font-extrabold text-emerald text-xs uppercase tracking-wider">Our Core Purpose</h4>
                      <p className="text-xs">
                        We build intuitive, visual, and secure tax estimation toolsets that instantly translate gross ride reports and driving milestones into accurate tax liability summaries. By calculating exact standard mileage deductions ($0.67 per mile in 2026) and specific state-by-state progressive/flat income burdens, we help you keep your hard-earned payouts where they belong—in your pocket.
                      </p>
                    </div>

                    <p>
                      <strong>Who We Are:</strong> We are a collective of independent product developers and tax-conscious freelancers who believe modern gig workers deserve high-end, responsive financial planning tools. Our code runs entirely on your local machine—ensuring that your estimates, income levels, and state codes are private and secure.
                    </p>
                  </div>
                )}

                {activeLegalModal === "privacy" && (
                  <div className="space-y-4">
                    <p className="text-text-primary font-extrabold text-sm sm:text-base">
                      Your Financial Privacy is Non-Negotiable.
                    </p>
                    <p className="text-[11px] text-text-secondary/70 italic">Last Updated: July 5, 2026</p>
                    <p>
                      We value your privacy above all else. Because your financial metrics (gross payouts, business expenses, state registrations) are highly sensitive, this application is designed as a **local-first static client**. All calculation logic, local caching, and state storage are preserved on-device using local storage. No transactional financial values are transmitted to, or stored on, our servers.
                    </p>

                    <div className="border-t border-surface-border/50 pt-4 space-y-3">
                      <h4 className="font-extrabold text-text-primary text-xs sm:text-sm">1. Cookies & Third-Party Service Providers</h4>
                      <p>
                        We use essential cookies and similar browser storage mechanisms to remember your state selections, mileage rates, and override parameters between sessions. This prevents you from needing to re-enter your gig earnings on every visit.
                      </p>
                      <p>
                        <strong>Third-Party Vendors & Google Analytics:</strong> Please be aware that we may employ third-party services (such as Google Analytics and Google tag integrations) to monitor general site traffic, user interaction patterns, and conversion goals. These vendors (specifically Google) use cookies to serve relevant contextual tracking and measure performance based on anonymous visits. You can opt out of Google's cookie collection by adjusting your browser cookie settings or visiting the Network Advertising Initiative opt-out page.
                      </p>
                    </div>

                    <div className="border-t border-surface-border/50 pt-4 space-y-2">
                      <h4 className="font-extrabold text-text-primary text-xs sm:text-sm">2. Data Security & Storage</h4>
                      <p>
                        Since all tax information remains in your local browser sandbox, we have no mechanism to sell, lease, or distribute your financial logs to anyone. If you choose to clear your browser's cookies and local application cache, all previously typed numbers are immediately and permanently erased.
                      </p>
                    </div>

                    <div className="border-t border-surface-border/50 pt-4 space-y-2">
                      <h4 className="font-extrabold text-text-primary text-xs sm:text-sm">3. Policy Amendments</h4>
                      <p>
                        We reserve the right to revise this Privacy Policy at any time to align with updated state tax rules or changed browser security frameworks. We encourage you to check this modal page periodically for any modifications.
                      </p>
                    </div>
                  </div>
                )}

                {activeLegalModal === "terms" && (
                  <div className="space-y-4">
                    <p className="text-text-primary font-extrabold text-sm sm:text-base">
                      Terms of Site Usage & Advisory Disclaimer.
                    </p>
                    <p className="text-[11px] text-text-secondary/70 italic">Effective: July 5, 2026</p>
                    <p>
                      By accessing or using the USA Gig Worker Tax Shock Survival Kit, you acknowledge and agree to the following legally binding terms. If you do not agree to these terms, you must immediately cease using the application.
                    </p>

                    <div className="border-t border-surface-border/50 pt-4 space-y-2">
                      <h4 className="font-extrabold text-text-primary text-xs sm:text-sm">1. Estimates Only (No CPA Relationship)</h4>
                      <p>
                        This tool is provided purely for general planning, estimation, and educational purposes. **It does not constitute official CPA advisory services, certified accounting, legal advice, or official IRS tax preparation.** The calculations are generated using pre-programmed standard mileage rules ($0.67/mile in 2026) and estimated state flat/progressive brackets. Your specific individual tax liability may differ based on marital filing statuses, dependents, additional W-2 earnings, local municipal brackets, or business structure choices (LLC vs. Sole Prop).
                      </p>
                    </div>

                    <div className="border-t border-surface-border/50 pt-4 space-y-2">
                      <h4 className="font-extrabold text-text-primary text-xs sm:text-sm">2. Outruled User Conduct</h4>
                      <p>
                        You agree to use this site responsibly. You are strictly prohibited from:
                      </p>
                      <ul className="list-disc pl-5 space-y-1 text-xs">
                        <li>Injecting malicious scripts, scraping code, or attempting denial-of-service vectors.</li>
                        <li>Using our estimation models to misrepresent tax liabilities to state or federal organizations.</li>
                        <li>Copying, mirroring, or white-labeling our proprietary tax calculation engine to resell for commercial gain.</li>
                      </ul>
                    </div>

                    <div className="border-t border-surface-border/50 pt-4 space-y-2">
                      <h4 className="font-extrabold text-text-primary text-xs sm:text-sm">3. Limitation of Liability</h4>
                      <p>
                        In no event shall the creators, developers, or affiliates of this website be liable for any claims, losses, audit penalties, interest charges, or direct/indirect damages arising from incorrect estimations, technical glitches, outdated state rates, or missed IRS quarterly filing deadlines. Always cross-reference your figures with the official **IRS Form 1040-ES** package or consult a certified professional.
                      </p>
                    </div>
                  </div>
                )}

                {activeLegalModal === "contact" && (
                  <div className="space-y-4">
                    {contactSuccess ? (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="py-8 flex flex-col items-center justify-center text-center space-y-4"
                      >
                        <div className="w-16 h-16 rounded-full bg-emerald/10 border border-emerald text-emerald flex items-center justify-center shadow-lg shadow-emerald/5 animate-bounce">
                          <ShieldCheck className="w-8 h-8" />
                        </div>
                        <h4 className="font-black text-base text-text-primary uppercase tracking-wider">Inquiry Received Successfully!</h4>
                        <p className="max-w-md text-xs leading-relaxed text-text-secondary">
                          Hey <strong>{contactName}</strong>! Your message about "{contactSubject}" has been securely processed. Our independent gig tax support crew has logged your query. Stay tax-smart out there!
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setContactSuccess(false);
                            setContactName("");
                            setContactEmail("");
                            setContactSubject("");
                            setContactMessage("");
                          }}
                          className="px-4 py-2 bg-surface-border text-text-primary rounded-xl text-xs font-bold border border-surface-border hover:bg-surface-border/80 transition-all duration-150"
                        >
                          Send Another Message
                        </button>
                      </motion.div>
                    ) : (
                      <form onSubmit={handleContactSubmit} className="space-y-4">
                        <p className="text-text-primary font-bold">
                          Have tax questions, state bracket suggestions, or custom feature requests? Send us a direct line!
                        </p>
                        
                        {contactError && (
                          <div className="p-3 bg-coral/10 border border-coral/30 rounded-xl text-coral text-xs flex items-center gap-2">
                            <AlertTriangle className="w-4 h-4 shrink-0" />
                            <span>{contactError}</span>
                          </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <label className="text-xs uppercase font-extrabold tracking-wider text-text-secondary">Your Name</label>
                            <input
                              type="text"
                              value={contactName}
                              onChange={(e) => setContactName(e.target.value)}
                              placeholder="e.g. Marcus Aurelius"
                              className="w-full bg-obsidian border border-surface-border/80 focus:border-emerald/50 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-text-primary placeholder:text-text-secondary/50 focus:outline-none transition-all duration-150"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-xs uppercase font-extrabold tracking-wider text-text-secondary">Your Email Address</label>
                            <input
                              type="email"
                              value={contactEmail}
                              onChange={(e) => setContactEmail(e.target.value)}
                              placeholder="e.g. marcus@ridesharehero.com"
                              className="w-full bg-obsidian border border-surface-border/80 focus:border-emerald/50 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-text-primary placeholder:text-text-secondary/50 focus:outline-none transition-all duration-150"
                            />
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs uppercase font-extrabold tracking-wider text-text-secondary">Subject Topic</label>
                          <select
                            value={contactSubject}
                            onChange={(e) => setContactSubject(e.target.value)}
                            className="w-full bg-obsidian border border-surface-border/80 focus:border-emerald/50 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-text-primary focus:outline-none transition-all duration-150"
                          >
                            <option value="">-- Choose subject --</option>
                            <option value="Estimator Question">Estimator / Calculation Logic Question</option>
                            <option value="State Rate Update">Suggest State progressive bracket update</option>
                            <option value="Mileage Write-off Help">Mileage & expense write-off question</option>
                            <option value="Feature Request">Request another 1099 driver feature</option>
                            <option value="Other Business">Other business support</option>
                          </select>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs uppercase font-extrabold tracking-wider text-text-secondary">Inquiry / Message Body</label>
                          <textarea
                            value={contactMessage}
                            onChange={(e) => setContactMessage(e.target.value)}
                            rows={4}
                            placeholder="Write your query or feedback in detail (minimum 10 chars)..."
                            className="w-full bg-obsidian border border-surface-border/80 focus:border-emerald/50 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-text-primary placeholder:text-text-secondary/50 focus:outline-none transition-all duration-150 resize-none"
                          />
                        </div>

                        <button
                          type="submit"
                          className="w-full py-3 px-4 bg-emerald text-obsidian rounded-xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-emerald/90 transition-all duration-150 shadow-lg shadow-emerald/15 hover:scale-[1.01]"
                        >
                          <Send className="w-3.5 h-3.5" />
                          Send Secured Inquiry
                        </button>
                      </form>
                    )}
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              {activeLegalModal === "contact" && !contactSuccess && (
                <div className="p-4 border-t border-surface-border bg-obsidian text-center text-[11px] text-text-secondary flex items-center justify-center gap-2 shrink-0">
                  <Mail className="w-3.5 h-3.5 text-emerald" />
                  <span>Direct Hotline: <strong>support@gigworkershield.org</strong></span>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SCROLL TO TOP FLOATING ACTION BUTTON */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            key="scroll-to-top"
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            whileHover={{ scale: 1.1, y: -2 }}
            whileTap={{ scale: 0.95 }}
            onClick={scrollToTop}
            className="fixed bottom-6 right-6 sm:bottom-8 sm:right-8 z-40 bg-emerald hover:bg-emerald/95 text-obsidian p-3.5 rounded-full shadow-2xl shadow-emerald/30 border border-emerald/40 focus:outline-none focus:ring-2 focus:ring-emerald focus:ring-offset-2 focus:ring-offset-obsidian flex items-center justify-center cursor-pointer transition-colors"
            aria-label="Scroll to top"
            id="scroll-to-top-button"
          >
            <ArrowUp className="w-5 h-5" strokeWidth={2.5} />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
