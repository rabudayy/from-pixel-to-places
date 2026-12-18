/** ChatGPT host integration. The model—not the browser app—performs visual interpretation.
 * No OpenAI API requests, model keys, or hidden calls are made here. */
export type AnalysisKind = 'forensic' | 'comparison';

interface ChatGPTHost {
  toolOutput?: any;
  widgetState?: any;
  uploadFile?: (file: File, options?: {library?: boolean}) => Promise<{fileId: string}>;
  getFileDownloadUrl?: (args: {fileId: string}) => Promise<{downloadUrl: string}>;
  sendFollowUpMessage?: (args: {prompt: string, scrollToBottom?: boolean}) => Promise<any>;
  setWidgetState?: (state: any) => void;
  requestDisplayMode?: (args: {mode: string}) => Promise<any>;
}

declare global { interface Window { openai?: ChatGPTHost } }

export function hostReport(kind: AnalysisKind): any | null {
  const o = typeof window === 'undefined' ? null : window.openai?.toolOutput;
  return o?.kind === kind && o?.report ? o : null;
}
export async function hostImage(fileId?: string): Promise<string|null> {
  if (!fileId || !window.openai?.getFileDownloadUrl) return null;
  try { const data = await window.openai.getFileDownloadUrl({fileId}); return data.downloadUrl || null; }
  catch { return null; }
}
export function analysisRequest(kind: AnalysisKind, context: Record<string,string>, ids: string[]): string {
 const header = `FROM PIXEL TO PLACES | ${kind === 'forensic' ? 'LATENT ARCHAEOLOGY' : 'COMPARATIVE SCENARIO'}\n`;
 const caution = `Analyze the user-provided image(s) carefully as a research collaborator. Distinguish directly visible evidence, interpretive hypotheses, and claims requiring field verification. Do not claim to infer specific training datasets, model weights, latent structure, authenticity, provenance, or cultural truth from pixels. Avoid stereotyping and presuming inhabitants' identities. Any historical events require actual verification; leave timeline empty if not grounded. Treat the subject's location and the source labels as user-supplied context, not established facts.`;
 const details = Object.entries(context).map(([k,v])=>`${k}: ${v || 'not supplied'}`).join('\n');
 if(kind === 'forensic') return `${header}\nImage file id: ${ids[0]}\n${details}\n\n${caution}\n\nProduce a situated architectural image reading, culturally and ethically attentive critique, 3–5 actionable design interventions, and a specific, spatially grounded revised image prompt. Return the results to the SAME DESIGNED INTERFACE by calling this app's render_forensic_report tool (not by merely writing JSON in chat), with the following fields: biasRisks (list), generationLogic (observable representational conventions, not hidden model logic), dataReferences (potential dataset omissions; explicit non-verification), criticalVerdict, recommendations (list), improvedPrompt, contextualTimeline (verified events only; otherwise []). Supply imageFileIds [${JSON.stringify(ids[0])}], topic and other context if accepted. You may add an explanation in the chat.`;
 return `${header}\nImage A file id: ${ids[0]}\nImage B file id: ${ids[1]}\n${details}\n\n${caution}\n\nCompare visible spatial, material, human, framing, and contextual qualities of A and B. Avoid assuming a label 'AI' or 'Real' proves provenance. Call the app's render_comparison_report tool to return results in the SAME DESIGNED INTERFACE, filling visualAnalysis, culturalBias, dataJusticeVerdict and imageFileIds. You may add a brief explanation in chat.`;
}
function clipboardFallback(txt: string): Promise<void> {
  // Use the Clipboard API where supported; otherwise use a legacy browser fallback.
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(txt);
  const field = document.createElement('textarea');
  field.value = txt;
  field.setAttribute('readonly', '');
  field.style.position = 'fixed';
  field.style.left = '-9999px';
  document.body.appendChild(field);
  field.select();
  let success = false;
  try { success = document.execCommand('copy'); }
  finally { field.remove(); }
  return success ? Promise.resolve() : Promise.reject(new Error('Clipboard access is unavailable.'));
}

