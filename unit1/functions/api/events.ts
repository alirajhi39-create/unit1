import { eventsGet, eventsPost, eventsDelete, type Env } from "../../server/handlers";
type Ctx = { request: Request; env: Env };
export const onRequestGet = ({ request, env }: Ctx) => eventsGet(request, env);
export const onRequestPost = ({ request, env }: Ctx) => eventsPost(request, env);
export const onRequestDelete = ({ request, env }: Ctx) => eventsDelete(request, env);
