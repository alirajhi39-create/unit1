import { health } from "../server/handlers.js";
export const GET = (req: Request) => health(req, process.env);
