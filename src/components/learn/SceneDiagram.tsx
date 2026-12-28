import type { Scene } from "@/lib/learn/experiments";
import {
  Box,
  ArrowRight,
  Server,
  Layers,
  Network,
  Database,
} from "lucide-react";

export function SceneDiagram({
  topic,
  scene,
  step,
  parameter,
}: {
  topic: string;
  scene: Scene;
  step: number;
  parameter: number;
}) {
  const { rows, bars } = scene;
  if (topic === "SQL" && step < 5) {
    const [name, key, team] = rows[step];
    return (
      <div className="lesson-diagram">
        <small>LEFT JOIN · department ID</small>
        <div className="lesson-route">
          <div>
            <Database size={20} />
            <strong>{name}</strong>ID {key}
          </div>
          <ArrowRight aria-hidden />
          <div data-status={team === "NULL" ? "Lost" : "Ready"}>
            <Database size={20} />
            <strong>{team}</strong>
            {team === "NULL" ? "No match" : "ID " + key}
          </div>
        </div>
        <pre>
          {
            "SELECT e.name, d.team\nFROM employees e\nLEFT JOIN departments d\n  ON e.dept_id = d.id"
          }
        </pre>
      </div>
    );
  }
  if (topic === "C#") {
    const lines = [
      "var car = new Car();",
      "var alias = car;",
      "var copy = new Car { Speed = car.Speed };",
      "alias.Speed = " + parameter + ";",
    ];
    return (
      <div className="lesson-diagram">
        <small>Variables and objects</small>
        {["A", "B"].slice(0, step < 2 ? 1 : 2).map((id) => {
          const refs = rows.filter((r) => r[1] === id);
          return (
            <div className="lesson-route" key={id}>
              <div>
                {refs.map((r) => (
                  <strong key={r[0]}>{r[0]}</strong>
                ))}
              </div>
              <ArrowRight aria-hidden />
              <div data-status={id === "A" && step === 3 ? "Ready" : ""}>
                <Box size={18} />
                Car {id}
                <strong>Speed {refs[0][2]}</strong>
              </div>
            </div>
          );
        })}
        <pre>{lines.slice(0, step + 1).join("\n")}</pre>
      </div>
    );
  }
  if (topic === "Kubernetes")
    return (
      <div className="lesson-diagram">
        <small>
          {bars[1][1]} of {parameter} pods ready
        </small>
        {[1, 2, 3].map((n) => (
          <div
            className="worker"
            key={n}
            data-status={n === 1 && step > 0 ? "Lost" : ""}
          >
            <strong>
              <Server size={16} /> Node {n}
            </strong>
            {rows
              .filter((r) => r[1] === "node-" + n)
              .map(([pod, , status]) => (
                <span data-status={status} key={pod}>
                  {pod} · {status}
                </span>
              ))}
            {n === 1 && step > 1 ? "Offline" : null}
          </div>
        ))}
      </div>
    );
  if (topic === "Docker")
    return (
      <div className="lesson-diagram">
        <small>
          Image layers · {bars.reduce((a, b) => a + b[1], 0)}s elapsed
        </small>
        <div className="layer-stack">
          {rows.map(([command, status, seconds], i) => (
            <div
              key={command}
              aria-current={step === i ? "step" : undefined}
              data-status={status}
            >
              <Layers size={16} />
              <code>{command}</code>
              <b>{status === "Rebuild" ? seconds + "s" : status}</b>
            </div>
          ))}
        </div>
      </div>
    );
  if (topic === "Cloud computing")
    return (
      <div className="lesson-diagram">
        <small>Incoming traffic · {parameter} req/s</small>
        <strong className="load-balancer">
          <Network size={19} /> Load balancer
        </strong>
        <div className="zone-grid">
          {rows.map(([zone, capacity, served]) => (
            <div key={zone} data-status={capacity ? "Ready" : "Lost"}>
              <strong>Zone {zone}</strong>
              <div>
                {Array.from({ length: Number(capacity) / 16 }, (_, i) => (
                  <Server key={i} size={22} />
                ))}
              </div>
              {capacity ? (
                <>
                  <meter
                    min={0}
                    max={Number(capacity)}
                    value={Number(served)}
                    aria-label={"Zone " + zone + " load"}
                  />
                  {served} / {capacity} req/s
                </>
              ) : (
                "Offline"
              )}
            </div>
          ))}
        </div>
        <p>{bars[2][1]} requests/s unserved</p>
      </div>
    );
  return null;
}
