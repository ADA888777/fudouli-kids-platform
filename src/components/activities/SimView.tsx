import { lazy, Suspense } from 'react'
import type { ComponentType } from 'react'
import type { SimActivity } from '../../types/content'
import type { ViewProps } from './shared'
import type { SimProps } from './sims/common'

// تُحمَّل المحاكاة عند الحاجة فقط، فتبقى الصفحة الأولى خفيفة وسريعة
const SIMS: Record<SimActivity['sim'], ComponentType<SimProps>> = {
  'solar-system': lazy(() => import('./sims/SimsScience').then((m) => ({ default: m.SolarSystemSim }))),
  'color-mix': lazy(() => import('./sims/SimsScience').then((m) => ({ default: m.ColorMixSim }))),
  'states-matter': lazy(() => import('./sims/SimsScience').then((m) => ({ default: m.StatesMatterSim }))),
  magnet: lazy(() => import('./sims/SimsScience').then((m) => ({ default: m.MagnetSim }))),
  'water-air': lazy(() => import('./sims/SimsScience').then((m) => ({ default: m.WaterAirSim }))),
  circuit: lazy(() => import('./sims/SimsEngineer').then((m) => ({ default: m.CircuitSim }))),
  'robot-path': lazy(() => import('./sims/SimsEngineer').then((m) => ({ default: m.RobotPathSim }))),
  tower: lazy(() => import('./sims/SimsEngineer').then((m) => ({ default: m.TowerSim }))),
  'bridge-test': lazy(() => import('./sims/SimsEngineer').then((m) => ({ default: m.BridgeTestSim }))),
  'piggy-bank': lazy(() => import('./sims/SimsLife').then((m) => ({ default: m.PiggyBankSim }))),
  'day-planner': lazy(() => import('./sims/SimsLife').then((m) => ({ default: m.DayPlannerSim }))),
  shop: lazy(() => import('./sims/SimsLife').then((m) => ({ default: m.ShopSim }))),
}

export default function SimView({ activity, onFinish, resetKey }: ViewProps<SimActivity>) {
  const Sim = SIMS[activity.sim]
  if (!Sim) {
    return <p className="rounded-2xl bg-[#FFE4EC] p-4 font-bold">هذه المحاكاة غير متوفرة حالياً.</p>
  }
  return (
    <Suspense fallback={<p className="animate-pulse py-10 text-center font-bold text-ink/50">جارٍ تجهيز المحاكاة… ⏳</p>}>
      <Sim goal={activity.goal} instructions={activity.instructions} onFinish={onFinish} resetKey={resetKey} />
    </Suspense>
  )
}
