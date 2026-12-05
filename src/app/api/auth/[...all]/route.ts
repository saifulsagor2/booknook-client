import { toNextJsHandler } from "better-auth/next-js";
import { auth, connectAuthDatabase } from "@/lib/auth";

const handlers = toNextJsHandler(auth);
const withDatabaseConnection =
  (handler: (request: Request) => Promise<Response>) =>
  async (request: Request) => {
    await connectAuthDatabase();
    return handler(request);
  };

export const GET = withDatabaseConnection(handlers.GET);
export const POST = withDatabaseConnection(handlers.POST);
export const PUT = withDatabaseConnection(handlers.PUT);
export const PATCH = withDatabaseConnection(handlers.PATCH);
export const DELETE = withDatabaseConnection(handlers.DELETE);
