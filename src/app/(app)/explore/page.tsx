import { listOpenRequests } from "@/features/requests/queries";
import { ExploreView } from "@/features/requests/ExploreView";

export default async function ExplorePage() {
  const requests = await listOpenRequests();
  return <ExploreView requests={requests} />;
}
