import { Suspense } from "react";
import ExploreScreen from "../../../components/explore-screen";
import { requireConsumer } from "../session";
import { ExploreSkeleton } from "../../../components/skeletons";

async function ExplorarGate() {
  const { userId, city, center } = await requireConsumer();

  return (
    <ExploreScreen
      mapboxToken={process.env.NEXT_PUBLIC_MAPBOX_TOKEN ?? ""}
      city={city}
      userId={userId}
      latitude={center.latitude}
      longitude={center.longitude}
    />
  );
}

export default function ExplorarPage() {
  return (
    <main className="h-dvh">
      <Suspense
        fallback={
          <ExploreSkeleton />
        }
      >
        <ExplorarGate />
      </Suspense>
    </main>
  );
}
