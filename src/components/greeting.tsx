"use client";

import { useState, useEffect } from "react";
import { Skeleton } from "./ui/skeleton";

export function Greeting() {
  const [greeting, setGreeting] = useState("");
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
    const time = new Date().getHours();
    if (time < 12) {
      setGreeting("Good morning");
    } else if (time < 18) {
      setGreeting("Good afternoon");
    } else {
      setGreeting("Good evening");
    }
  }, []);

  if (!isClient) {
    return <Skeleton className="h-9 w-64 rounded-md" />;
  }

  return <h1 className="text-3xl font-bold text-foreground">{greeting}</h1>;
}
