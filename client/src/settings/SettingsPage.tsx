import { DevicesSection } from "./DevicesSection"

export function SettingsPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-heading text-2xl font-semibold text-strong-foreground">
        Settings
      </h1>
      <DevicesSection />
    </div>
  )
}
