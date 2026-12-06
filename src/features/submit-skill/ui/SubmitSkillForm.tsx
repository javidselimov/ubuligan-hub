import { zodResolver } from "@hookform/resolvers/zod";
import { ExternalLink } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/shared/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/shared/ui/form";
import { Input } from "@/shared/ui/input";

import { buildIssueUrl } from "../lib/build-issue-url";
import {
  SubmitSkillSchema,
  type SubmitSkillInput,
  type SubmitSkillValues,
} from "../model/submit-skill.schema";

export type SubmitSkillFormProps = { hubRepo: string };

const fieldClass = "border-border-strong bg-black/40 text-heading focus-visible:border-primary";

/** Opens a prefilled GitHub issue; the add-skill workflow validates and registers the repo. */
export function SubmitSkillForm({ hubRepo }: SubmitSkillFormProps) {
  const [issueUrl, setIssueUrl] = useState<string | null>(null);
  const form = useForm<SubmitSkillInput, unknown, SubmitSkillValues>({
    resolver: zodResolver(SubmitSkillSchema),
    defaultValues: { repo: "", path: "", note: "" },
  });

  function onSubmit(values: SubmitSkillValues) {
    const url = buildIssueUrl(hubRepo, values);
    setIssueUrl(url);
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-6">
        <FormField
          control={form.control}
          name="repo"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-xs tracking-widest text-subtle uppercase">
                --repo <span className="text-primary">*</span>
              </FormLabel>
              <FormControl>
                <Input placeholder="owner/repo" className={fieldClass} {...field} />
              </FormControl>
              <FormDescription>Public GitHub repo with at least one SKILL.md.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="path"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-xs tracking-widest text-subtle uppercase">
                --path
              </FormLabel>
              <FormControl>
                <Input placeholder="skills/my-skill (optional)" className={fieldClass} {...field} />
              </FormControl>
              <FormDescription>Only index SKILL.md files under this folder.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="note"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-xs tracking-widest text-subtle uppercase">
                --note
              </FormLabel>
              <FormControl>
                <Input
                  placeholder="anything reviewers should know"
                  className={fieldClass}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" size="lg">
          $ ./submit <ExternalLink aria-hidden="true" />
        </Button>
        {issueUrl && (
          <output className="block text-sm text-muted-foreground">
            <span aria-hidden="true" className="text-primary">
              ➜
            </span>{" "}
            Issue form opened in a new tab.{" "}
            <a
              href={issueUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline"
            >
              Open it again
            </a>{" "}
            if it was blocked.
          </output>
        )}
      </form>
    </Form>
  );
}
