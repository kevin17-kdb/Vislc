"use client";

import React, { useState } from "react";
import { motion } from "motion/react";
import { ArrowRight, Code2, Lock, Plus, RotateCcw, ShieldAlert, Unlock, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

type OopConcept = "classes" | "encapsulation" | "polymorphism" | "languages";
type AnimalType = "Dog" | "Cat" | "Bird";
type LanguageMode = "csharp-class" | "csharp-struct" | "cpp-value" | "python-ref";

interface CarInstance {
  id: string;
  varName: string;
  address: string;
  color: "Red" | "Blue" | "Emerald";
  speed: number;
}

const CAR_COLORS: Record<CarInstance["color"], { dot: string; glow: string }> = {
  Red: { dot: "bg-rose-400", glow: "border-rose-400/50" },
  Blue: { dot: "bg-sky-400", glow: "border-sky-400/50" },
  Emerald: { dot: "bg-emerald-400", glow: "border-emerald-400/50" },
};

const ANIMAL_DISPATCH: Record<AnimalType, { sound: string; action: string; accent: string }> = {
  Dog: { sound: '"Woof!"', action: "Runs Dog.speak() from Dog method table", accent: "text-[var(--accent-cyan)]" },
  Cat: { sound: '"Meow!"', action: "Runs Cat.speak() from Cat method table", accent: "text-[var(--accent-violet)]" },
  Bird: { sound: '"Chirp!"', action: "Runs Bird.speak() from Bird method table", accent: "text-[var(--accent-emerald)]" },
};

export function OopObjectSandbox() {
  const [concept, setConcept] = useState<OopConcept>("classes");
  const [showCode, setShowCode] = useState(false);

  // 1. Classes & Objects + Aliasing state
  const [cars, setCars] = useState<CarInstance[]>([
    { id: "c1", varName: "carA", address: "#104", color: "Red", speed: 0 },
    { id: "c2", varName: "carB", address: "#208", color: "Blue", speed: 0 },
  ]);
  const [aliasActive, setAliasActive] = useState(false);
  const [pulseTargetId, setPulseTargetId] = useState<string | null>(null);
  const [narration, setNarration] = useState(
    "A class is a blueprint. Notice carA and carB are two separate objects sitting at different addresses in memory (#104 and #208)."
  );

  // 2. Encapsulation state
  const [balance, setBalance] = useState(1000);
  const [encapStatus, setEncapStatus] = useState<{ ok: boolean; msg: string }>({
    ok: true,
    msg: "Balance is private. Only validated public methods can change it safely.",
  });

  // 3. Polymorphism state
  const [selectedAnimal, setSelectedAnimal] = useState<AnimalType>("Dog");
  const [spokeSound, setSpokeSound] = useState<string | null>(null);

  // 4. Cross-language memory model
  const [langMode, setLangMode] = useState<LanguageMode>("csharp-class");
  const [copiedMutated, setCopiedMutated] = useState(false);

  const accelerateCar = (id: string, callerLabel: string) => {
    setPulseTargetId(id);
    setCars((prev) =>
      prev.map((c) => (c.id === id ? { ...c, speed: c.speed + 20 } : c))
    );
    const target = cars.find((c) => c.id === id);
    if (target) {
      setNarration(
        aliasActive && id === "c1"
          ? `${callerLabel}.accelerate() followed the pointer to ${target.address}. Because carA and myRef share ${target.address}, both see speed = ${target.speed + 20} km/h! carB at #208 is completely untouched.`
          : `${callerLabel}.accelerate() sent a message to object ${target.address}. Only ${target.varName}'s speed increased to ${target.speed + 20} km/h — ${id === "c1" ? "carB" : "carA"} stays independent!`
      );
    }
  };

  const repaintCar = (id: string) => {
    const order: CarInstance["color"][] = ["Red", "Blue", "Emerald"];
    setPulseTargetId(id);
    setCars((prev) =>
      prev.map((c) =>
        c.id === id
          ? { ...c, color: order[(order.indexOf(c.color) + 1) % order.length] }
          : c
      )
    );
    const target = cars.find((c) => c.id === id);
    if (target) {
      setNarration(`Changed only the color field inside object ${target.address} (${target.varName}).`);
    }
  };

  const spawnCar = () => {
    if (cars.length >= 3) return;
    setCars((prev) => [
      ...prev,
      { id: "c3", varName: "carC", address: "#312", color: "Emerald", speed: 0 },
    ]);
    setPulseTargetId("c3");
    setNarration("Created a brand-new Car instance carC at #312 from the same Car blueprint.");
  };

  const resetCars = () => {
    setCars([
      { id: "c1", varName: "carA", address: "#104", color: "Red", speed: 0 },
      { id: "c2", varName: "carB", address: "#208", color: "Blue", speed: 0 },
    ]);
    setAliasActive(false);
    setPulseTargetId(null);
    setNarration("Reset both instances to speed 0 km/h at addresses #104 and #208.");
  };

  return (
    <div className="space-y-5">
      {/* Sub-concept navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-full glass-chip">
          {(
            [
              ["classes", "Classes, Objects & Aliasing"],
              ["encapsulation", "Encapsulation Guard"],
              ["polymorphism", "Runtime Polymorphism"],
              ["languages", "C++ vs C# vs Python Memory"],
            ] as [OopConcept, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setConcept(id)}
              className={cn(
                "px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors",
                concept === id
                  ? "bg-sky-400/20 text-[var(--accent-cyan)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowCode((v) => !v)}
          className={cn(
            "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium glass-chip",
            showCode ? "text-[var(--accent-cyan)] border-sky-400/40" : "text-[var(--text-secondary)]"
          )}
        >
          <Code2 className="w-3.5 h-3.5" />
          {showCode ? "Hide C# Code" : "View C# Code"}
        </button>
      </div>

      {/* Main Continuous Interactive Stage */}
      <div className="glass-panel-strong rounded-3xl overflow-hidden">
        {concept === "classes" && (
          <div className="p-6 sm:p-8 space-y-6">
            {/* Blueprint vs Live Instances */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Blueprint & Stack References */}
              <div className="lg:col-span-5 space-y-4">
                <div className="glass-panel rounded-2xl p-4 space-y-2">
                  <div className="text-xs font-medium text-[var(--accent-violet)]">
                    Class Blueprint (Template only — takes no object data)
                  </div>
                  <div className="text-lg font-semibold text-[var(--text-primary)]">
                    class Car
                  </div>
                  <div className="text-xs font-mono text-[var(--text-secondary)] space-y-0.5">
                    <div>fields: color, speed</div>
                    <div>methods: accelerate(), repaint()</div>
                  </div>
                </div>

                {/* Stack Variables */}
                <div className="space-y-2.5">
                  <div className="text-xs font-medium text-[var(--text-muted)]">
                    Stack Variables (References holding object addresses)
                  </div>
                  {cars.map((car) => (
                    <div
                      key={car.id}
                      className="glass-object rounded-2xl px-4 py-3 flex items-center justify-between"
                    >
                      <span className="font-mono text-sm font-semibold text-[var(--text-primary)]">
                        {car.varName}
                      </span>
                      <span className="inline-flex items-center gap-2 font-mono text-xs text-[var(--accent-cyan)]">
                        points to <ArrowRight className="w-3.5 h-3.5" /> {car.address}
                      </span>
                    </div>
                  ))}
                  {aliasActive && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="glass-object rounded-2xl px-4 py-3 flex items-center justify-between border-amber-400/55"
                    >
                      <span className="font-mono text-sm font-semibold text-[var(--accent-amber)]">
                        myRef (= carA)
                      </span>
                      <span className="inline-flex items-center gap-2 font-mono text-xs text-[var(--accent-amber)]">
                        shares same <ArrowRight className="w-3.5 h-3.5" /> #104
                      </span>
                    </motion.div>
                  )}
                </div>
              </div>

              {/* Live Independent Heap Objects */}
              <div className="lg:col-span-7 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[var(--text-muted)]">
                    Heap Memory (Live Objects)
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setAliasActive((v) => !v);
                        setNarration(
                          !aliasActive
                            ? "Created alias reference: myRef = carA. Both variables now point to the exact same object at #104!"
                            : "Removed alias myRef."
                        );
                      }}
                      className={cn(
                        "px-2.5 py-1 rounded-full text-xs glass-chip",
                        aliasActive ? "text-[var(--accent-amber)] border-amber-400/45" : "text-[var(--text-secondary)]"
                      )}
                    >
                      {aliasActive ? "Remove alias myRef" : "+ Test alias (myRef = carA)"}
                    </button>
                    {cars.length < 3 && (
                      <button
                        type="button"
                        onClick={spawnCar}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs glass-chip text-[var(--accent-emerald)]"
                      >
                        <Plus className="w-3 h-3" /> new Car()
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={resetCars}
                      className="p-1.5 rounded-full glass-chip text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      aria-label="Reset cars"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {cars.map((car) => {
                    const isPulsed = pulseTargetId === car.id;
                    const cStyle = CAR_COLORS[car.color];
                    return (
                      <motion.div
                        key={car.id}
                        layout
                        animate={{ scale: isPulsed ? [1, 1.02, 1] : 1 }}
                        transition={{ duration: 0.35 }}
                        className={cn(
                          "glass-object rounded-2xl p-4 space-y-3",
                          isPulsed && "border-sky-400/70 ring-1 ring-sky-400/35"
                        )}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className={cn("w-3 h-3 rounded-full", cStyle.dot)} />
                            <span className="font-semibold text-[var(--text-primary)]">
                              Car Instance
                            </span>
                          </div>
                          <span className="font-mono text-xs text-[var(--text-muted)]">
                            {car.address}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div className="rounded-xl glass-surface-inset p-2.5">
                            <div className="text-[11px] text-[var(--text-muted)]">color</div>
                            <div className="font-medium text-[var(--text-primary)]">
                              {car.color}
                            </div>
                          </div>
                          <div className="rounded-xl glass-surface-inset p-2.5">
                            <div className="text-[11px] text-[var(--text-muted)]">speed</div>
                            <div className="font-mono text-lg font-semibold text-[var(--accent-cyan)]">
                              {car.speed} <span className="text-xs font-normal">km/h</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => accelerateCar(car.id, car.varName)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-sky-400/20 border border-sky-400/40 text-xs font-medium text-[var(--accent-cyan)] hover:bg-sky-400/30"
                          >
                            <Zap className="w-3.5 h-3.5" /> {car.varName}.accelerate()
                          </button>
                          <button
                            type="button"
                            onClick={() => repaintCar(car.id)}
                            className="px-2.5 py-1.5 rounded-xl glass-chip text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                          >
                            repaint()
                          </button>
                          {aliasActive && car.id === "c1" && (
                            <button
                              type="button"
                              onClick={() => accelerateCar("c1", "myRef")}
                              className="px-2.5 py-1.5 rounded-xl bg-amber-400/20 border border-amber-400/40 text-xs font-medium text-[var(--accent-amber)]"
                            >
                              myRef.accelerate()
                            </button>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </div>

            {showCode && (
              <pre className="rounded-2xl glass-surface-inset p-4 text-xs font-mono text-[var(--text-secondary)] overflow-x-auto leading-relaxed">
{`Car carA = new Car(color: "Red", speed: 0);   // Heap #104
Car carB = new Car(color: "Blue", speed: 0);  // Heap #208
carA.Accelerate(); // Changes ONLY #104; #208 stays speed = 0${aliasActive ? "\nCar myRef = carA;  // Both variables now reference #104!" : ""}`}
              </pre>
            )}

            <div className="pt-4 border-t border-[var(--glass-border)] text-[16px] text-[var(--text-primary)]">
              {narration}
            </div>
          </div>
        )}

        {concept === "encapsulation" && (
          <div className="p-6 sm:p-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              <div className="glass-object rounded-3xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-lg font-semibold text-[var(--text-primary)]">
                    BankAccount Object
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-amber)]">
                    <Lock className="w-3.5 h-3.5" /> private _balance
                  </span>
                </div>

                <div className="rounded-2xl glass-surface-inset p-5 text-center space-y-1">
                  <div className="text-xs text-[var(--text-muted)]">Protected Field Value</div>
                  <div className="text-4xl font-semibold font-mono text-[var(--accent-emerald)]">
                    ${balance}
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="text-sm font-medium text-[var(--text-secondary)]">
                  Try interacting through Public Methods vs Direct Private Access:
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setBalance((b) => b + 250);
                      setEncapStatus({
                        ok: true,
                        msg: "deposit(250) validated amount > 0 and safely increased _balance.",
                      });
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-400/20 border border-emerald-400/40 text-xs font-medium text-[var(--accent-emerald)]"
                  >
                    <Unlock className="w-3.5 h-3.5" /> account.deposit(250)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (balance >= 400) {
                        setBalance((b) => b - 400);
                        setEncapStatus({
                          ok: true,
                          msg: "withdraw(400) verified sufficient funds before updating _balance.",
                        });
                      } else {
                        setEncapStatus({
                          ok: false,
                          msg: "Blocked by withdraw(400) guard: balance cannot go below $0!",
                        });
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-400/20 border border-sky-400/40 text-xs font-medium text-[var(--accent-cyan)]"
                  >
                    account.withdraw(400)
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setEncapStatus({
                        ok: false,
                        msg: "Compiler Error CS0122: '_balance' is inaccessible due to its private protection level! Encapsulation prevented corrupting balance to -$500.",
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-400/20 border border-rose-400/40 text-xs font-medium text-[var(--accent-rose)]"
                  >
                    <ShieldAlert className="w-3.5 h-3.5" /> account._balance = -500 (Direct)
                  </button>
                </div>

                <div
                  className={cn(
                    "rounded-2xl p-4 text-sm border",
                    encapStatus.ok
                      ? "glass-surface-inset border-emerald-400/35 text-[var(--text-primary)]"
                      : "bg-rose-400/10 border-rose-400/45 text-[var(--accent-rose)]"
                  )}
                >
                  {encapStatus.msg}
                </div>
              </div>
            </div>
          </div>
        )}

        {concept === "polymorphism" && (
          <div className="p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm text-[var(--text-secondary)]">
                  Assign concrete object to <code className="font-mono text-[var(--accent-cyan)]">Animal pet</code>:
                </span>
                {(["Dog", "Cat", "Bird"] as AnimalType[]).map((a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => {
                      setSelectedAnimal(a);
                      setSpokeSound(null);
                    }}
                    className={cn(
                      "px-3.5 py-1.5 rounded-full text-xs font-mono transition-colors",
                      selectedAnimal === a
                        ? "bg-violet-400/25 border border-violet-400/50 text-[var(--accent-violet)]"
                        : "glass-chip text-[var(--text-secondary)]"
                    )}
                  >
                    new {a}()
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setSpokeSound(ANIMAL_DISPATCH[selectedAnimal].sound)}
                className="px-4 py-2 rounded-xl bg-sky-400/20 border border-sky-400/45 text-xs font-semibold text-[var(--accent-cyan)]"
              >
                Call pet.speak()
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-center">
              <div className="glass-object rounded-2xl p-5 space-y-1.5">
                <div className="text-xs text-[var(--text-muted)]">Variable Type (Compile Time)</div>
                <div className="font-mono text-lg font-semibold text-[var(--text-primary)]">
                  Animal pet
                </div>
                <div className="text-xs text-[var(--text-secondary)]">
                  Caller only knows the shared Animal contract.
                </div>
              </div>

              <div className="glass-object rounded-2xl p-5 space-y-1.5 border-violet-400/50">
                <div className="text-xs text-[var(--text-muted)]">Runtime VTable Dispatch</div>
                <div className="font-mono text-base font-semibold text-[var(--accent-violet)]">
                  {selectedAnimal} MethodTable
                </div>
                <div className="text-xs text-[var(--text-secondary)]">
                  {ANIMAL_DISPATCH[selectedAnimal].action}
                </div>
              </div>

              <div className="glass-object rounded-2xl p-5 space-y-1.5 border-emerald-400/50 text-center">
                <div className="text-xs text-[var(--text-muted)]">Executed Output</div>
                <div
                  className={cn(
                    "font-mono text-2xl font-semibold",
                    ANIMAL_DISPATCH[selectedAnimal].accent
                  )}
                >
                  {spokeSound ?? "Click pet.speak()"}
                </div>
              </div>
            </div>
          </div>
        )}

        {concept === "languages" && (
          <div className="p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ["csharp-class", "C# class (Reference)"],
                    ["csharp-struct", "C# struct (Value Copy)"],
                    ["cpp-value", "C++ Value Semantics"],
                    ["python-ref", "Python Object Binding"],
                  ] as [LanguageMode, string][]
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setLangMode(id);
                      setCopiedMutated(false);
                    }}
                    className={cn(
                      "px-3 py-1.5 rounded-full text-xs font-medium",
                      langMode === id
                        ? "bg-sky-400/20 text-[var(--accent-cyan)]"
                        : "glass-chip text-[var(--text-secondary)]"
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setCopiedMutated((v) => !v)}
                className="px-4 py-1.5 rounded-xl bg-amber-400/20 border border-amber-400/40 text-xs font-medium text-[var(--accent-amber)]"
              >
                {copiedMutated ? "Reset: b = a" : "Mutate: b.x = 99"}
              </button>
            </div>

            {(() => {
              const isReference =
                langMode === "csharp-class" || langMode === "python-ref";
              const aVal = isReference && copiedMutated ? 99 : 10;
              const bVal = copiedMutated ? 99 : 10;
              return (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="glass-object rounded-2xl p-5 flex items-center justify-between">
                      <div>
                        <div className="text-xs text-[var(--text-muted)]">Variable a</div>
                        <div className="text-2xl font-mono font-semibold text-[var(--text-primary)]">
                          a.x = {aVal}
                        </div>
                      </div>
                      <span className="text-xs font-mono text-[var(--accent-cyan)]">
                        {isReference ? "Shared Heap #104" : "Independent Stack Slot 1"}
                      </span>
                    </div>
                    <div className="glass-object rounded-2xl p-5 flex items-center justify-between">
                      <div>
                        <div className="text-xs text-[var(--text-muted)]">Variable b (= a)</div>
                        <div className="text-2xl font-mono font-semibold text-[var(--accent-amber)]">
                          b.x = {bVal}
                        </div>
                      </div>
                      <span className="text-xs font-mono text-[var(--accent-violet)]">
                        {isReference ? "Same Heap #104!" : "Independent Copy Slot 2"}
                      </span>
                    </div>
                  </div>
                  <p className="text-[16px] text-[var(--text-secondary)]">
                    {isReference
                      ? "In C# classes, Java, and Python, assigning b = a copies the reference address — changing b.x = 99 also changes a.x unless you clone."
                      : "In C# structs and C++ value objects, assigning b = a copies all the bytes — mutating b.x = 99 leaves a.x safely at 10."}
                  </p>
                </div>
              );
            })()}
          </div>
        )}
      </div>
    </div>
  );
}
