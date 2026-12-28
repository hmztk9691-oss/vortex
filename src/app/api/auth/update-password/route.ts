import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { getAuthorizationContext } from '@/lib/auth/authorization';
import { checkRateLimit } from '@/lib/auth/rate-limit';
import { rateLimitResponse, readJsonBody, rejectCrossOriginRequest } from '@/lib/auth/request-security';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createClient } from '@/lib/supabase/server';
const schema=z.object({password:z.string().min(12).max(72).refine(v=>new TextEncoder().encode(v).byteLength<=72)}).strict();
export async function POST(request:NextRequest){
 const originError=rejectCrossOriginRequest(request);if(originError)return originError;
 const rate=await checkRateLimit(request,'auth');if(!rate.allowed)return rateLimitResponse(rate.reason);
 if(!isSupabaseConfigured())return NextResponse.json({error:'Authentication is not configured.'},{status:503,headers:{'Cache-Control':'no-store'}});
 const auth=await getAuthorizationContext();if(!auth)return NextResponse.json({error:'A valid password reset session is required.'},{status:401,headers:{'Cache-Control':'no-store'}});
 const body=await readJsonBody(request);if(!body.ok)return body.response;
 const parsed=schema.safeParse(body.data);if(!parsed.success)return NextResponse.json({error:'Password must be at least 12 characters.'},{status:400,headers:{'Cache-Control':'no-store'}});
 try{const supabase=await createClient();const {error}=await supabase.auth.updateUser({password:parsed.data.password});if(error)return NextResponse.json({error:'Password could not be updated. Request a new reset link.'},{status:400,headers:{'Cache-Control':'no-store'}});return NextResponse.json({success:true},{headers:{'Cache-Control':'no-store'}});}
 catch(error){console.error('[auth.update-password] request failed',{name:error instanceof Error?error.name:'UnknownError'});return NextResponse.json({error:'Password update is temporarily unavailable.'},{status:503,headers:{'Cache-Control':'no-store'}});}
}
