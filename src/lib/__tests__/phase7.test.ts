import { describe, expect, it } from "vitest";
import {
  generateGradientDescentTrace,
  generateKMeansTrace,
  generateLogisticBoundaryTrace,
} from "@/lib/ai/mlSimulators";
import {
  generateNeuralNetBackpropTrace,
  generateRagAgentTrace,
  generateSamplingTrace,
  generateSelfAttentionTrace,
} from "@/lib/ai/dlGenAiSimulators";
import { createInitialSm2Card, reviewSm2Card } from "@/lib/revision/sm2";

describe("Phase 7 Machine Learning & Deep Learning Simulators", () => {
  it("converges Gradient Descent with lr=0.25 and diverges with lr=1.15", () => {
    const conv = generateGradientDescentTrace(0.25, 8);
    const lastConvLoss = Number(conv.steps[conv.steps.length - 1].variables.loss);
    expect(lastConvLoss).toBeLessThan(0.1);

    const div = generateGradientDescentTrace(1.15, 8);
    const lastDivLoss = Number(div.steps[div.steps.length - 1].variables.loss);
    expect(lastDivLoss).toBeGreaterThan(64);
  });

  it("runs K-Means clustering and Confusion Matrix thresholds accurately", () => {
    const km = generateKMeansTrace(2);
    expect(km.steps.length).toBe(3);

    const cmLow = generateLogisticBoundaryTrace(0.2);
    const cmHigh = generateLogisticBoundaryTrace(0.8);
    expect(Number(cmLow.steps[0].variables.recall)).toBeGreaterThanOrEqual(
      Number(cmHigh.steps[0].variables.recall)
    );
  });

  it("computes real forward pass, MSE loss, and backprop weight updates", () => {
    for (const act of ["sigmoid", "relu", "tanh"] as const) {
      const nn = generateNeuralNetBackpropTrace(1, 0.5, 1, act, 0.8);
      expect(nn.steps.length).toBe(3);
      expect(Number(nn.steps[1].variables.loss)).toBeGreaterThanOrEqual(0);
    }
  });
});

describe("Phase 7 Generative AI & SM-2 Spaced Repetition", () => {
  it("computes normalized self-attention rows, sampling masks, and RAG retrieval", () => {
    const attn = generateSelfAttentionTrace("The cat sat quietly");
    expect(attn.steps.length).toBe(4);

    const samp = generateSamplingTrace(0.6, 3, 0.9);
    expect(Number(samp.steps[0].variables.keptTokens)).toBeLessThanOrEqual(3);

    const rag = generateRagAgentTrace(
      "PostgreSQL uses MVCC with xmin and xmax tuple versions. Kafka scales partitions.",
      "How does PostgreSQL MVCC work?"
    );
    expect(rag.steps[1].variables.topChunkIndex).toBe(1);
    expect(Number(rag.steps[1].variables.overlapScore)).toBeGreaterThan(0);
  });

  it("schedules intervals cleanly via SM-2 algorithm", () => {
    const base = createInitialSm2Card("two-sum", "#1. Two Sum", "problem", "two-sum", "frequency-hashing", 1000);
    const r1 = reviewSm2Card(base, 4, 1000);
    expect(r1.repetitions).toBe(1);
    expect(r1.intervalDays).toBe(1);

    const r2 = reviewSm2Card(r1, 4, 2000);
    expect(r2.repetitions).toBe(2);
    expect(r2.intervalDays).toBe(6);

    const r3 = reviewSm2Card(r2, 5, 3000);
    expect(r3.repetitions).toBe(3);
    expect(r3.intervalDays).toBeGreaterThan(6);

    const lapsed = reviewSm2Card(r3, 1, 4000);
    expect(lapsed.repetitions).toBe(0);
    expect(lapsed.intervalDays).toBe(1);
    expect(lapsed.lapses).toBe(1);
  });
});
