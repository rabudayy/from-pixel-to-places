import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname,join} from 'node:path';
import {
  registerAppResource,
  registerAppTool,
  RESOURCE_MIME_TYPE
} from '@modelcontextprotocol/ext-apps/server';
import {McpServer} from '@modelcontextprotocol/sdk/server/mcp.js';
import {StreamableHTTPServerTransport} from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import {z} from 'zod';

const here=dirname(fileURLToPath(import.meta.url));
const RESOURCE='ui://widget/from-pixel-to-places.html';
const file=join(here,'public','pixel-to-places-widget.html');
const port=Number(process.env.PORT||8787);
const short=z.string().max(12000);
const list=z.array(z.string().max(3000)).max(20);
const fileIds=z.array(z.string().max(300)).max(2).optional();
const timeline=z.array(z.object({year:z.string(),title:z.string(),description:z.string()})).max(20).optional();
function createAppServer(){
 const server=new McpServer({name:'from-pixel-to-places',version:'1.0.0',instructions:'From Pixel to Places is a critical architectural visual-analysis app. The open_pixel_to_places tool renders the original designed research interface. After a user requests analysis from inside that interface, examine the image(s) supplied in the conversation, clearly distinguish observation from interpretation, do not speculate about inaccessible model internals, and use render_forensic_report or render_comparison_report to return the findings visually. Do not claim unverified training data or historical events.'});
 registerAppResource(server,'pixel-to-places-interface',RESOURCE,{},async()=>({
   contents:[{uri:RESOURCE,mimeType:RESOURCE_MIME_TYPE,text:readFileSync(file,'utf8'),_meta:{'openai/ui':{availableDisplayModes:['inline','fullscreen']}}}]
 }));
 const meta={ui:{resourceUri:RESOURCE},'openai/toolInvocation/invoking':'Preparing your original graphics…','openai/toolInvocation/invoked':'From Pixel to Places is ready.'};
 registerAppTool(server,'open_pixel_to_places',{
   title:'Open From Pixel to Places',
   description:'Show the From Pixel to Places architectural research interface, preserving the original animated graphics, diagrams, image upload, comparative scenarios, and responsible reframing panels. Always call this when the user wants the interface.',
   inputSchema:{},
   outputSchema:{kind:z.literal('home'),message:z.string()},
   annotations:{readOnlyHint:true,openWorldHint:false},
   _meta:meta,
 },async()=>({structuredContent:{kind:'home',message:'Original From Pixel to Places research interface.'},content:[{type:'text',text:'The original research interface is visible. Upload an image and choose Analyze with ChatGPT to request critical image analysis and a revised prompt.'}]}));
 registerAppTool(server,'render_forensic_report',{
   title:'Render Latent Archaeology and Revised Prompt',
   description:'MANDATORY after a From Pixel to Places user requests AI analysis of one image. Interpret the image in this ChatGPT conversation, then pass your evidence-based analysis, recommendations and prompt to this tool. This tool performs NO AI inference; it displays your findings in the ORIGINAL graphical interface. Include the image file ID supplied by the user for rehydration where available.',
   inputSchema:{
     biasRisks:list,generationLogic:short,dataReferences:short,criticalVerdict:short,
     recommendations:list,improvedPrompt:short,contextualTimeline:timeline,
     imageFileIds:fileIds,topic:z.string().max(1000).optional()
   },
   _meta:{ui:{resourceUri:RESOURCE},'openai/toolInvocation/invoking':'Drawing the forensic report…','openai/toolInvocation/invoked':'Forensic report and revised prompt ready.'}
 },async(args)=>({
   structuredContent:{kind:'forensic',report:{biasRisks:args.biasRisks,generationLogic:args.generationLogic,dataReferences:args.dataReferences,criticalVerdict:args.criticalVerdict,recommendations:args.recommendations,improvedPrompt:args.improvedPrompt,contextualTimeline:args.contextualTimeline??[]},imageFileIds:args.imageFileIds??[],context:{topic:args.topic??''}},
   content:[{type:'text',text:'Displayed the critical image analysis and revised prompt in the original From Pixel to Places interface. Findings are interpretive; provenance and hidden training data are not verified.'}]
 }));
 registerAppTool(server,'render_comparison_report',{
   title:'Render Comparative Image Analysis',
   description:'After ChatGPT inspects the two images requested by the From Pixel to Places comparison station, call this tool with the visible differences and representational assessment. Do not infer provenance or latent training data. This renders a comparative report in the original designed interface.',
   inputSchema:{visualAnalysis:short,culturalBias:short,dataJusticeVerdict:short,imageFileIds:fileIds,topic:z.string().max(1000).optional()},
   _meta:{ui:{resourceUri:RESOURCE},'openai/toolInvocation/invoking':'Drawing image comparison…','openai/toolInvocation/invoked':'Comparison displayed.'}
 },async(args)=>({
   structuredContent:{kind:'comparison',report:{visualAnalysis:args.visualAnalysis,culturalBias:args.culturalBias,dataJusticeVerdict:args.dataJusticeVerdict},imageFileIds:args.imageFileIds??[],context:{topic:args.topic??''}},
   content:[{type:'text',text:'Rendered the comparison in the original From Pixel to Places designed panels.'}]
 }));
 return server;
}
const http=createServer(async(req,res)=>{
 const u=new URL(req.url||'/',`http://${req.headers.host||'localhost'}`);
 if(req.method==='OPTIONS' && u.pathname==='/mcp') {
   res.writeHead(204,{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'GET,POST,DELETE,OPTIONS','Access-Control-Allow-Headers':'content-type,mcp-session-id,mcp-protocol-version','Access-Control-Expose-Headers':'Mcp-Session-Id'});res.end();return;
 }
 if(req.method==='GET'&&u.pathname==='/'){res.writeHead(200,{'Content-Type':'text/plain'}).end('From Pixel to Places MCP App — no OpenAI API key. Connect /mcp in ChatGPT developer mode.');return;}
 if(u.pathname==='/mcp'&&['GET','POST','DELETE'].includes(req.method||'')){
   res.setHeader('Access-Control-Allow-Origin','*');res.setHeader('Access-Control-Expose-Headers','Mcp-Session-Id');
   const server=createAppServer();
   const transport=new StreamableHTTPServerTransport({sessionIdGenerator:undefined,enableJsonResponse:true});
   res.on('close',()=>{transport.close().catch(()=>{});server.close().catch(()=>{});});
   try {await server.connect(transport);await transport.handleRequest(req,res)}
   catch(error){console.error(error);if(!res.headersSent)res.writeHead(500).end('MCP error')}
   return;
 }
 res.writeHead(404).end('Not found');
});
http.listen(port,()=>console.log(`From Pixel to Places MCP server: http://localhost:${port}/mcp`));
