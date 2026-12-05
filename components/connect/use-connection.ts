"use client"

import { useEffect, useRef, useState } from "react"
import { formatClock } from "@/lib/format"
import { probeGateway } from "@/lib/gateway"
import type { ConnectionState, SessionSnapshot } from "@/lib/types"
import { haptic } from "@/lib/telegram"

const HANDSHAKE_MS = 1100

type Options = {
  session: SessionSnapshot
  onPersist: (session: SessionSnapshot) => void
}

export function useConnection({ session, onPersist }: Options) {
  const [state, setState] = useState<ConnectionState>("disconnected")
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [frozenMs, setFrozenMs] = useState<number | null>(null)
  const [now, setNow] = useState(0)
  const [tracked, setTracked] = useState(session)
  const timer = useRef<number | null>(null)
  const persistRef = useRef(onPersist)

  if (session !== tracked) {
    setTracked(session)
    if (
      state === "disconnected" &&
      startedAt === null &&
      (session.state === "connected" || session.state === "error")
    ) {
      setState(session.state)
      setStartedAt(session.startedAt)
      setFrozenMs(session.frozenMs)
    }
  }

  useEffect(() => {
    persistRef.current = onPersist
  }, [onPersist])

  useEffect(() => {
    if (state !== "connected" && state !== "reconnecting") return
    const tick = () => setNow(Date.now())
    const kick = window.setTimeout(tick, 0)
    const id = window.setInterval(tick, 1000)
    return () => {
      window.clearTimeout(kick)
      window.clearInterval(id)
    }
  }, [state])

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current)
    }
  }, [])

  function clearTimer() {
    if (timer.current) window.clearTimeout(timer.current)
  }

  function persist(next: SessionSnapshot) {
    persistRef.current(next)
  }

  function connect() {
    setState("connecting")
    clearTimer()
    haptic("light")
    timer.current = window.setTimeout(() => {
      const started = Date.now()
      setStartedAt(started)
      setFrozenMs(null)
      setState("connected")
      persist({ state: "connected", startedAt: started, frozenMs: null })
      haptic("success")
    }, HANDSHAKE_MS)
  }

  function disconnect() {
    clearTimer()
    setState("disconnected")
    setStartedAt(null)
    setFrozenMs(null)
    persist({ state: "disconnected", startedAt: null, frozenMs: null })
    haptic("light")
  }

  function probe(restoreOnSuccess: boolean) {
    const baseline = startedAt
    setState("reconnecting")
    clearTimer()
    haptic("light")
    timer.current = window.setTimeout(() => {
      void probeGateway().then((result) => {
        if (result.ok && restoreOnSuccess) {
          const started = baseline ?? Date.now()
          setStartedAt(started)
          setFrozenMs(null)
          setState("connected")
          persist({ state: "connected", startedAt: started, frozenMs: null })
          haptic("success")
          return
        }
        const frozen = baseline ? Math.max(0, Date.now() - baseline) : frozenMs
        setFrozenMs(frozen)
        setState("error")
        persist({ state: "error", startedAt: baseline, frozenMs: frozen })
        haptic("error")
      })
    }, HANDSHAKE_MS)
  }

  function onOrb() {
    if (state === "connecting" || state === "reconnecting") return
    if (state === "disconnected") connect()
    else if (state === "connected") disconnect()
    else probe(true)
  }

  function onCheckNode() {
    if (state !== "connected") return
    probe(true)
  }

  const elapsed =
    state === "error"
      ? (frozenMs ?? 0)
      : startedAt && now
        ? Math.max(0, now - startedAt)
        : 0

  return {
    state,
    clock: formatClock(elapsed),
    onOrb,
    onCheckNode,
    onDisconnect: disconnect,
  }
}
