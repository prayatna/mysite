import { Code, Rocket, Server, type LucideIcon } from "lucide-react";

const visuals: { icon: LucideIcon; gradient: string }[] = [
  { icon: Code, gradient: "from-primary-500 to-indigo-600" },
  { icon: Server, gradient: "from-green-500 to-emerald-600" },
  { icon: Rocket, gradient: "from-purple-500 to-pink-600" },
];

export function blogVisual(index: number) {
  const visual = visuals[index % visuals.length];
  return visual;
}
