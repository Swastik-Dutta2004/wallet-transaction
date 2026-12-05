import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface AccountOverviewProps {
  name: string;
  email: string;
  image?: string | null;
  status: "Active" | "Frozen" | "Pending review" | "Suspended";
}

const statusClasses: Record<AccountOverviewProps["status"], string> = {
  Active: "bg-emerald-500/10 text-emerald-700",
  Frozen: "bg-amber-500/10 text-amber-700",
  "Pending review": "bg-amber-500/10 text-amber-700",
  Suspended: "bg-destructive/10 text-destructive",
};

const statusDots: Record<AccountOverviewProps["status"], string> = {
  Active: "bg-emerald-600",
  Frozen: "bg-amber-600",
  "Pending review": "bg-amber-600",
  Suspended: "bg-destructive",
};

export function AccountOverview({ name, email, image, status }: AccountOverviewProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Account overview</CardTitle>
        <CardDescription>Your profile and account standing.</CardDescription>
      </CardHeader>

      <CardContent>
        <div className="flex items-center gap-3">
          <span className="relative grid size-10 place-items-center overflow-hidden rounded-full bg-secondary text-sm font-semibold text-secondary-foreground">
            {image ? (
              <img
                src={image}
                alt=""
                referrerPolicy="no-referrer"
                className="absolute inset-0 size-full object-cover"
              />
            ) : (
              name
                .split(" ")
                .slice(0, 2)
                .map((part) => part[0] ?? "")
                .join("")
            )}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{name}</p>
            <p className="truncate text-sm text-muted-foreground">{email}</p>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between border-t pt-4">
          <span className="text-sm text-muted-foreground">Account status</span>
          <span
            className={`inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-xs font-medium ${statusClasses[status]}`}
          >
            <span className={`size-1.5 rounded-full ${statusDots[status]}`} aria-hidden="true" />
            {status}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
