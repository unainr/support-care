"use client"

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";
import { useCreateKnowledge } from "@/modules/knowledge/hooks/use-create-knowledge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldDescription,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { InputGroupTextarea } from "@/components/ui/input-group";
import { Spinner } from "@/components/ui/spinner";

const formSchema = z.object({
  title: z.string().min(2, "Title must be at least 2 characters.").max(120, "Title must be at most 120 characters."),
  bodyMd: z.string().min(10, "Content must be at least 10 characters.").max(3000, "Content must be at most 3000 characters."),
});

type FormValues = z.infer<typeof formSchema>;

type CreateKnowledgeFormProps = {
  agentId: string;
  onSuccess?: () => void;
};

export function CreateKnowledgeForm({ agentId, onSuccess }: CreateKnowledgeFormProps) {
  const { mutate, isPending } = useCreateKnowledge();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      bodyMd: "",
    },
  });

  const handleSubmit = (values: FormValues) => {
    mutate(
      {
        agentId,
        sourceType: "manual",
        title: values.title,
        bodyMd: values.bodyMd,
      },
      {
        onSuccess: () => {
          toast.success("Knowledge entry created.");
          form.reset();
          onSuccess?.();
        },
        onError: () => {
          toast.error("Failed to create knowledge entry.");
        },
      },
    );
  };

  return (
    <Card className="w-full rounded-xl border border-border bg-card">
      <CardHeader className="pb-4">
        <CardTitle>Add knowledge</CardTitle>
        <CardDescription>
          Create a manual knowledge entry for the selected agent.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form id="create-knowledge-form" onSubmit={form.handleSubmit(handleSubmit)}>
          <FieldGroup>
            <Controller
              name="title"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="knowledge-title">Title</FieldLabel>
                  <Input
                    {...field}
                    id="knowledge-title"
                    placeholder="Example: Refund policy summary"
                    autoComplete="off"
                    aria-invalid={fieldState.invalid}
                  />
                  <FieldDescription>
                    Short title for the knowledge item.
                  </FieldDescription>
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              name="bodyMd"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="knowledge-body">Content</FieldLabel>
                  <InputGroupTextarea
                    {...field}
                    id="knowledge-body"
                    placeholder="Enter the knowledge content in markdown..."
                    rows={8}
                    className="min-h-48 resize-none"
                    aria-invalid={fieldState.invalid}
                  />
                  <FieldDescription>
                    The text used by the agent to answer visitor questions.
                  </FieldDescription>
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
          </FieldGroup>
        </form>

        <div className="mt-6 flex items-center justify-end gap-2">
          <Button
            type="submit"
            form="create-knowledge-form"
            disabled={isPending}
          >
            {isPending ? (
              <>
                <Spinner className="mr-2" /> Create
              </>
            ) : (
              "Create"
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
