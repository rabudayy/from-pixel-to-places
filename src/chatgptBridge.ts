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
function clipboardFallback(txt:string): Promise<void> {return navigator.clipboard.writeText(txt)}
export async function requestAnalysis(kind: AnalysisKind, files: File[], context: Record<string,string>): Promise<string> {
  const host=window.openai;
  if (host?.uploadFile && host?.sendFollowUpMessage) {
    const ids:string[]=[];
    for (const file of files) {
      const uploaded=await host.uploadFile(file);
      if (!uploaded?.fileId) throw new Error('ChatGPT did not return a file ID.');
      ids.push(uploaded.fileId);
    }
    const request=analysisRequest(kind,context,ids);
    // Image IDs make the user-selected visual context available on the next model turn.
    host.setWidgetState?.({modelContent: request, imageIds:ids, privateContent:{station:kind}});
    await host.sendFollowUpMessage({prompt:request,scrollToBottom:true});
    return 'Sent to ChatGPT. The analysis appears in the conversation, and the report tool can render it in another copy of your original interface.';
  }
  // Standalone / Plus fallback. ChatGPT requires the user to attach images separately.
  const original=analysisRequest(kind,context,[]);
  const request=original.replace(/Image file id: undefined|Image A file id: undefined|Image B file id: undefined/g,'Attach the image(s) to the conversation.')
    .replace(/Call the app's render_comparison_report tool[^.]*\./i,'Return JSON only.')
    .replace(/Return the results to the SAME DESIGNED INTERFACE by calling this app's render_forensic_report tool[^.]*\./i,'Return JSON only.')
    + '\n\nIMPORTANT: In this ordinary ChatGPT conversation there is no connected report tool. Reply with one valid JSON object only (no Markdown fences), using exactly the keys requested above. I will paste it into my application.';
  try { await clipboardFallback(request); window.open('https://chatgpt.com/', '_blank', 'noopener,noreferrer');
    return 'Research brief copied. Open ChatGPT using the link below if a new tab was blocked. Paste the brief, attach the same image(s), then paste the report JSON back into this app.';
  } catch { throw new Error('ChatGPT is not embedded. Open chatgpt.com, attach the image(s), and copy the research brief manually.'); }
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
