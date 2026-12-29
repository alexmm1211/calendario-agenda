"use client";

import { useEffect, useState } from "react";
import Agenda from "./components/Agenda";

export default function Home() {
  // La página se genera al compilar; esperar al navegador evita mostrar la fecha de ese día.
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  return isMounted ? <Agenda /> : <main className="page-shell" aria-busy="true" />;
}
