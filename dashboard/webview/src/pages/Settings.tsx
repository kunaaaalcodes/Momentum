export function Settings() {
  return (
    <div className="max-w-4xl animate-fade-in">
      <div className="mb-5">
        <h2 className="text-xl font-semibold text-white tracking-tight">Settings</h2>
        <p className="text-xs text-text-tertiary mt-0.5">Configuration and information</p>
      </div>

      <div className="space-y-3">
        <Section title="Commands" subtitle="Run from Command Palette (Ctrl+Shift+P)">
          <SettingItem command="DevPulse: Open Dashboard" desc="Open this dashboard" />
          <SettingItem command="DevPulse: Export Report" desc="Export data as Markdown, JSON, or CSV" />
          <SettingItem command="DevPulse: Start Session" desc="Manually start tracking" />
          <SettingItem command="DevPulse: Stop Session" desc="Stop the current session" />
          <SettingItem command="DevPulse: Today's Stats" desc="View today's stats" />
          <SettingItem command="DevPulse: Reset Data" desc="Delete all tracking data" />
        </Section>

        <Section title="Configuration" subtitle='Search "devpulse" in VS Code settings'>
          <SettingItem command="devpulse.idleTimeoutMinutes" desc="Idle timeout in minutes (default: 5)" />
          <SettingItem command="devpulse.enabled" desc="Enable or disable tracking" />
          <SettingItem command="devpulse.autoStartTracking" desc="Auto-start on launch" />
          <SettingItem command="devpulse.notificationsEnabled" desc="Show session notifications" />
        </Section>

        <Section title="Data & Privacy">
          <p className="text-[11px] text-text-tertiary/80 leading-relaxed">
            All data is stored locally in SQLite. No data is sent to any server.
            Your coding activity never leaves your machine.
          </p>
        </Section>

        <Section title="About">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-xs font-bold text-white">D</div>
            <div>
              <p className="text-sm font-semibold text-text-primary">DevPulse</p>
              <p className="text-[11px] text-text-tertiary">Version 1.0.0</p>
            </div>
          </div>
          <p className="text-[11px] text-text-tertiary/70 leading-relaxed">
            Track your coding activity and gain insights into your development workflow.
            Built for VS Code.
          </p>
        </Section>
      </div>
    </div>
  )
}

function Section({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="bg-surface-card border border-border rounded-xl p-4">
      <h3 className="text-xs font-semibold text-text-primary mb-0.5">{title}</h3>
      {subtitle && <p className="text-[10px] text-text-tertiary mb-3">{subtitle}</p>}
      <div className="space-y-1.5">{children}</div>
    </div>
  )
}

function SettingItem({ command, desc }: { command: string; desc: string }) {
  return (
    <div className="flex items-start gap-2">
      <code className="text-[11px] bg-white/5 text-text-secondary px-1.5 py-0.5 rounded shrink-0 font-mono">
        {command}
      </code>
      <p className="text-[11px] text-text-tertiary">{desc}</p>
    </div>
  )
}
