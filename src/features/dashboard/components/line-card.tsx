import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import type { DashboardActivity } from '@/features/dashboard/dashboard-data'
import { StatusList } from '@/features/dashboard/components/status-list'

const chartTooltipStyle = {
  background: 'var(--bg-card)',
  border: '1px solid var(--border)',
  borderRadius: 10,
  fontSize: 12,
  color: 'var(--text-body)',
}

export interface LineSeries {
  key: string
  label: string
  color: string
  dashed?: boolean
}

export function LineCard({
  title,
  description,
  activity,
  analysisTitle,
  xKey,
  lines,
}: {
  title: string
  description: string
  activity: DashboardActivity
  analysisTitle: string
  xKey: string
  lines: LineSeries[]
}) {
  return (
    <section className="rounded-card bg-card p-6 shadow-card ring-1 ring-border">
      <header>
        <h2 className="text-lg leading-[1.3] font-semibold text-ink-strong">{title}</h2>
        <p className="mt-0.5 text-[13px] leading-[1.45] text-ink-muted">{description}</p>
      </header>

      <div className="mt-5 grid grid-cols-3 gap-3">
        {activity.indicateurs.map((indicator) => (
          <div key={indicator.label}>
            <p className="tabular text-2xl leading-tight font-semibold text-ink-strong">
              {indicator.value}
            </p>
            <p className="mt-0.5 text-xs text-ink-muted">{indicator.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 h-[220px]" role="img" aria-label={title}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={activity.series} margin={{ top: 8, right: 8, bottom: 0, left: -22 }}>
            <CartesianGrid stroke="var(--border)" strokeDasharray="4 4" vertical={false} />
            <XAxis
              dataKey={xKey}
              minTickGap={16}
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: 'var(--text-muted)' }}
            />
            <YAxis
              allowDecimals={false}
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: 'var(--text-muted)' }}
            />
            <Tooltip contentStyle={chartTooltipStyle} />
            {lines.map((line) => (
              <Line
                key={line.key}
                type="monotone"
                dataKey={line.key}
                name={line.label}
                stroke={line.color}
                strokeWidth={line.dashed ? 2 : 3}
                strokeDasharray={line.dashed ? '6 6' : undefined}
                dot={activity.series.length <= 14 ? { r: 3, fill: line.color, strokeWidth: 0 } : false}
                activeDot={{ r: 5 }}
                isAnimationActive
                animationDuration={600}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-ink-muted">
        {lines.map((line) => (
          <span key={line.key} className="inline-flex items-center gap-1.5">
            <span
              className="h-0.5 w-4 rounded-full"
              style={{ background: line.color }}
              aria-hidden="true"
            />
            {line.label}
          </span>
        ))}
      </div>

      <div className="my-5 h-px bg-border" />

      <p className="mb-2 text-xs font-medium tracking-[0.04em] text-ink-muted uppercase">
        {analysisTitle}
      </p>
      <StatusList
        label={analysisTitle}
        rows={activity.analyse.map((row) => ({
          name: row.label,
          value: row.value,
          tone: 'neutral',
        }))}
      />
    </section>
  )
}
