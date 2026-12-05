import type { Period, PlanId } from "@/lib/types"

export type Plan = {
  id: PlanId
  devices: number
  trafficGb: number | null
  shared: boolean
  route: "standard" | "priority"
  prices: Record<Period, number>
}

export const PLANS: readonly Plan[] = [
  {
    id: "basic",
    devices: 1,
    trafficGb: 200,
    shared: false,
    route: "standard",
    prices: { month: 349, quarter: 940, year: 3350 },
  },
  {
    id: "pair",
    devices: 2,
    trafficGb: 600,
    shared: true,
    route: "priority",
    prices: { month: 549, quarter: 1480, year: 5270 },
  },
  {
    id: "family",
    devices: 6,
    trafficGb: null,
    shared: true,
    route: "priority",
    prices: { month: 899, quarter: 2430, year: 8630 },
  },
]

export function getPlan(id: PlanId) {
  return PLANS.find((plan) => plan.id === id) ?? PLANS[1]
}

export function monthsIn(period: Period) {
  if (period === "quarter") return 3
  if (period === "year") return 12
  return 1
}

export function monthlyEquivalent(plan: Plan, period: Period) {
  return Math.round(plan.prices[period] / monthsIn(period))
}
