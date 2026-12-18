import { eventsGet, eventsPost, eventsDelete } from "../server/handlers.js";
export const GET = (req: Request) => eventsGet(req, process.env);
export const POST = (req: Request) => eventsPost(req, process.env);
export const DELETE = (req: Request) => eventsDelete(req, process.env);
