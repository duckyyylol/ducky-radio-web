import type { RequestHandler } from "@sveltejs/kit";
import { BRIDGE_BASE_URL } from "$app/env/private";

export const GET: RequestHandler = async ({fetch}): Promise<Response> => {
  const res = await fetch(`${BRIDGE_BASE_URL}/queue`);

  if(!res.ok) return Response.json(null);

  return Response.json(await res.json());
}
