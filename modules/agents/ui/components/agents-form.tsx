"use client"

import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"
import { toast } from "sonner"
import * as z from "zod"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  Bot,
  PaintBrushIcon,
  TextIcon,
  LinkIcon,
} from "@hugeicons/core-free-icons"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldDescription,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  InputGroupTextarea,
} from "@/components/ui/input-group"
import { useCreateAgent } from "@/modules/hooks/use-create-agent"
import { Spinner } from "@/components/ui/spinner"

const formSchema = z.object({
  name: z
    .string()
    .min(2, "Agent name must be at least 2 characters.")
    .max(32, "Agent name must be at most 32 characters."),
  
  introMessage: z
    .string()
    .min(10, "Intro message must be at least 10 characters.")
    .max(160, "Intro message must be at most 160 characters."),
  themeColor: z
    .string()
})

type FormValues = z.infer<typeof formSchema>

export function CreateAgentForm() {
    const {mutate,isPending}=useCreateAgent()
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      introMessage: "Hi! How can I help you today?",
      themeColor: "#000000",
    },
  })

  // auto-generate slug from name
  

   function onSubmit(data: FormValues) {
    mutate(data,{
        onSuccess: () => {
            toast.success("Agent created successfully.")
            form.reset()
        },
        onError: (error) => {
            toast.error("Something went wrong.")
        }
    })
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-6">
      <Card className="w-full">

        {/* Header */}
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <HugeiconsIcon icon={Bot} size={20} color="currentColor" strokeWidth={1.5} />
            </div>
            <div>
              <CardTitle className="text-lg">Create Agent</CardTitle>
              <CardDescription>
                Set up your AI chat agent in seconds.
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <form id="create-agent-form" onSubmit={form.handleSubmit(onSubmit)}>
            <FieldGroup>

              {/* Name */}
              <Controller
                name="name"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="agent-name">
                      <span className="flex items-center gap-1.5">
                        <HugeiconsIcon icon={Bot} size={14} color="currentColor" strokeWidth={1.5} />
                        Agent Name
                      </span>
                    </FieldLabel>
                    <Input
                      {...field}
                      id="agent-name"
                      placeholder="Support Bot"
                      autoComplete="off"
                      aria-invalid={fieldState.invalid}
                    />
                    <FieldDescription>
                      This is what your visitors will see at the top of the chat.
                    </FieldDescription>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

            

              {/* Intro Message */}
              <Controller
                name="introMessage"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="agent-intro">
                      <span className="flex items-center gap-1.5">
                        <HugeiconsIcon icon={TextIcon} size={14} color="currentColor" strokeWidth={1.5} />
                        Intro Message
                      </span>
                    </FieldLabel>
                    <InputGroup>
                      <InputGroupTextarea
                        {...field}
                        id="agent-intro"
                        placeholder="Hi! How can I help you today?"
                        rows={3}
                        className="min-h-20 resize-none"
                        aria-invalid={fieldState.invalid}
                      />
                      <InputGroupAddon align="block-end">
                        <InputGroupText className="tabular-nums">
                          {field.value.length}/160
                        </InputGroupText>
                      </InputGroupAddon>
                    </InputGroup>
                    <FieldDescription>
                      First message visitors see when the chat opens.
                    </FieldDescription>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              {/* Theme Color */}
              <Controller
                name="themeColor"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="agent-color">
                      <span className="flex items-center gap-1.5">
                        <HugeiconsIcon icon={PaintBrushIcon} size={14} color="currentColor" strokeWidth={1.5} />
                        Theme Color
                      </span>
                    </FieldLabel>
                    <InputGroup>
                      <InputGroupAddon align="inline-start">
                        <input
                          type="color"
                          value={field.value}
                          onChange={(e) => field.onChange(e.target.value)}
                          className="size-6 cursor-pointer rounded border-0 bg-transparent p-0"
                        />
                      </InputGroupAddon>
                      <Input
                        {...field}
                        id="agent-color"
                        placeholder="#000000"
                        autoComplete="off"
                        aria-invalid={fieldState.invalid}
                      />
                    </InputGroup>
                    <FieldDescription>
                      Used for the chat bubble and header.
                    </FieldDescription>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

            </FieldGroup>
          </form>
        </CardContent>

        {/* Footer */}
        <div className="flex items-center justify-between border-t px-6 py-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => form.reset()}
          >
            Reset
          </Button>
          <Button
            type="submit"
            form="create-agent-form"
            disabled={isPending}
          >
           {isPending ? (
						<>
							<Spinner className="mr-2" /> Creating...
						</>
					) : (
						<>Create Agent</>
					)}
          </Button>
        </div>

      </Card>
    </div>
  )
}