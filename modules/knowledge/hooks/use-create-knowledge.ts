import { client } from "@/lib/hono";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { InferRequestType, InferResponseType } from "hono/client";

type ResponseType = InferResponseType<typeof client.api.knowledge.$post>;
type RequestType = InferRequestType<typeof client.api.knowledge.$post>["json"];

export const useCreateKnowledge = () => {
  const queryClient = useQueryClient();

  return useMutation<ResponseType, Error, RequestType>({
    mutationFn: async (json) => {
      const response = await client.api.knowledge.$post({ json });

      if (!response.ok) {
        throw new Error("Failed to create knowledge entry");
      }

      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["knowledge"] });
    },
  });
};
