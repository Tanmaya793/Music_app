"use client";
import { usePlayerContext } from "@/context/player-context";

export const usePlayer = () => {
  const context = usePlayerContext();
  return context;
};
