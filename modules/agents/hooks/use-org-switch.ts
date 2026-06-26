// in your dashboard layout or providers
import { client } from "@/lib/hono";
import { useOrganization } from "@clerk/nextjs";
import { useQuery } from "@tanstack/react-query";


// TanStack Query will auto re-fetch when orgId changes
// because orgId is part of the query key
export const useOrgSwitch = () => {
    const { organization } = useOrganization();
return useQuery({
    queryKey: ["org", organization?.id],
    queryFn: async () => {
        const res = await client.api.agents.$get();
        if (!res.ok) throw new Error("Failed");
        const data = await res.json();
        return data;
    }
})

}
