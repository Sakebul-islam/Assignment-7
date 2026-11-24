"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { SendIcon } from "lucide-react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";
import { RhfText, RhfTextArea } from "@/components/form/rhf-fields";
import { Button } from "@/components/ui/button";
import { type ContactValues, contactSchema } from "@/lib/schemas";
import { CONTACT_EMAIL } from "@/lib/site";

// There is no mail server behind the frontend, so a valid message opens the visitor's own
// email app with everything filled in. Nothing is pretended to be "sent".
export function ContactForm() {
  const form = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", subject: "", message: "" },
    mode: "onTouched",
  });

  const submit = form.handleSubmit((values) => {
    const subject = encodeURIComponent(`[RoomMate Hub] ${values.subject}`);
    const body = encodeURIComponent(
      `${values.message}\n\n— ${values.name} (${values.email})`,
    );
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
    toast.success("Opening your email app with the message filled in");
  });

  return (
    <FormProvider {...form}>
      <form noValidate onSubmit={submit} className="grid gap-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <RhfText label="Your name" name="name" autoComplete="name" />
          <RhfText
            label="Your email"
            name="email"
            type="email"
            autoComplete="email"
          />
        </div>
        <RhfText
          label="Subject"
          name="subject"
          placeholder="What is it about?"
        />
        <RhfTextArea label="Message" name="message" rows={5} maxLength={2000} />
        <Button type="submit" size="lg" className="w-fit">
          <SendIcon /> Write to us
        </Button>
      </form>
    </FormProvider>
  );
}
