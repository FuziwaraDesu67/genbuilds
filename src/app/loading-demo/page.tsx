import { MercuryRailLoader } from "@/components/ui/mercury-rail-loader";

export default function LoadingDemoPage() {
  return (
    <div className="flex w-full h-screen items-center justify-center bg-background text-foreground">
      <MercuryRailLoader label="Syncing changes" width={220} speed={2100} />
    </div>
  );
}
