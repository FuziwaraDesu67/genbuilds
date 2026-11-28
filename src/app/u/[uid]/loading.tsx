import { MercuryRailLoader } from "@/components/ui/mercury-rail-loader";

export default function ProfileLoading() {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black text-foreground">
      <MercuryRailLoader label="Loading character showcase" width={240} speed={1800} />
    </div>
  );
}
