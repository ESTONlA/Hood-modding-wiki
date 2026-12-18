import {readFile,writeFile,readdir,mkdir,cp,stat} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {runInNewContext} from 'node:vm';
import {readReleases,renderHistory} from './release-notes.mjs';
const root=path.resolve(fileURLToPath(new URL('../',import.meta.url)));
const context={window:{}};
runInNewContext(await readFile(path.join(root,'assets/js/navigation.js'),'utf8'),context);
const navigation=context.window.WIKI_PAGES;
if(!Array.isArray(navigation)||!navigation.length)throw Error('Missing page navigation');
const listed=new Set();
for(const row of navigation){
 if(!Array.isArray(row)||row.length!==3||row.some(s=>typeof s!=='string'||!s.trim())||!/^[-a-z0-9]+$/.test(row[0]))throw Error('Invalid navigation entry');
 if(listed.has(row[0]))throw Error(`Duplicate navigation entry: ${row[0]}`);
 listed.add(row[0]);
}
for (const [group, subdivisions] of Object.entries(context.window.WIKI_SUBGROUPS || {})) {
 const expected = navigation.filter(row => row[2]===group).map(row => row[0]).sort();
 const members = subdivisions.flatMap(([label, ids]) => {
  if (!label || !Array.isArray(ids) || !ids.length) throw Error(`Invalid subgroup: ${group}`);
  return ids;
 }).sort();
 if (!expected.length || expected.join(',')!==members.join(',')) {
  throw Error(`Subgroups must list each guide once: ${group}`);
 }
}
const pages=await readdir(path.join(root,'docs'));
const changelogFile=path.join(root,'docs/changelog.html');
const previousChangelog=await readFile(changelogFile,'utf8');
const releaseMarker=/<!-- releases:start -->[\s\S]*?<!-- releases:end -->/;
if (!releaseMarker.test(previousChangelog)) throw Error('Missing changelog release markers');
const releases=await readReleases();
const changelog=previousChangelog.replace(releaseMarker,()=>`<!-- releases:start -->\n${renderHistory(releases)}\n<!-- releases:end -->`);
if (changelog!==previousChangelog) await writeFile(changelogFile,changelog);
const entries=[];
const decode=s=>s.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;|&rsquo;/g,"'").replace(/&middot;/g,' ').replace(/&rarr;/g,' ').replace(/&amp;/g,'&');
const escape=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
runInNewContext(await readFile(path.join(root,'assets/data/pck-index.js'),'utf8'),context);
const pack=context.window.HOOD_PACK;
const packPaths=new Set(pack?.files?.map(row=>row.path));
if (!pack?.files?.length || packPaths.size!==pack.files.length ||
    Object.values(pack.counts).reduce((total,count)=>total+count,0)!==pack.files.length) {
 throw Error('Invalid pack directory index');
}
let referenceCount=0;
for (const row of pack.files) {
 const references=row.references || [];
 if (new Set(references).size!==references.length ||
     references.some(target=>target===row.path||!packPaths.has(target))) {
  throw Error(`Invalid reference targets for ${row.path}`);
 }
 referenceCount+=references.length;
}
if (!referenceCount) throw Error('Missing PCK resource references');
runInNewContext(await readFile(path.join(root,'assets/data/game-catalogs.js'),'utf8'),context);
const catalogs=context.window.HOOD_CATALOGS;
const catalogKeys=['items','recipes','vehicles','jobs','quests'];
if (catalogs?.version!==pack.gameVersion || catalogKeys.some(key=>{
 const rows=catalogs?.[key];
 return !Array.isArray(rows)||!rows.length||rows.some(row=>typeof row.id!=='string'||!row.id)||
   new Set(rows.map(row=>row.id)).size!==rows.length;
})) throw Error('Invalid or mismatched game data catalogs');
const api=pack.files.filter(row=>row.path==='scripts/modding/hood_api.gd'||row.path.startsWith('scripts/modding/api/'));
const signatures=api.map(row=>{
 const id=path.basename(row.path,'.gd');
 const methods=(row.symbols||[]).filter(([kind,name,,signature])=>kind==='func'&&!name.startsWith('_')&&signature);
 return methods.length
  ? `<h3 id="api-${id}">${id}</h3>\n<p><code>res://${escape(row.path)}</code></p>\n<ul>\n${methods.map(([, ,line,signature])=>`<li><code>${escape(signature)}</code> (line ${line})</li>`).join('\n')}\n</ul>`
  : '';
}).filter(Boolean).join('\n');
const apiFile=path.join(root,'docs/api-overview.html');
const previousApi=await readFile(apiFile,'utf8');
const apiMarker=/<!-- signatures:start -->[\s\S]*?<!-- signatures:end -->/;
if (!apiMarker.test(previousApi)||!signatures) throw Error('Missing API signatures');
const renderedApi=previousApi.replace(apiMarker,()=>`<!-- signatures:start -->\n${signatures}\n<!-- signatures:end -->`);
if (renderedApi!==previousApi) await writeFile(apiFile,renderedApi);
const exportedSchemas=pack.files.filter(row=>row.exports?.length);
const schema=exportedSchemas.map(row=>{
 const name=path.basename(row.path,'.gd');
 const fields=row.exports.map(field=>`<tr><td><code>${escape(field.name)}</code></td><td>${escape(field.group)}</td><td><code>${escape(field.type)}</code></td><td>${escape(field.default || '—')}</td><td>${escape(field.range || '—')}</td><td>${field.line}</td></tr>`).join('\n');
 return `<h3 id="${name}">${name}</h3>\n<p><code>res://${escape(row.path)}</code> · ${row.exports.length} exported fields</p>\n<div class="table-scroll"><table><thead><tr><th scope="col">Field</th><th scope="col">Group</th><th scope="col">Type</th><th scope="col">Scalar default</th><th scope="col">Annotation arguments</th><th scope="col">Line</th></tr></thead><tbody>\n${fields}\n</tbody></table></div>`;
}).join('\n');
const schemaFile=path.join(root,'docs/resource-fields.html');
const previousSchema=await readFile(schemaFile,'utf8');
const schemaMarker=/<!-- schema:start -->[\s\S]*?<!-- schema:end -->/;
if (!schemaMarker.test(previousSchema)|| exportedSchemas.length!==12 ||
    new Set(exportedSchemas.map(row=>path.basename(row.path))).size!==exportedSchemas.length) {
 throw Error('Missing or ambiguous resource field declarations');
}
const renderedSchema=previousSchema.replace(schemaMarker,()=>`<!-- schema:start -->\n${schema}\n<!-- schema:end -->`);
if (renderedSchema!==previousSchema) await writeFile(schemaFile,renderedSchema);
for(const name of pages.filter(f=>f.endsWith('.html'))){
 const filename=path.join(root,'docs',name);
 const originalHtml=await readFile(filename,'utf8');
 let html=originalHtml;
 for (const match of originalHtml.matchAll(/<pre\b[^>]*\bdata-template="([^"]+)"[^>]*><code>[\s\S]*?<\/code><\/pre>/g)) {
  const template=match[1];
  if (!/^(?:[a-z0-9-]+\/)?[a-z0-9_.-]+\.(?:gd|json|md|tscn)$/.test(template) || template.includes('..')) {
   throw Error(`Invalid template path in ${name}: ${template}`);
  }
  const source=(await readFile(path.join(root,'assets/templates',template),'utf8')).trimEnd();
  html=html.replace(match[0],()=>match[0].replace(/<code>[\s\S]*?<\/code>/,()=>`<code>${escape(source)}</code>`));
 }
 if (html!==originalHtml) await writeFile(filename,html);
 const id=html.match(/data-page="([^"]+)"/)?.[1];
 const title=decode(html.match(/<h1>([\s\S]*?)<\/h1>/)?.[1]||'');
 const body=html.match(/<article>([\s\S]*?)<\/article>/)?.[1];
 if(!id||!title||!body)throw Error(`Missing metadata/article: ${name}`);
 if(id!==name.slice(0,-5)||!listed.has(id))throw Error(`Unlisted or mismatched page: ${name}`);
 if(!html.includes('../assets/js/navigation.js'))throw Error(`Missing shared navigation: ${name}`);
 if(html.indexOf('../assets/js/outline.js') < 0 || html.indexOf('../assets/js/outline.js') > html.indexOf('../assets/js/site.js'))throw Error(`Missing article outline or incorrect script order: ${name}`);
 if((html.match(/<h1>/g)||[]).length!==1)throw Error(`Expected one title: ${name}`);
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 if(new Set(ids).size!==ids.length)throw Error(`Duplicate anchor: ${name}`);
 for(const match of html.matchAll(/(?:href|src)="([^"]+)"/g)){
  const href=decode(match[1]);if(/^(https?:|mailto:)/.test(href))continue;
  const [destination,anchor]=href.split('#');
  const target=destination.split('?')[0];
  const targetFile=path.resolve(path.dirname(filename),target||name);
  if(!targetFile.startsWith(root+path.sep))throw Error(`Escaping link: ${href}`);
  if(!(await stat(targetFile).catch(()=>null)))throw Error(`Missing link ${name}: ${href}`);
  if(anchor){const dest=target?await readFile(targetFile,'utf8'):html;if(!dest.includes(`id="${anchor}"`))throw Error(`Missing anchor: ${href}`);}
 }
 const text=decode(body.replace(/<[^>]+>/g,' ')).replace(/\s+/g,' ').trim();
 const headings=[...body.matchAll(/<h([23])\b[^>]*\bid="([^"]+)"[^>]*>([\s\S]*?)<\/h\1>/g)];
 const sections=headings.map((match,index)=>({
  id:match[2],title:decode(match[3].replace(/<[^>]+>/g,' ')).trim(),
  text:decode(body.slice(match.index+match[0].length,headings[index+1]?.index??body.length).replace(/<[^>]+>/g,' ')).replace(/\s+/g,' ').trim()
 }));
 entries.push({id,title,text,sections});
}
if(entries.length!==navigation.length)throw Error('Every navigation entry needs a matching HTML guide');
entries.sort((a,b)=>navigation.findIndex(p=>p[0]===a.id)-navigation.findIndex(p=>p[0]===b.id));
await writeFile(path.join(root,'assets/js/search-index.js'),`// Generated from docs/*.html by tools/build.mjs.\nwindow.WIKI_SEARCH = ${JSON.stringify(entries).replaceAll('<','\\u003c')};\n`);
const dist=path.join(root,'dist');await mkdir(dist,{recursive:true});
for(const item of ['index.html','.nojekyll','docs','assets'])await cp(path.join(root,item),path.join(dist,item),{recursive:true});
console.log(`Validated ${entries.length} HTML pages, local links and section anchors. Built dist/.`);
console.log(`Validated ${pack.files.length} pack entries and ${referenceCount} resource references. Rendered API signatures.`);
console.log(`Rendered ${exportedSchemas.reduce((count,row)=>count+row.exports.length,0)} exported resource fields.`);
console.log(`Validated game catalogs: ${catalogKeys.map(key=>`${catalogs[key].length} ${key}`).join(', ')}.`);
