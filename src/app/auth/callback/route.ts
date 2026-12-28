import { NextResponse, type NextRequest } from 'next/server';
import type { EmailOtpType } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';
const allowedTypes=new Set<EmailOtpType>(['signup','recovery','invite','email','magiclink','email_change']);
function safeNext(value:string|null){if(!value||!value.startsWith('/')||value.startsWith('//')||value.includes('\\'))return '/en/';return value;}
export async function GET(request:NextRequest){
 const next=safeNext(request.nextUrl.searchParams.get('next'));const locale=next.match(/^\/(ar|en)(?:\/|$)/)?.[1]??'en';
 const failure=()=>NextResponse.redirect(new URL('/'+locale+'/login?auth=confirmation_failed',request.url));
 if(!isSupabaseConfigured())return failure();
 const supabase=await createClient();const code=request.nextUrl.searchParams.get('code');const tokenHash=request.nextUrl.searchParams.get('token_hash');const type=request.nextUrl.searchParams.get('type');
 if(code){const {error}=await supabase.auth.exchangeCodeForSession(code);if(error)return failure();}
 else if(tokenHash&&type&&allowedTypes.has(type as EmailOtpType)){const {error}=await supabase.auth.verifyOtp({token_hash:tokenHash,type:type as EmailOtpType});if(error)return failure();}
 else return failure();
 return NextResponse.redirect(new URL(next,request.url));
}
