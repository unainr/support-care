import { client } from "@/lib/hono";
import { useQuery } from "@tanstack/react-query";
import { useOrganization } from "@clerk/nextjs";

export const useKnowledge = () => {
  const { organization } = useOrganization();

  return useQuery({
    queryKey: ["knowledge", organization?.id],
    queryFn: async () => {
      const response = await client.api.knowledge.$get();
      if (!response.ok) throw new Error("Failed to load knowledge entries");
      return response.json();
    },
    enabled: !!organization?.id,
  });
};