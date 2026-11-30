import { Suspense } from "react";
import CustomerFavorites from "../../../components/customer-favorites";
import { requireConsumer } from "../session";
import { FavoritesSkeleton } from "../../../components/skeletons";

async function FavoritosGate() {
  const { userId, center } = await requireConsumer();

  return <CustomerFavorites userId={userId} latitude={center.latitude} longitude={center.longitude} />;
}

export default function FavoritosPage() {
  return (
    <main className="min-h-dvh">
      <Suspense
        fallback={
          <FavoritesSkeleton />
        }
      >
        <FavoritosGate />
      </Suspense>
    </main>
  );
}
