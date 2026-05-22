import { useState, useEffect } from 'react'
import type { Quote } from '../types'
import { BUNDLED_TRIVIA } from '../data/trivia'

interface UselessFactResponse {
  id: string
  text: string
  source: string
  source_url: string
  language: string
  permalink: string
}

function shuffled<T>(arr: T[]): T[] {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function pickBundled(count: number): Quote[] {
  const pool = shuffled(BUNDLED_TRIVIA)
  // If pool is smaller than count, cycle through it
  const result: Quote[] = []
  for (let i = 0; i < count; i++) {
    result.push(pool[i % pool.length])
  }
  return result
}

function sanitise(raw: string): string {
  return String(raw)
    .replace(/<[^>]*>/g, '')
    .trim()
}

async function fetchUselessFact(signal: AbortSignal): Promise<Quote> {
  const response = await fetch('https://uselessfacts.jsph.pl/api/v2/facts/random?language=en', {
    signal,
  })
  const data = (await response.json()) as UselessFactResponse
  return {
    text: sanitise(data.text),
    // API always attributes to "djtech.net" which adds no value for the user
  }
}

export function useQuotes(stepCount: number): Quote[] {
  const [quotes, setQuotes] = useState<Quote[]>([])

  useEffect(() => {
    let cancelled = false
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 3000)

    const bundled = pickBundled(stepCount)

    Promise.allSettled(
      Array.from({ length: stepCount }, () => fetchUselessFact(controller.signal))
    ).then((results) => {
      if (cancelled) return
      clearTimeout(timer)
      const merged: Quote[] = results.map((r, i) =>
        r.status === 'fulfilled' ? r.value : bundled[i]
      )
      setQuotes(merged)
    })

    return () => {
      cancelled = true
      controller.abort()
      clearTimeout(timer)
    }
    // stepCount is stable for the lifetime of a session — no need to re-run
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return quotes
}
