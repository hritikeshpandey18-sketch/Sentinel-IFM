import type { IncomingMessage, ServerResponse } from "node:http";
export declare const LIMITS: Record<string, unknown>;
export declare function handle(req: IncomingMessage, res: ServerResponse): Promise<void>;
