import { GearSix, Book, ShieldCheck, Info } from '@phosphor-icons/react'

export function Settings() {
  return (
    <div className="px-6 pt-8 max-w-[900px] mx-auto">
      <div className="mb-8">
        <h2 className="text-xl font-bold text-[#FAFAFA] tracking-tight">Settings</h2>
        <p className="text-sm text-[#A1A1AA] mt-1">Configuration and information</p>
      </div>

      <div className="space-y-4">
        <Section title="Commands" subtitle="Run from Command Palette (Ctrl+Shift+P)" icon={<GearSix size={16} />}>
          <SettingItem command="Momentum: Open Dashboard" desc="Open this dashboard" />
          <SettingItem command="Momentum: Export Report" desc="Export data as Markdown, JSON, or CSV" />
          <SettingItem command="Momentum: Start Session" desc="Manually start tracking" />
          <SettingItem command="Momentum: Stop Session" desc="Stop the current session" />
          <SettingItem command="Momentum: Today's Stats" desc="View today stats" />
          <SettingItem command="Momentum: Reset Data" desc="Delete all tracking data" />
        </Section>

        <Section title="Configuration" subtitle="Search momentum in VS Code settings" icon={<Book size={16} />}>
          <SettingItem command="momentum.idleTimeoutMinutes" desc="Idle timeout in minutes (default: 5)" />
          <SettingItem command="momentum.enabled" desc="Enable or disable tracking" />
          <SettingItem command="momentum.autoStartTracking" desc="Auto-start on launch" />
          <SettingItem command="momentum.notificationsEnabled" desc="Show session notifications" />
        </Section>

        <Section title="Data and Privacy" icon={<ShieldCheck size={16} />}>
          <p className="text-xs sm:text-sm text-[#A1A1AA]/80 leading-relaxed">
            All data is stored locally in SQLite. No data is sent to any server.
            Your coding activity never leaves your machine.
          </p>
        </Section>

        <Section title="About" icon={<Info size={16} />}>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-[8px] bg-[#18181B] flex items-center justify-center">
              <span className="text-sm font-bold text-[#FAFAFA]">M</span>
            </div>
            <div>
              <p className="text-sm font-semibold text-[#FAFAFA]">Momentum</p>
              <p className="text-xs text-[#A1A1AA] font-mono">Version 1.0.0</p>
            </div>
          </div>
          <p className="text-xs sm:text-sm text-[#A1A1AA]/70 leading-relaxed">
            Build focus, consistency, and daily coding momentum. Built for VS Code.
          </p>
        </Section>
      </div>
    </div>
  )
}

function Section({ title, subtitle, icon, children }: { title: string; subtitle?: string; icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="bg-[#111113] border border-[#27272A] rounded-[20px] p-6">
      <div className="flex items-center gap-2.5 mb-4 sm:mb-5">
        {icon && <span className="text-[#71717A]/40">{icon}</span>}
        <div>
          <h3 className="text-sm font-semibold text-[#FAFAFA]">{title}</h3>
          {subtitle && <p className="text-xs text-[#A1A1AA] mt-0.5">{subtitle}</p>}
        </div>
      </div>
      <div className="space-y-2 sm:space-y-3">{children}</div>
    </div>
  )
}

function SettingItem({ command, desc }: { command: string; desc: string }) {
  return (
    <div className="flex items-start gap-2 sm:gap-2.5">
      <code className="text-xs sm:text-sm bg-[#18181B] text-[#A1A1AA] px-1.5 py-0.5 rounded font-mono border border-[#27272A]">
        {command}
      </code>
      <p className="text-xs sm:text-sm text-[#A1A1AA]">{desc}</p>
    </div>
  )
}
