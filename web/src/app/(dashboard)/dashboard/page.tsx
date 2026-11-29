"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuth } from "@/features/auth/context/auth-context";

export default function DashboardPage() {
  const router = useRouter();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    router.replace("/login");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl">Authentication is working</CardTitle>
        <CardDescription>
          You are signed in as {user?.name ?? user?.email}.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button type="button" variant="outline" onClick={handleLogout}>
          Log out
        </Button>
      </CardContent>
    </Card>
  );
}
