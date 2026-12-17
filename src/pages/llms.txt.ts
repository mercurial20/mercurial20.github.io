import type { APIRoute } from 'astro';
import { llmsShort } from '../llms';

export const GET: APIRoute = () => new Response(llmsShort(), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
