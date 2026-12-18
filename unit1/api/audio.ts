import { audioGet, audioPut, audioDelete } from "../server/handlers.js";
export const GET = (req: Request) => audioGet(req, process.env);
export const PUT = (req: Request) => audioPut(req, process.env);
export const DELETE = (req: Request) => audioDelete(req, process.env);
