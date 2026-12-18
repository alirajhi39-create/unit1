import { health, type Env } from "../../server/handlers";
type Ctx = { request: Request; env: Env };
export const onRequestGet = ({ request, env }: Ctx) => health(request, env);
