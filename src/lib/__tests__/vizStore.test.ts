import { beforeEach, describe, expect, it } from "vitest";
import { useVizStore } from "@/store/vizStore";

describe("useVizStore playback controls", () => {
  beforeEach(() => {
    useVizStore.setState({
      currentStep: 0,
      totalSteps: 5,
      isPlaying: false,
      speed: 1,
      learningMode: "beginner",
      showComparison: false,
      isFullscreen: false,
      zoom: 1,
      predictionSelections: {},
    });
  });

  it("steps forward, backward, scrubs, and resets cleanly", () => {
    const store = useVizStore.getState();
    store.nextStep();
    store.nextStep();
    expect(useVizStore.getState().currentStep).toBe(2);

    store.prevStep();
    expect(useVizStore.getState().currentStep).toBe(1);

    store.goToStep(99);
    expect(useVizStore.getState().currentStep).toBe(4);

    store.resetPlayback();
    expect(useVizStore.getState().currentStep).toBe(0);
    expect(useVizStore.getState().isPlaying).toBe(false);
  });

  it("clamps speed and zoom within bounds", () => {
    const store = useVizStore.getState();
    store.setSpeed(10);
    expect(useVizStore.getState().speed).toBe(4);
    store.setSpeed(0.01);
    expect(useVizStore.getState().speed).toBe(0.25);

    store.setZoom(3);
    expect(useVizStore.getState().zoom).toBe(1.6);
    store.setZoom(0.1);
    expect(useVizStore.getState().zoom).toBe(0.6);
  });
});
