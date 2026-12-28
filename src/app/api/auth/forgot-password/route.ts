import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { authUnavailableResponse, rateLimitResponse, readJsonBody, rejectCrossOriginRequest } from '@/lib/auth/request-security';
import { checkRateLimit } from '@/lib/auth/rate-limit';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createClient } from '@/lib/supabase/server';
const schema=z.object({email:z.string().trim().toLowerCase().email().max(254),locale:z.enum(['ar','en']).default('en')}).strict();
export async function POST(request:NextRequest){
 const originError=rejectCrossOriginRequest(request);if(originError)return originError;
 const rate=await checkRateLimit(request,'auth');if(!rate.allowed)return rateLimitResponse(rate.reason);
 if(!isSupabaseConfigured())return authUnavailableResponse();
 const body=await readJsonBody(request);if(!body.ok)return body.response;
 const parsed=schema.safeParse(body.data);if(!parsed.success)return NextResponse.json({error:'Enter a valid email address.'},{status:400,headers:{'Cache-Control':'no-store'}});
 try{
  const supabase=await createClient();const origin=process.env.APP_ORIGIN||request.nextUrl.origin;
  const redirectTo=new URL('/auth/callback?next='+encodeURIComponent('/'+parsed.data.locale+'/reset-password'),origin).toString();
  const {error}=await supabase.auth.resetPasswordForEmail(parsed.data.email,{redirectTo});
  if(error)console.error('[auth.forgot-password] provider rejected request',{name:error.name});
  return NextResponse.json({message:'If the account exists, a reset email will be sent.'},{status:202,headers:{'Cache-Control':'no-store'}});
 }catch(error){console.error('[auth.forgot-password] request failed',{name:error instanceof Error?error.name:'UnknownError'});return NextResponse.json({error:'Password recovery is temporarily unavailable.'},{status:503,headers:{'Cache-Control':'no-store'}});}
}
