import { audioGet, audioPut, audioDelete, type Env } from "../../server/handlers";
type Ctx = { request: Request; env: Env };
export const onRequestGet = ({ request, env }: Ctx) => audioGet(request, env);
export const onRequestPut = ({ request, env }: Ctx) => audioPut(request, env);
export const onRequestDelete = ({ request, env }: Ctx) => audioDelete(request, env);
