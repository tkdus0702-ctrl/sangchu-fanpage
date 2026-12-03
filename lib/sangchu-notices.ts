import { randomUUID } from 'node:crypto';
import { supabaseAdmin } from './supabaseAdmin';
const db = () => supabaseAdmin;
export const members=['유상츄','이리스'];
const stations=[['유상츄','hiyam2411']];
const menus:[string,number,string][]=[['이리스',1,'전체공지'],['이리스',66,'주간일정'],['유상츄',83,'츄공지'],['유상츄',85,'츄소리']];
export const cafeAllowed=()=>true;
type Row={id:string;source:string;platform:string;member:string;board:string;title:string;url:string;published_at:string;source_pinned:boolean;restricted:boolean};
async function json(url:string){const r=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(8000),headers:{Accept:'application/json'}});if(!r.ok)throw Error(`HTTP ${r.status}`);return JSON.parse(new TextDecoder('utf-8').decode(await r.arrayBuffer()));}
function date(v:unknown) {
  if (typeof v !== 'string' && typeof v !== 'number') return null;
  const text=typeof v==='string'?v.trim().replace(' ','T'):null;
  const t=new Date(text===null?Number(v): /(?:Z|[+-]\d{2}:?\d{2})$/i.test(text)?text:text+'+09:00');
  return Number.isFinite(t.getTime())?t.toISOString():null;
}
export function parseSoop(data:any,member:string,station:string):Row[]{if(!Array.isArray(data.contents))throw Error('SOOP 응답 형식 변경');const out=new Map<string,Row>();for(const [items,pinned] of [[data.contents,false],[data.noticeData??[],true]] as const){for(const x of items){const board=String(x.display?.bbsName??'');if(x.userId!==station||Number(x.boardType)===105||/^VOD$/i.test(board.trim()))continue;const d=date(x.regDate);if(!d||!x.titleNo||!x.titleName)continue;const id=`soop:${station}:${x.titleNo}`;out.set(id,{id,source:'soop',platform:'soop',member,board,title:String(x.titleName),url:`https://www.sooplive.com/station/${station}/post/${x.titleNo}`,published_at:d,source_pinned:pinned||Number(x.noticeYn)>0||!!x.pin,restricted:false});}}return [...out.values()];}
export function parseCafe(data:any,member:string,menu:number,board:string):Row[]{if(!Array.isArray(data.result?.articleList))throw Error('카페 응답 형식 변경');const out=new Map<string,Row>();for(const entry of data.result.articleList){const x=entry.item;if(!x||Number(x.menuId)!==menu||x.blindArticle||x.delParent||!x.articleId||!x.subject)continue;const d=date(x.writeDateTimestamp);if(!d)continue;const restricted=x.openArticle!==true||x.restrictMenu===true;if(restricted&&!cafeAllowed())continue;const id=`cafe:${x.articleId}`;out.set(id,{id,source:'cafe',platform:'cafe',member,board,title:String(x.subject),url:`https://cafe.naver.com/f-e/cafes/31612827/articles/${x.articleId}`,published_at:d,source_pinned:/NOTICE|PIN/i.test(String(entry.type)),restricted});}return [...out.values()];}
export async function syncNotices(force=false) {
  const client = db();
  if (!force) {
    const {data: states, error} = await client.from('sangchu_notice_sync').select('source_key,checked_at');
    if (error) throw error;
    const checked = new Map((states ?? []).map(s => [s.source_key, Date.parse(s.checked_at)]));
    const keys = [...stations.map(([,s]) => 'soop:'+s), ...menus.map(([,id]) => 'cafe:'+id)];
    if (keys.every(key => Date.now() - (checked.get(key) ?? 0) < 1800000)) return [];
  }
  const token = randomUUID();
  const {data: acquired, error} = await client.rpc('sangchu_claim_notice_sync', {p_token:token});
  if (error) throw error;
  if (!acquired) return [];
  const results = await syncNoticesUnlocked(force);
  const {error: releaseError} = await client.rpc('sangchu_release_notice_sync', {p_token:token});
  if (releaseError) console.error('Notice lease release failed', releaseError.message);
  return results;
}
async function syncNoticesUnlocked(force=false){const client=db();const sources=[...stations.map(([m,s])=>({key:`soop:${s}`,load:async()=>{const rows:Row[]=[];for(let page=1;page<=5;page++){const d=await json(`https://api-channel.sooplive.com/v1.1/channel/${s}/board?page=${page}`);rows.push(...parseSoop(d,m,s));if(page>=Number(d.meta?.totalPages??1)||Number(d.meta?.currentPage??page)!==page)break;}return rows;}})),...menus.map(([m,id,b])=>({key:`cafe:${id}`,load:async()=>parseCafe(await json(`https://apis.naver.com/cafe-web/cafe-boardlist-api/v1/cafes/31612827/menus/${id}/articles?page=1&pageSize=30`),m,id,b)}))];const {data:states,error}=await client.from('sangchu_notice_sync').select('*');if(error)throw error;const map=new Map((states??[]).map(x=>[x.source_key,x]));const due=sources.filter(s=>force||Date.now()-Date.parse(map.get(s.key)?.checked_at??'1970-01-01')>=1800000);const results=await Promise.all(due.map(async s=>{let error:string|null=null;try{const rows=s.load?await s.load():[];const merged=new Map<string,Row>();for(const r of rows){const old=merged.get(r.id);merged.set(r.id,{...r,source_pinned:r.source_pinned||!!old?.source_pinned});}const unique=[...merged.values()];if(unique.length){const {error:e}=await client.from('sangchu_notices').upsert(unique,{onConflict:'id',defaultToNull:false});if(e)throw e;} // preserve older rows; clear outdated pins after a successful snapshot
if(s.key.startsWith('soop:')){const ids=unique.filter(r=>r.source_pinned).map(r=>r.id);let q=client.from('sangchu_notices').update({source_pinned:false}).eq('source_pinned',true);if(s.key.startsWith('soop:'))q=q.like('id',`${s.key}:%`);else {const menu=menus.find(x=>`cafe:${x[1]}`===s.key)!;q=q.eq('source','cafe').eq('member',menu[0]).eq('board',menu[2]);}if(ids.length)q=q.not('id','in',`(${ids.join(',')})`);const {error:e}=await q;if(e)throw e;}
}catch(e){error=e instanceof Error?e.message:'수집 실패';}const {error:stateError}=await client.from('sangchu_notice_sync').upsert({source_key:s.key,checked_at:new Date().toISOString(),error});if(stateError)throw stateError;return {source:s.key,error};}));return results;}
export async function listNotices(admin:boolean){const client=db();let q=client.from('sangchu_notices').select('*').order('published_at',{ascending:false}).limit(1000);if(!admin)q=q.eq('hidden',false);if(!cafeAllowed())q=q.eq('restricted',false);const {data,error}=await q;if(error)throw error;const {data:states,error:se}=await client.from('sangchu_notice_sync').select('*');if(se)throw se;return {posts:(data??[]).map(r=>({...r,board:r.board,title:r.title_override??r.title,member:r.member_override??r.member,pinned:r.pin_override??r.source_pinned})),warnings:(states??[]).filter(s=>s.error).map(s=>s.source_key),checkedAt:(states??[]).map(s=>s.checked_at).sort().at(-1)??null,cafeAllowed:cafeAllowed()};}