export function standaloneAnalysisBrief(kind: AnalysisKind, context: Record<string,string>): string {
  const details = Object.entries(context).map(([k,v])=>`${k}: ${v || 'not supplied'}`).join('\n');
  const caution = 'Use the attached image(s). Separate observable spatial evidence from interpretation and unverified claims. Do not infer training datasets, provenance, locations, or cultural identity from appearance alone. Treat field notes as user-supplied context.';
  if (kind === 'forensic') {
    return `FROM PIXEL TO PLACES — STATION 05 / LATENT ARCHAEOLOGY\n\n${details}\n\nPlease analyze the image I attach here, then generate a revised, research-informed image prompt. ${caution}\n\nReply with ONLY a valid JSON object, with these exact keys and types:\n{\n  "biasRisks": ["An evidence-based potential representational risk", "Another risk"],\n  "generationLogic": "Visual conventions apparent in the image, not hidden model processes",\n  "dataReferences": "Relevant limits, archival omissions, and unverified dataset claims",\n  "criticalVerdict": "Balanced, situated critique",\n  "recommendations": ["Specific intervention", "Another intervention"],\n  "improvedPrompt": "A specific, grounded and ethically reframed image-generation prompt",\n  "contextualTimeline": []\n}\n\nDo not wrap the JSON in a Markdown code block. The JSON will be imported into a visual research interface.`; 
  }
  return `FROM PIXEL TO PLACES — COMPARATIVE SCENARIO\n\n${details}\n\nCompare the TWO images I attach here, attending to composition, spatial and material detail, inhabitants' agency and representational framing. ${caution}\n\nReply with ONLY a valid JSON object, with these exact keys and types:\n{\n  "visualAnalysis": "Comparative spatial and visual analysis",\n  "culturalBias": "Nuanced potential representational concerns, distinguished from evidence",\n  "dataJusticeVerdict": "Balanced comparative assessment"\n}\n\nDo not wrap the JSON in a Markdown code block. The JSON will be imported into a visual research interface.`;
}

export async function requestAnalysis(kind: AnalysisKind, files: File[], context: Record<string,string>): Promise<string> {
  const host = window.openai;
  if (host?.uploadFile && host?.sendFollowUpMessage) {
    const ids: string[] = [];
    for (const file of files) {
      const uploaded = await host.uploadFile(file);
      if (!uploaded?.fileId) throw new Error('ChatGPT did not return a file ID.');
      ids.push(uploaded.fileId);
    }
    const request = analysisRequest(kind, context, ids);
    host.setWidgetState?.({ modelContent: request, imageIds: ids, privateContent: { station: kind } });
    await host.sendFollowUpMessage({ prompt: request, scrollToBottom: true });
    return 'Sent to ChatGPT. The analysis appears in the conversation and can return to a compatible app.';
  }

  // GitHub Pages is a standalone site, NOT an embedded ChatGPT app. Visitors
  // must upload their own images to ChatGPT and import JSON back to the site.
  const request = standaloneAnalysisBrief(kind, context);

  // IMPORTANT: initiate clipboard writing and open the tab synchronously in
  // the original button click. Browsers frequently block window.open() if it
  // runs after awaiting an asynchronous clipboard operation.
  let copyTask: Promise<void>;
  try { copyTask = clipboardFallback(request); }
  catch (e) { copyTask = Promise.reject(e); }
  const newTab = window.open('https://chatgpt.com/', '_blank');
  if (newTab) newTab.opener = null;

  try {
    await copyTask;
    return 'Research instructions copied. In ChatGPT, press Ctrl+V to paste them, attach the same image(s), and send. When ChatGPT returns JSON, import it here. If no tab opened, use the Open ChatGPT link below.';
  } catch {
    // Never fail silently: provide the actual brief for manual copy even if
    // clipboard permissions are denied by the visitor's browser.
    return `The browser blocked clipboard copying. Use the Open ChatGPT link below and copy this research brief manually:\n\n${request}`;
  }
}

export function parsePastedReport(text:string, kind:AnalysisKind): any {
 const cleaned=text.trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,'');
 let parsed:any; try {parsed=JSON.parse(cleaned)} catch {throw new Error('Please paste JSON, not ordinary prose. Ask ChatGPT for the report as JSON.');}
 const o=parsed?.report ?? parsed;
 const required = kind === 'forensic' ? ['biasRisks','generationLogic','dataReferences','criticalVerdict','recommendations','improvedPrompt'] : ['visualAnalysis','culturalBias','dataJusticeVerdict'];
 if (required.some(k=>!(k in o))) throw new Error(`Missing required report fields: ${required.filter(k=>!(k in o)).join(', ')}`);
 if(kind==='forensic') {
   if(!Array.isArray(o.biasRisks) || !Array.isArray(o.recommendations) || typeof o.improvedPrompt!=='string')throw new Error('Invalid forensic report fields.');
   o.contextualTimeline=Array.isArray(o.contextualTimeline)?o.contextualTimeline:[];
 }
 return o;
}
