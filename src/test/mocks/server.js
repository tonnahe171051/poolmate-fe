import { setupServer } from "msw/node";
import { handlers } from "./handlers";

// Setup MSW server với handlers
export const server = setupServer(...handlers);
