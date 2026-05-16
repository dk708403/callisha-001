import { createFileRoute } from "@tanstack/react-router";
import { AuthScreen } from "./login";

export const Route = createFileRoute("/signup")({
  head: () => ({ meta: [{ title: "Create your account — CALLISHA" }] }),
  validateSearch: (search: Record<string, unknown>) => ({
    temp: search.temp === "true" || search.temp === true,
  }),
  component: () => {
    const { temp } = Route.useSearch();
    return <AuthScreen mode="signup" autoTemp={temp} />;
  },
});

