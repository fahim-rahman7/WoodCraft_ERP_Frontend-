import { Armchair, FlaskConical, Layers, Wrench } from "lucide-react";

// -----type badge color and row icon (RAW_MATERIAL -> dark brown badge + layers icon)
export const itemTypeStyle = {
  RAW_MATERIAL: {
    className: "border-[#3b2213] bg-[#3b2213] text-white",
    icon: Layers,
  },
  FINISHED_GOODS: {
    className: "border-emerald-800 bg-emerald-800 text-white",
    icon: Armchair,
  },
  HARDWARE: {
    className: "border-[#e2d6c8] bg-[#efe7dd] text-[#5a3e2b]",
    icon: Wrench,
  },
  CONSUMABLE: {
    className: "border-amber-200 bg-amber-100 text-amber-800",
    icon: FlaskConical,
  },
};
