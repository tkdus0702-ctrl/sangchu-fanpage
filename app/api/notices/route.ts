import {NextResponse} from 'next/server';
import {isAdmin} from '@/lib/admin';
function sameOrigin(req: Request) {
  const origin = req.headers.get('origin');
  return origin === new URL(req.url).origin;
}
import {supabaseAdmin} from '@/lib/supabaseAdmin';
const db = () => supabaseAdmin;
export const maxDuration = 60;
export const dynamic = 'force-dynamic';
import {syncNotices,listNotices,members,cafeAllowed} from '@/lib/sangchu-notices';
import {randomUUID} from 'node:crypto';
const reply=(data:unknown,status=200)=>NextResponse.json(data,{status,headers:{'Cache-Control':'private, no-store'}});
export async function GET(req: Request){try{const admin=new URL(req.url).searchParams.get('public')!=='1'&&await isAdmin();await syncNotices();return reply({admin,...await listNotices(admin)});}catch(e){console.error('Notice GET',e);return reply({error:'공지 조회 실패. SQL 및 서버 로그를 확인하세요.'},500);}}
export async function POST(req:Request){if(!sameOrigin(req)||!await isAdmin())return reply({error:'관리자 권한 필요'},403);try{const b=await req.json();if(b.action==='sync'){const results=await syncNotices(true);return reply({ok:true,results});}const client=db();if(b.action==='add'){if(!members.includes(b.member)||!['soop','cafe'].includes(b.platform)||typeof b.title!=='string'||!b.title.trim()||b.title.length>300)return reply({error:'입력값 확인'},400);let u:URL;try{u=new URL(b.url);}catch{return reply({error:'원문 URL 확인'},400);}if(u.protocol!=='https:'||!(b.platform==='soop'?['www.sooplive.com','sooplive.com','ch.sooplive.com','bj.afreecatv.com'].includes(u.hostname):u.hostname==='cafe.naver.com'))return reply({error:'공식 원문 URL만 가능'},400);if(b.platform==='cafe'&&!cafeAllowed())return reply({error:'카페 공개 허가 설정 필요'},400);const d=new Date(b.date);if(!Number.isFinite(d.getTime()))return reply({error:'날짜 확인'},400);const {error}=await client.from('sangchu_notices').insert({id:`manual:${randomUUID()}`,source:'manual',platform:b.platform,member:b.member,board:'수동 등록',title:b.title.trim(),url:u.href,published_at:d.toISOString(),restricted:b.platform==='cafe'});if(error)throw error;}else if(b.action==='edit'){if(typeof b.id!=='string'||!members.includes(b.member)||typeof b.title!=='string'||!b.title.trim()||b.title.length>300||typeof b.hidden!=='boolean'||![null,true,false].includes(b.pin))return reply({error:'입력값 확인'},400);const {error}=await client.from('sangchu_notices').update({title_override:b.title.trim(),member_override:b.member,hidden:b.hidden,pin_override:b.pin}).eq('id',b.id);if(error)throw error;}else if(b.action==='reset'){const {error}=await client.from('sangchu_notices').update({title_override:null,member_override:null,pin_override:null,hidden:false}).eq('id',b.id);if(error)throw error;}else return reply({error:'지원하지 않는 작업'},400);return reply({ok:true});}catch(e){console.error('Notice POST',e);return reply({error:'공지 관리 요청 실패'},500);}}
