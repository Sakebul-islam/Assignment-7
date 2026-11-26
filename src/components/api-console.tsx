"use client";

import { CheckIcon, CopyIcon, Loader2Icon, SendIcon } from "lucide-react";
import { useState, useTransition } from "react";
import {
  type ConsoleRequest,
  type ConsoleResult,
  sendConsoleRequest,
} from "@/actions/console";
import { ChoiceSelect } from "@/components/choice-select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import { ENDPOINT_GROUPS } from "@/lib/endpoints";

const METHODS: ConsoleRequest["method"][] = [
  "GET",
  "POST",
  "PATCH",
  "PUT",
  "DELETE",
];
const ALL = ENDPOINT_GROUPS.flatMap((group) => group.endpoints);
const PRESET_ITEMS = ALL.map((endpoint) => ({
  value: endpoint.id,
  label: `${endpoint.id} ${endpoint.method} ${endpoint.path}`,
}));

export function ApiConsole({ signedInAs }: { signedInAs: string | null }) {
  const [preset, setPreset] = useState("");
  const [method, setMethod] = useState<ConsoleRequest["method"]>("GET");
  const [path, setPath] = useState("/rooms?limit=3");
  const [body, setBody] = useState("");
  const [withToken, setWithToken] = useState(true);
  const [result, setResult] = useState<ConsoleResult | null>(null);
  const [pending, startTransition] = useTransition();
  const { copied, copy } = useCopyToClipboard();

  const choosePreset = (id: string) => {
    const endpoint = ALL.find((item) => item.id === id);
    if (!endpoint) return;
    setMethod(endpoint.method);
    setPath(endpoint.path);
    setBody(
      endpoint.sampleBody ??
        (endpoint.method === "GET" || endpoint.method === "DELETE"
          ? ""
          : "{\n  \n}"),
    );
  };

  const send = () => {
    startTransition(async () => {
      setResult(await sendConsoleRequest({ method, path, body, withToken }));
    });
  };

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="grid h-fit gap-4 rounded-md border p-4">
        <div className="grid gap-1.5">
          <Label htmlFor="preset">Endpoint preset</Label>
          <Select
            items={PRESET_ITEMS}
            value={preset}
            onValueChange={(next) => {
              const id = next ?? "";
              setPreset(id);
              choosePreset(id);
            }}
          >
            <SelectTrigger id="preset" className="w-full">
              <SelectValue placeholder="Choose one of the 42 endpoints…" />
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false}>
              {ENDPOINT_GROUPS.map((group) => (
                <SelectGroup key={group.name}>
                  <SelectLabel>{group.name}</SelectLabel>
                  {group.endpoints.map((endpoint) => (
                    <SelectItem key={endpoint.id} value={endpoint.id}>
                      <span className="font-mono text-xs text-muted-foreground">
                        {endpoint.id} {endpoint.method}
                      </span>
                      {endpoint.path}
                    </SelectItem>
                  ))}
                </SelectGroup>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            Replace :params in the path with real IDs.
          </p>
        </div>

        <div className="grid grid-cols-[110px_1fr] gap-2">
          <ChoiceSelect
            aria-label="Method"
            value={method}
            onValueChange={(next) =>
              setMethod((next || "GET") as ConsoleRequest["method"])
            }
            choices={METHODS.map((item) => ({ value: item, label: item }))}
          />
          <Input
            aria-label="Path"
            value={path}
            onChange={(event) => setPath(event.target.value)}
            className="font-mono"
          />
        </div>

        <div className="grid gap-1.5">
          <Label htmlFor="body">JSON body</Label>
          <Textarea
            id="body"
            value={body}
            onChange={(event) => setBody(event.target.value)}
            rows={8}
            className="font-mono text-xs"
            placeholder={method === "GET" ? "GET requests have no body" : "{ }"}
            disabled={method === "GET"}
          />
          <p className="text-xs text-muted-foreground">
            File uploads (multipart) are easier from the real forms: profile
            avatar, property and room pages.
          </p>
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={withToken}
            onChange={(event) => setWithToken(event.target.checked)}
            className="accent-primary"
          />
          Send my access token
          <span className="text-xs text-muted-foreground">
            ({signedInAs ?? "not signed in"})
          </span>
        </label>

        <Button onClick={send} disabled={pending} className="w-fit">
          {pending ? <Loader2Icon className="animate-spin" /> : <SendIcon />}
          Send request
        </Button>
      </div>

      <div className="grid h-fit gap-2 rounded-md border p-4">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="font-medium">Response</span>
          {result ? (
            <>
              <Badge
                variant={
                  result.status >= 400 || result.status === 0
                    ? "destructive"
                    : "default"
                }
              >
                {result.status || "ERR"}
              </Badge>
              <span className="text-xs text-muted-foreground">
                {result.durationMs} ms
              </span>
              <span className="break-all font-mono text-xs text-muted-foreground">
                {result.url}
              </span>
            </>
          ) : null}
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="ml-auto"
            disabled={!result}
            onClick={() => {
              if (result) void copy(result.body);
            }}
          >
            {copied ? <CheckIcon /> : <CopyIcon />}
            {copied ? "Copied" : "Copy"}
          </Button>
        </div>
        <pre className="max-h-[70vh] min-h-48 overflow-auto whitespace-pre-wrap break-words rounded-sm bg-muted p-3 font-mono text-xs leading-5">
          {result ? result.body : "Send a request to see the API's JSON here."}
        </pre>
      </div>
    </div>
  );
}
