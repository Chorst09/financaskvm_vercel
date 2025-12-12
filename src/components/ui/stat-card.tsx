import * as React from "react"
import { cn } from "@/lib/utils"
import { LucideIcon } from "lucide-react"

interface StatCardProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string
  value: string | number
  description?: string
  icon?: LucideIcon
  trend?: {
    value: number
    label: string
  }
  variant?: "default" | "success" | "warning" | "error" | "info"
  animate?: boolean
}

const StatCard = React.forwardRef<HTMLDivElement, StatCardProps>(
  ({ 
    className, 
    title, 
    value, 
    description, 
    icon: Icon, 
    trend,
    variant = "default",
    animate = true,
    ...props 
  }, ref) => {
    const variants = {
      default: "bg-gradient-to-br from-slate-700/70 to-slate-800/70 border-l-4 border-l-slate-400 shadow-lg hover:shadow-xl transition-all duration-300",
      success: "bg-gradient-to-br from-green-600/70 to-emerald-700/70 border-l-4 border-l-green-400 shadow-lg hover:shadow-xl transition-all duration-300",
      warning: "bg-gradient-to-br from-orange-600/70 to-amber-700/70 border-l-4 border-l-orange-400 shadow-lg hover:shadow-xl transition-all duration-300",
      error: "bg-gradient-to-br from-red-600/70 to-rose-700/70 border-l-4 border-l-red-400 shadow-lg hover:shadow-xl transition-all duration-300",
      info: "bg-gradient-to-br from-blue-600/70 to-cyan-700/70 border-l-4 border-l-blue-400 shadow-lg hover:shadow-xl transition-all duration-300"
    }

    const iconVariants = {
      default: "bg-gradient-to-br from-slate-200 to-slate-300 text-slate-700",
      success: "bg-gradient-to-br from-green-200 to-emerald-300 text-green-700",
      warning: "bg-gradient-to-br from-orange-200 to-amber-300 text-orange-700",
      error: "bg-gradient-to-br from-red-200 to-rose-300 text-red-700",
      info: "bg-gradient-to-br from-blue-200 to-cyan-300 text-blue-700"
    }

    return (
      <div
        ref={ref}
        className={cn(
          "stat-card rounded-lg p-6 border border-border/20",
          variants[variant],
          animate && "animate-scale-in",
          className
        )}
        {...props}
      >
        <div className="flex items-start justify-between">
          <div className="space-y-2 flex-1">
            <p className="text-sm font-medium text-white/80">
              {title}
            </p>
            <div className="flex items-baseline gap-2">
              <p className="text-2xl font-bold text-white">
                {value}
              </p>
              {trend && (
                <span className={cn(
                  "text-xs font-medium px-2 py-1 rounded-full",
                  trend.value > 0 ? "bg-green-100 text-green-700" : trend.value < 0 ? "bg-red-100 text-red-700" : "bg-blue-100 text-blue-700"
                )}>
                  {trend.value > 0 ? "+" : ""}{trend.value}% {trend.label}
                </span>
              )}
            </div>
            {description && (
              <p className="text-xs text-white/70">
                {description}
              </p>
            )}
          </div>
          {Icon && (
            <div className={cn(
              "p-3 rounded-full transition-transform duration-300 hover:scale-110 shadow-sm",
              iconVariants[variant]
            )}>
              <Icon className="h-5 w-5" />
            </div>
          )}
        </div>
      </div>
    )
  }
)
StatCard.displayName = "StatCard"

export { StatCard }
